import { expect, it } from "vitest";
import { canChangeStatus, ORDER_STATUSES } from "@/lib/order-status";

it("allows only the documented status changes", () => {
  const allowed = ORDER_STATUSES.flatMap((from) =>
    ORDER_STATUSES.filter((to) => canChangeStatus(from, to)).map((to) => `${from} to ${to}`),
  );
  expect(allowed).toEqual(["placed to shipped", "placed to cancelled", "shipped to delivered"]);
});
