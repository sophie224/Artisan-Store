import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import OrderStatusBadge from "@/app/components/order-status-badge";
import { formatDate, formatPrice } from "@/lib/format";
import { getOrdersForUser } from "@/lib/orders";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your account",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }
  const orders = await getOrdersForUser(user.id);

  const memberSince = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    user.createdAt,
  );

  return (
    <div className="mx-auto max-w-3xl px-6 pt-36 pb-24 lg:pt-44">
      <p className="text-sm uppercase tracking-widest text-accent">Your account</p>
      <h1 className="mt-3 font-serif text-4xl text-ink">Hello, {user.name}</h1>

      <dl className="mt-10 divide-y divide-ink/10 rounded-lg border border-ink/10 bg-white">
        <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
          <dt className="text-sm text-ink/60">Name</dt>
          <dd className="text-ink">{user.name}</dd>
        </div>
        <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
          <dt className="text-sm text-ink/60">Email</dt>
          <dd className="text-ink">{user.email}</dd>
        </div>
        <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
          <dt className="text-sm text-ink/60">Member since</dt>
          <dd className="text-ink">{memberSince}</dd>
        </div>
      </dl>

      <h2 className="mt-12 font-serif text-2xl text-ink">Your orders</h2>
      {orders.length === 0 ? (
        <p className="mt-4 text-ink/70">Orders you place while signed in will show here.</p>
      ) : (
        <ul role="list" className="mt-4 divide-y divide-ink/10 rounded-lg border border-ink/10 bg-white">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition hover:bg-ink/[0.03]"
              >
                <span>
                  <span className="block font-medium text-ink">Order #{order.number}</span>
                  <span className="text-sm text-ink/60">
                    {formatDate(order.createdAt)}, {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                  </span>
                </span>
                <span className="flex items-center gap-4">
                  <OrderStatusBadge status={order.status} />
                  <span className="tabular-nums text-ink">{formatPrice(order.total)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Link
          href="/shop"
          className="rounded-md bg-ink px-6 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:bg-accent"
        >
          Continue shopping
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="flex items-center gap-2 rounded-md border border-ink/20 px-6 py-3 text-sm font-medium uppercase tracking-widest text-ink transition hover:border-ink"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
