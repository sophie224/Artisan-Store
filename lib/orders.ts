import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import type { CreateOrderInput } from "@/lib/checkout-schema";
import { pool, withTransaction } from "@/lib/db";
import { canChangeStatus, type OrderStatus } from "@/lib/order-status";
import { calculateTotals } from "@/lib/pricing";
import type { Order, OrderItem, OrderSummary } from "@/lib/types";

export type StockIssue = {
  productId: string;
  requested: number;
  available: number;
};

export type CreateOrderResult =
  | { ok: true; orderId: string; created: boolean }
  | { ok: false; reason: "out-of-stock"; issues: StockIssue[] }
  | { ok: false; reason: "price-changed"; total: number }
  | { ok: false; reason: "already-submitted"; orderId: string };

type LockedProduct = { id: string; name: string; price: number; stock: number };

/**
 * Creates an order, its items and the matching stock decrease in one transaction.
 *
 * The product rows are locked before stock is checked, so two customers cannot both buy the last
 * piece. Every transaction locks rows in id order, so two overlapping carts cannot deadlock.
 */
export async function createOrder(input: CreateOrderInput, userId: string | null): Promise<CreateOrderResult> {
  const requestHash = hashRequest(input);

  return withTransaction(async (client) => {
    // Makes a double click or a retry wait here until the first attempt has finished.
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [input.idempotencyKey]);

    const previous = await client.query<{ id: string; request_hash: string }>(
      "SELECT id, request_hash FROM orders WHERE idempotency_key = $1",
      [input.idempotencyKey],
    );
    if (previous.rows[0]) {
      const { id, request_hash } = previous.rows[0];
      return request_hash === requestHash
        ? { ok: true, orderId: id, created: false }
        : { ok: false, reason: "already-submitted", orderId: id };
    }

    const products = await lockProducts(
      client,
      input.items.map((item) => item.productId),
    );

    const issues: StockIssue[] = [];
    const lines: { product: LockedProduct; unitPrice: number; quantity: number }[] = [];
    for (const { productId, quantity } of input.items) {
      const product = products.get(productId);
      if (!product || product.stock < quantity) {
        issues.push({ productId, requested: quantity, available: product?.stock ?? 0 });
      } else {
        lines.push({ product, unitPrice: product.price, quantity });
      }
    }
    if (issues.length > 0) return { ok: false, reason: "out-of-stock", issues };

    const totals = calculateTotals(lines);
    if (totals.total !== input.expectedTotal) {
      return { ok: false, reason: "price-changed", total: totals.total };
    }

    const { customer } = input;
    const order = await client.query<{ id: string }>(
      `INSERT INTO orders
         (user_id, idempotency_key, request_hash, customer_name, customer_email, address_line, city,
          postal_code, country, subtotal_cents, shipping_cents, total_cents)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        userId,
        input.idempotencyKey,
        requestHash,
        customer.name,
        customer.email,
        customer.addressLine,
        customer.city,
        customer.postalCode,
        customer.country,
        totals.subtotal,
        totals.shipping,
        totals.total,
      ],
    );
    const orderId = order.rows[0].id;

    for (const { product, unitPrice, quantity } of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price_cents, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, product.id, product.name, unitPrice, quantity],
      );
      await client.query("UPDATE products SET stock = stock - $2 WHERE id = $1", [product.id, quantity]);
    }

    return { ok: true, orderId, created: true };
  });
}

export type ChangeStatusResult = { ok: true } | { ok: false; currentStatus: OrderStatus | null };

/** Moves an order to a new status. Cancelling also returns its items to stock. */
export async function changeOrderStatus(orderId: string, status: OrderStatus): Promise<ChangeStatusResult> {
  return withTransaction(async (client) => {
    // The lock stops two cancellations from both returning the same items to stock.
    const { rows } = await client.query<{ status: OrderStatus }>(
      "SELECT status FROM orders WHERE id = $1 FOR UPDATE",
      [orderId],
    );
    const currentStatus = rows[0]?.status ?? null;
    if (!currentStatus || !canChangeStatus(currentStatus, status)) return { ok: false, currentStatus };

    await client.query("UPDATE orders SET status = $2, updated_at = now() WHERE id = $1", [orderId, status]);

    if (status === "cancelled") {
      const items = await client.query<{ product_id: string }>(
        "SELECT product_id FROM order_items WHERE order_id = $1",
        [orderId],
      );
      await lockProducts(
        client,
        items.rows.map((item) => item.product_id),
      );
      await client.query(
        `UPDATE products SET stock = products.stock + order_items.quantity
         FROM order_items
         WHERE order_items.order_id = $1 AND order_items.product_id = products.id`,
        [orderId],
      );
    }

    return { ok: true };
  });
}

export async function getOrder(orderId: string): Promise<Order | null> {
  const orders = await pool.query(
    `SELECT id, order_number, user_id, status, customer_name, customer_email, address_line, city,
            postal_code, country, subtotal_cents, shipping_cents, total_cents, created_at
     FROM orders WHERE id = $1`,
    [orderId],
  );
  const row = orders.rows[0];
  if (!row) return null;

  const items = await pool.query<OrderItem>(
    `SELECT order_items.product_id AS "productId", order_items.product_name AS name, products.slug,
            products.image_src AS "imageSrc", products.image_alt AS "imageAlt",
            order_items.unit_price_cents AS "unitPrice", order_items.quantity,
            order_items.unit_price_cents * order_items.quantity AS "lineTotal"
     FROM order_items JOIN products ON products.id = order_items.product_id
     WHERE order_items.order_id = $1
     ORDER BY products.position`,
    [orderId],
  );

  return {
    id: row.id,
    number: row.order_number,
    userId: row.user_id,
    status: row.status,
    customer: {
      name: row.customer_name,
      email: row.customer_email,
      addressLine: row.address_line,
      city: row.city,
      postalCode: row.postal_code,
      country: row.country,
    },
    items: items.rows,
    subtotal: row.subtotal_cents,
    shipping: row.shipping_cents,
    total: row.total_cents,
    createdAt: row.created_at,
  };
}

export async function getOrdersForUser(userId: string): Promise<OrderSummary[]> {
  const { rows } = await pool.query<OrderSummary>(
    `SELECT orders.id, orders.order_number AS number, orders.status, orders.total_cents AS total,
            sum(order_items.quantity)::int AS "itemCount", orders.created_at AS "createdAt"
     FROM orders JOIN order_items ON order_items.order_id = orders.id
     WHERE orders.user_id = $1
     GROUP BY orders.id
     ORDER BY orders.created_at DESC`,
    [userId],
  );
  return rows;
}

export async function findOrderIdByNumber(number: number): Promise<string | null> {
  const { rows } = await pool.query<{ id: string }>("SELECT id FROM orders WHERE order_number = $1", [number]);
  return rows[0]?.id ?? null;
}

async function lockProducts(client: PoolClient, ids: string[]): Promise<Map<string, LockedProduct>> {
  const { rows } = await client.query<LockedProduct>(
    `SELECT id, name, price_cents AS price, stock FROM products
     WHERE id = ANY($1) ORDER BY id FOR UPDATE`,
    [ids],
  );
  return new Map(rows.map((row) => [row.id, row]));
}

function hashRequest({ items, customer }: CreateOrderInput) {
  const sortedItems = items
    .map(({ productId, quantity }) => [productId, quantity] as const)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  const { name, email, addressLine, city, postalCode, country } = customer;
  const fields = [sortedItems, name, email, addressLine, city, postalCode, country];
  return createHash("sha256").update(JSON.stringify(fields)).digest("hex");
}
