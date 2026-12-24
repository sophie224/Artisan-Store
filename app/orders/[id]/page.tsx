import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelOrder } from "@/app/actions/orders";
import OrderStatusBadge from "@/app/components/order-status-badge";
import SubmitButton from "@/app/components/submit-button";
import Totals from "@/app/components/totals";
import { formatDate, formatPrice } from "@/lib/format";
import { getVisibleOrder } from "@/lib/order-access";
import { canChangeStatus, type OrderStatus } from "@/lib/order-status";
import { storeInfo } from "@/lib/site";

type Props = {
  params: Promise<{ id: string }>;
};

const headings: Record<OrderStatus, string> = {
  placed: "Your order is placed",
  shipped: "Your order is on its way",
  delivered: "Your order was delivered",
  cancelled: "Your order is cancelled",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const order = await getVisibleOrder((await params).id);
  // The address of a guest order is private, so search engines should not list it.
  return { title: order ? `Order #${order.number}` : "Order not found", robots: { index: false }, referrer: "no-referrer" };
}

export default async function OrderPage({ params }: Props) {
  const order = await getVisibleOrder((await params).id);
  if (!order) notFound();

  const { customer } = order;

  return (
    <div className="mx-auto max-w-3xl px-6 pt-36 pb-24 lg:pt-44">
      <h1 className="font-serif text-4xl text-ink">{headings[order.status]}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-ink/70">
        <OrderStatusBadge status={order.status} />
        <p>
          Order #{order.number}, {formatDate(order.createdAt)}
        </p>
      </div>
      {order.status === "placed" && (
        <p className="mt-6 text-lg text-ink/70">Thank you, {customer.name}. It ships within {storeInfo.shippingTime}.</p>
      )}

      <section aria-label="Items" className="mt-10 rounded-lg border border-ink/10 bg-white p-6 sm:p-8">
        <ul role="list" className="divide-y divide-ink/10">
          {order.items.map((item) => (
            <li key={item.productId} className="flex gap-4 py-5 first:pt-0">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-ink/5">
                <Image src={item.imageSrc} alt={item.imageAlt} fill sizes="64px" className="object-cover" />
              </div>
              <div className="flex flex-1 justify-between gap-4">
                <div>
                  <Link href={`/shop/${item.slug}`} className="text-ink hover:text-accent">
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-ink/60">
                    {item.quantity} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <p className="tabular-nums text-ink">{formatPrice(item.lineTotal)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t border-ink/10 pt-5">
          <Totals totals={order} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink">Shipping to</h2>
        <address className="mt-3 not-italic leading-relaxed text-ink/70">
          {customer.name}
          <br />
          {customer.addressLine}
          <br />
          {customer.postalCode} {customer.city}
          <br />
          {customer.country}
        </address>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Link
          href="/shop"
          className="rounded-md bg-ink px-6 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:bg-accent"
        >
          Continue shopping
        </Link>
        {canChangeStatus(order.status, "cancelled") && (
          <form action={cancelOrder.bind(null, order.id)}>
            <SubmitButton pendingLabel="Cancelling...">Cancel order</SubmitButton>
          </form>
        )}
      </div>
    </div>
  );
}
