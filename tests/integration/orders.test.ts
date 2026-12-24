import { describe, expect, it } from "vitest";
import { pool } from "@/lib/db";
import { changeOrderStatus, createOrder, getOrder, getOrdersForUser } from "@/lib/orders";
import { createUser } from "@/lib/users";
import { addProduct, countRows, getStock, orderInput } from "./helpers";

async function placeOrder(cart: Parameters<typeof orderInput>[0], userId: string | null = null) {
  const result = await createOrder(orderInput(cart), userId);
  if (!result.ok) throw new Error(`Order failed: ${result.reason}`);
  return result.orderId;
}

describe("createOrder", () => {
  it("saves the order and its items, and lowers stock", async () => {
    await addProduct("a", { price: 2500, stock: 5 });
    await addProduct("b", { price: 1000, stock: 5 });

    const order = await getOrder(await placeOrder({ a: [2, 2500], b: [1, 1000] }));

    expect(order).toMatchObject({ status: "placed", subtotal: 6000, shipping: 800, total: 6800, userId: null });
    expect(order!.customer.city).toBe("Tbilisi");
    expect(order!.items.map(({ productId, quantity, unitPrice, lineTotal }) => [productId, quantity, unitPrice, lineTotal]))
      .toEqual(expect.arrayContaining([["a", 2, 2500, 5000], ["b", 1, 1000, 1000]]));
    expect(await getStock("a")).toBe(3);
    expect(await getStock("b")).toBe(4);
  });

  it("rejects a total that does not match the prices in the database", async () => {
    await addProduct("a", { price: 5000 });

    const result = await createOrder(orderInput({ a: [1, 1] }), null);

    expect(result).toEqual({ ok: false, reason: "price-changed", total: 5800 });
    expect(await countRows("orders")).toBe(0);
    expect(await getStock("a")).toBe(10);
  });

  it("changes nothing when one of several items is short", async () => {
    await addProduct("a", { stock: 5 });
    await addProduct("b", { stock: 1 });

    const result = await createOrder(orderInput({ a: [2, 1000], b: [3, 1000], missing: [1, 1000] }), null);

    expect(result).toEqual({
      ok: false,
      reason: "out-of-stock",
      issues: [
        { productId: "b", requested: 3, available: 1 },
        { productId: "missing", requested: 1, available: 0 },
      ],
    });
    expect(await countRows("orders")).toBe(0);
    expect(await getStock("a")).toBe(5);
  });

  it("rolls everything back when a write fails halfway", async () => {
    await addProduct("a");
    await addProduct("b");
    await pool.query("ALTER TABLE order_items ADD CONSTRAINT fail_b CHECK (product_id <> 'b')");
    try {
      await expect(createOrder(orderInput({ a: [1, 1000], b: [1, 1000] }), null)).rejects.toThrow("fail_b");
    } finally {
      await pool.query("ALTER TABLE order_items DROP CONSTRAINT fail_b");
    }

    expect(await countRows("orders")).toBe(0);
    expect(await countRows("order_items")).toBe(0);
    expect(await getStock("a")).toBe(10);
  });

  it("keeps the price that was paid when the catalog price changes later", async () => {
    await addProduct("a", { price: 2000 });
    const orderId = await placeOrder({ a: [1, 2000] });

    await pool.query("UPDATE products SET price_cents = 9900, name = 'Renamed'");

    const order = await getOrder(orderId);
    expect(order!.items[0]).toMatchObject({ unitPrice: 2000, name: "Product a" });
  });

  it("lists an account's own orders only", async () => {
    await addProduct("a");
    const nino = await createUser({ name: "Nino", email: "Nino@Example.com", password: "password1" });
    if (!nino.ok) throw new Error("User was not created");
    const orderId = await placeOrder({ a: [3, 1000] }, nino.user.id);
    await placeOrder({ a: [1, 1000] });

    const orders = await getOrdersForUser(nino.user.id);

    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({ id: orderId, itemCount: 3, total: 3800 });
  });
});

describe("concurrent purchases", () => {
  it("never sells more than is in stock", async () => {
    await addProduct("a", { stock: 5 });

    const results = await Promise.all(
      Array.from({ length: 20 }, () => createOrder(orderInput({ a: [1, 1000] }), null)),
    );

    expect(results.filter((result) => result.ok)).toHaveLength(5);
    expect(results.filter((result) => !result.ok && result.reason === "out-of-stock")).toHaveLength(15);
    expect(await getStock("a")).toBe(0);
    expect(await countRows("orders")).toBe(5);
  });

  it("does not deadlock when carts list the same products in opposite order", async () => {
    await addProduct("a", { stock: 100 });
    await addProduct("b", { stock: 100 });

    const results = await Promise.all(
      Array.from({ length: 30 }, (_, index) =>
        createOrder(
          orderInput(index % 2 ? { a: [1, 1000], b: [1, 1000] } : { b: [1, 1000], a: [1, 1000] }),
          null,
        ),
      ),
    );

    expect(results.every((result) => result.ok)).toBe(true);
    expect(await getStock("a")).toBe(70);
    expect(await getStock("b")).toBe(70);
  });

  it("creates one order when the same checkout is sent several times, even for the last piece", async () => {
    await addProduct("a", { stock: 1 });
    const input = orderInput({ a: [1, 1000] });

    const results = await Promise.all(Array.from({ length: 5 }, () => createOrder(input, null)));

    expect(results.every((result) => result.ok)).toBe(true);
    expect(results.filter((result) => result.ok && result.created)).toHaveLength(1);
    expect(new Set(results.map((result) => result.ok && result.orderId)).size).toBe(1);
    expect(await countRows("orders")).toBe(1);
    expect(await getStock("a")).toBe(0);
  });

  it("does not treat a changed cart as a retry", async () => {
    await addProduct("a");
    const first = orderInput({ a: [1, 1000] });
    const created = await createOrder(first, null);
    if (!created.ok) throw new Error("Order failed");

    const second = await createOrder(orderInput({ a: [2, 1000] }, { idempotencyKey: first.idempotencyKey }), null);

    expect(second).toEqual({ ok: false, reason: "already-submitted", orderId: created.orderId });
    expect(await getStock("a")).toBe(9);
  });
});

describe("changeOrderStatus", () => {
  it("returns items to stock once when an order is cancelled twice at the same time", async () => {
    await addProduct("a", { stock: 5 });
    const orderId = await placeOrder({ a: [3, 1000] });

    const results = await Promise.all([
      changeOrderStatus(orderId, "cancelled"),
      changeOrderStatus(orderId, "cancelled"),
    ]);

    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect((await getOrder(orderId))!.status).toBe("cancelled");
    expect(await getStock("a")).toBe(5);
  });

  it("does not cancel an order that has shipped", async () => {
    await addProduct("a", { stock: 5 });
    const orderId = await placeOrder({ a: [1, 1000] });
    await changeOrderStatus(orderId, "shipped");

    expect(await changeOrderStatus(orderId, "cancelled")).toEqual({ ok: false, currentStatus: "shipped" });
    expect(await getStock("a")).toBe(4);
  });
});
