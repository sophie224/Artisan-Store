'use server';

import { revalidatePath } from "next/cache";
import { getVisibleOrder } from "@/lib/order-access";
import { changeOrderStatus } from "@/lib/orders";

export async function cancelOrder(orderId: string) {
  // Server actions are public endpoints, so access is checked here as well as on the page.
  const order = await getVisibleOrder(orderId);
  if (order) await changeOrderStatus(order.id, "cancelled");
  // If the order shipped in the meantime, the refreshed page shows its real status.
  revalidatePath(`/orders/${orderId}`);
}
