import { z } from "zod";
import { MAX_QUANTITY } from "@/lib/cart";

const text = (message: string, max: number) =>
  z.string().trim().min(1, message).max(max, `Use ${max} characters or fewer.`);

export const customerSchema = z.object({
  name: text("Enter your name.", 100),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter an email address like name@example.com.")),
  addressLine: text("Enter your street address.", 200),
  city: text("Enter your city.", 100),
  postalCode: text("Enter your postal code.", 20),
  country: text("Enter your country.", 100),
});

export const createOrderSchema = z.object({
  idempotencyKey: z.uuid(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(50),
        quantity: z.int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(100)
    .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, {
      message: "Each product can appear only once.",
    }),
  customer: customerSchema,
  /** What the customer saw. The server compares it with its own total and never charges it. */
  expectedTotal: z.int().min(0),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
