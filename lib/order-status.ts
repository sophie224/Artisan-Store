export const ORDER_STATUSES = ["placed", "shipped", "delivered", "cancelled"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const NEXT_STATUSES: Record<OrderStatus, readonly OrderStatus[]> = {
  placed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus);
}

export function canChangeStatus(from: OrderStatus, to: OrderStatus) {
  return NEXT_STATUSES[from].includes(to);
}
