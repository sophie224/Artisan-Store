import type { OrderStatus } from "@/lib/order-status";

const styles: Record<OrderStatus, { label: string; className: string }> = {
  placed: { label: "Placed", className: "bg-accent/10 text-accent-hover" },
  shipped: { label: "Shipped", className: "bg-sky-100 text-sky-900" },
  delivered: { label: "Delivered", className: "bg-emerald-100 text-emerald-900" },
  cancelled: { label: "Cancelled", className: "bg-ink/10 text-ink/70" },
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = styles[status];
  return <span className={`rounded-full px-3 py-1 text-sm font-medium ${className}`}>{label}</span>;
}
