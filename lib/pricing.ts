import { storeInfo } from "@/lib/site";
import type { Totals } from "@/lib/types";

/**
 * The cart uses this to show totals and the order service uses it to charge them, so both follow
 * the same rules. The server always passes in prices it has read from the database.
 */
export function calculateTotals(lines: { unitPrice: number; quantity: number }[]): Totals {
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const shipsFree = subtotal === 0 || subtotal >= storeInfo.freeShippingThreshold;
  const shipping = shipsFree ? 0 : storeInfo.shippingFee;
  return { subtotal, shipping, total: subtotal + shipping };
}
