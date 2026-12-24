import { createOrderSchema } from "@/lib/checkout-schema";
import { createOrder } from "@/lib/orders";
import { getCurrentUser } from "@/lib/session";

function errorResponse(status: number, code: string, message: string, extra: object = {}) {
  return Response.json({ error: { code, message, ...extra } }, { status });
}

/** POST /api/orders creates an order from the submitted cart. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[issue.path.join(".")] ??= issue.message;
    return errorResponse(400, "INVALID_REQUEST", "Some details are missing or not valid.", { fields });
  }

  try {
    const user = await getCurrentUser();
    const result = await createOrder(parsed.data, user?.id ?? null);

    if (result.ok) {
      return Response.json({ orderId: result.orderId }, { status: result.created ? 201 : 200 });
    }
    switch (result.reason) {
      case "out-of-stock":
        return errorResponse(409, "OUT_OF_STOCK", "Some items are no longer available in that quantity.", {
          issues: result.issues,
        });
      case "price-changed":
        return errorResponse(409, "PRICE_CHANGED", "A price changed while you were shopping.", {
          total: result.total,
        });
      case "already-submitted":
        return errorResponse(409, "ALREADY_SUBMITTED", "This checkout has already created an order.", {
          orderId: result.orderId,
        });
    }
  } catch (error) {
    console.error("Could not create the order", error);
    return errorResponse(500, "INTERNAL_ERROR", "The order was not saved. Try again.");
  }
}
