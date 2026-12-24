import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getProducts } from "@/app/api/products/route";
import { POST as postOrder } from "@/app/api/orders/route";
import { cancelOrder } from "@/app/actions/orders";
import { getVisibleOrder } from "@/lib/order-access";
import { getOrder } from "@/lib/orders";
import { createUser, type User } from "@/lib/users";
import { addProduct, countRows, orderInput } from "./helpers";

// Sessions read cookies through Next.js, which needs a running server.
let currentUser: User | null = null;
vi.mock("@/lib/session", () => ({ getCurrentUser: async () => currentUser }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

beforeEach(() => {
  currentUser = null;
});

async function addUser(email: string) {
  const result = await createUser({ name: "Test user", email, password: "password1" });
  if (!result.ok) throw new Error("User was not created");
  return result.user;
}

function post(body: unknown) {
  return postOrder(
    new Request("http://localhost/api/orders", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/orders", () => {
  it("answers 201 for a new order and 200 for a retry of it", async () => {
    await addProduct("a");
    const input = orderInput({ a: [1, 1000] });

    const first = await post(input);
    const retry = await post(input);

    expect([first.status, retry.status]).toEqual([201, 200]);
    expect(await retry.json()).toEqual(await first.json());
  });

  it("answers 409 with the quantity that is left", async () => {
    await addProduct("a", { stock: 1 });

    const response = await post(orderInput({ a: [2, 1000] }));

    expect(response.status).toBe(409);
    expect((await response.json()).error).toMatchObject({
      code: "OUT_OF_STOCK",
      issues: [{ productId: "a", requested: 2, available: 1 }],
    });
  });

  it("ignores prices sent by the client", async () => {
    await addProduct("a", { price: 5000 });
    const input = orderInput({ a: [1, 5000] });

    const response = await post({ ...input, items: [{ ...input.items[0], price: 1, unitPrice: 1 }] });

    const { orderId } = await response.json();
    expect((await getOrder(orderId))!.items[0].unitPrice).toBe(5000);
  });

  it("names each customer field that is not valid", async () => {
    await addProduct("a");
    const input = orderInput({ a: [1, 1000] });

    const response = await post({ ...input, customer: { ...input.customer, email: "nope", city: "  " } });

    expect(response.status).toBe(400);
    expect((await response.json()).error.fields).toEqual({
      "customer.email": "Enter an email address like name@example.com.",
      "customer.city": "Enter your city.",
    });
  });

  it.each([
    ["broken JSON", () => "{"],
    ["an empty cart", () => ({ ...orderInput({}), expectedTotal: 0 })],
    ["a zero quantity", () => orderInput({ a: [0, 1000] })],
    ["a fractional quantity", () => orderInput({ a: [1.5, 1000] }, { expectedTotal: 2300 })],
    ["the same product twice", () =>
      orderInput({}, { items: [{ productId: "a", quantity: 1 }, { productId: "a", quantity: 1 }], expectedTotal: 2800 })],
  ])("answers 400 for %s", async (_name, body) => {
    await addProduct("a");
    expect((await post(body())).status).toBe(400);
    expect(await countRows("orders")).toBe(0);
  });
});

describe("order access", () => {
  it("shows an account's order only to that account", async () => {
    await addProduct("a");
    const owner = await addUser("owner@example.com");
    currentUser = owner;
    const { orderId } = await (await post(orderInput({ a: [1, 1000] }))).json();

    expect((await getVisibleOrder(orderId))?.id).toBe(orderId);
    currentUser = await addUser("other@example.com");
    expect(await getVisibleOrder(orderId)).toBeNull();
    currentUser = null;
    expect(await getVisibleOrder(orderId)).toBeNull();
    expect(await getVisibleOrder("not-an-id")).toBeNull();
  });

  it("does not let another visitor cancel the order", async () => {
    await addProduct("a");
    currentUser = await addUser("owner@example.com");
    const { orderId } = await (await post(orderInput({ a: [1, 1000] }))).json();

    currentUser = null;
    await cancelOrder(orderId);

    expect((await getOrder(orderId))!.status).toBe("placed");
  });
});

describe("GET /api/products", () => {
  it("returns only the requested products, with price and stock", async () => {
    await addProduct("a", { price: 1500, stock: 3 });
    await addProduct("b");

    const response = await getProducts(new Request("http://localhost/api/products?ids=a,unknown"));

    const { products } = await response.json();
    expect(products).toHaveLength(1);
    expect(products[0]).toMatchObject({ id: "a", price: 1500, stock: 3 });
  });
});
