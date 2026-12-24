import { describe, expect, it } from "vitest";
import { cartReducer, emptyCart, parseStoredCart, summarizeCart, type CartAction } from "@/lib/cart";
import type { Product } from "@/lib/types";

function product(id: string, { price = 1000, stock = 10 } = {}): Product {
  return { id, slug: id, name: id, description: "", category: "Tools", price, stock, imageSrc: "", imageAlt: "", details: [] };
}

function run(...actions: CartAction[]) {
  return actions.reduce(cartReducer, emptyCart);
}

const bottle = product("bottle", { price: 4800, stock: 3 });
const pouch = product("pouch", { price: 3200 });

describe("cartReducer", () => {
  it("adds products and raises the quantity of one that is already there", () => {
    const cart = summarizeCart(
      run({ type: "add", product: bottle }, { type: "add", product: pouch }, { type: "add", product: bottle }),
    );
    expect(cart.lines.map((line) => [line.productId, line.quantity, line.lineTotal])).toEqual([
      ["bottle", 2, 9600],
      ["pouch", 1, 3200],
    ]);
    expect(cart.itemCount).toBe(3);
    expect(cart.totals).toEqual({ subtotal: 12800, shipping: 0, total: 12800 });
  });

  it("never goes above the stock", () => {
    const state = run({ type: "add", product: bottle }, { type: "setQuantity", productId: "bottle", quantity: 50 });
    expect(state.items).toEqual([{ productId: "bottle", quantity: 3 }]);
    expect(cartReducer(state, { type: "add", product: bottle }).items[0].quantity).toBe(3);
  });

  it("does not add a sold-out product", () => {
    expect(run({ type: "add", product: product("gone", { stock: 0 }) }).items).toEqual([]);
  });

  it.each([0, -1, Number.NaN])("removes the line when the quantity becomes %s", (quantity) => {
    expect(run({ type: "add", product: bottle }, { type: "setQuantity", productId: "bottle", quantity }).items).toEqual([]);
  });

  it("removes one line and clears the rest", () => {
    const state = run({ type: "add", product: bottle }, { type: "add", product: pouch }, { type: "remove", productId: "bottle" });
    expect(state.items).toEqual([{ productId: "pouch", quantity: 1 }]);
    expect(cartReducer(state, { type: "clear" }).items).toEqual([]);
  });

  it("uses fresh prices, flags low stock and drops products that are no longer sold", () => {
    const state = run(
      { type: "restore", items: [{ productId: "bottle", quantity: 3 }, { productId: "old", quantity: 1 }] },
      { type: "productsLoaded", requestedIds: ["bottle", "old"], products: [{ ...bottle, price: 5000, stock: 1 }] },
    );
    const cart = summarizeCart(state);
    expect(cart.lines).toHaveLength(1);
    expect(cart.totals.subtotal).toBe(15000);
    expect(cart.hasStockIssue).toBe(true);
  });

  it("keeps the items when loading product data fails", () => {
    const items = [{ productId: "bottle", quantity: 1 }];
    expect(run({ type: "restore", items }, { type: "productsFailed" })).toMatchObject({ items, status: "error" });
  });
});

describe("parseStoredCart", () => {
  it("keeps valid items only", () => {
    const stored = JSON.stringify([
      { productId: "a", quantity: 2 },
      { productId: "b", quantity: 0 },
      { productId: "c", quantity: "3" },
      { productId: "d", quantity: 1.5 },
      { productId: 5, quantity: 1 },
      { productId: "e", quantity: 1000 },
      null,
    ]);
    expect(parseStoredCart(stored)).toEqual([
      { productId: "a", quantity: 2 },
      { productId: "e", quantity: 99 },
    ]);
  });

  it.each([null, "", "{", "{}", "5"])("treats %j as an empty cart", (raw) => {
    expect(parseStoredCart(raw)).toEqual([]);
  });
});
