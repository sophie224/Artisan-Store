import "server-only";
import { cache } from "react";
import { getOrder } from "@/lib/orders";
import { getCurrentUser } from "@/lib/session";

const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * Returns the order if this visitor may see it. An account's orders are visible only to that
 * account. A guest order is visible to anyone who holds its link, because the id is random.
 */
export const getVisibleOrder = cache(async (orderId: string) => {
  if (!UUID_PATTERN.test(orderId)) return null;
  const order = await getOrder(orderId);
  if (!order) return null;
  if (order.userId === null) return order;
  const user = await getCurrentUser();
  return user?.id === order.userId ? order : null;
});
