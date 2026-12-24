import { pool } from "@/lib/db";
import { isOrderStatus, ORDER_STATUSES } from "@/lib/order-status";
import { changeOrderStatus, findOrderIdByNumber } from "@/lib/orders";

async function main() {
  const [number, status] = process.argv.slice(2);
  if (!/^\d{1,9}$/.test(number ?? "") || !isOrderStatus(status)) {
    throw new Error(`Usage: npm run order:status -- <order number> <${ORDER_STATUSES.join("|")}>`);
  }

  const orderId = await findOrderIdByNumber(Number(number));
  if (!orderId) throw new Error(`Order #${number} does not exist.`);

  const result = await changeOrderStatus(orderId, status);
  if (!result.ok) throw new Error(`Order #${number} is ${result.currentStatus}, so it cannot become ${status}.`);
  console.log(`Order #${number} is now ${status}.`);
}

main()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
