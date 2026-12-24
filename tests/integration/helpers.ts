import { randomUUID } from "node:crypto";
import type { CreateOrderInput } from "@/lib/checkout-schema";
import { pool } from "@/lib/db";
import { calculateTotals } from "@/lib/pricing";

export async function addProduct(id: string, { price = 1000, stock = 10 } = {}) {
  await pool.query(
    `INSERT INTO products (id, slug, name, description, category, price_cents, stock, image_src, image_alt)
     VALUES ($1, $1, $2, '', 'Tools', $3, $4, '/x.jpg', '')`,
    [id, `Product ${id}`, price, stock],
  );
}

export async function getStock(id: string): Promise<number> {
  const { rows } = await pool.query("SELECT stock FROM products WHERE id = $1", [id]);
  return rows[0].stock;
}

export async function countRows(table: "orders" | "order_items"): Promise<number> {
  const { rows } = await pool.query(`SELECT count(*)::int AS count FROM ${table}`);
  return rows[0].count;
}

/** Builds a valid request. `cart` maps product ids to [quantity, price the customer saw]. */
export function orderInput(cart: Record<string, [number, number]>, overrides: Partial<CreateOrderInput> = {}): CreateOrderInput {
  const entries = Object.entries(cart);
  return {
    idempotencyKey: randomUUID(),
    items: entries.map(([productId, [quantity]]) => ({ productId, quantity })),
    customer: {
      name: "Nino Example",
      email: "nino@example.com",
      addressLine: "1 Rustaveli Avenue",
      city: "Tbilisi",
      postalCode: "0108",
      country: "Georgia",
    },
    expectedTotal: calculateTotals(entries.map(([, [quantity, unitPrice]]) => ({ quantity, unitPrice }))).total,
    ...overrides,
  };
}
