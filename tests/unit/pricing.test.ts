import { describe, expect, it } from "vitest";
import { calculateTotals } from "@/lib/pricing";

describe("calculateTotals", () => {
  it.each([
    ["an empty cart", [], { subtotal: 0, shipping: 0, total: 0 }],
    ["several lines", [{ unitPrice: 1999, quantity: 3 }, { unitPrice: 500, quantity: 1 }], { subtotal: 6497, shipping: 800, total: 7297 }],
    ["one cent below free shipping", [{ unitPrice: 9999, quantity: 1 }], { subtotal: 9999, shipping: 800, total: 10799 }],
    ["exactly the free shipping amount", [{ unitPrice: 5000, quantity: 2 }], { subtotal: 10000, shipping: 0, total: 10000 }],
  ])("handles %s", (_name, lines, expected) => {
    expect(calculateTotals(lines)).toEqual(expected);
  });
});
