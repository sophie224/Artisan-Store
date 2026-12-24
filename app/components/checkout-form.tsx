'use client';

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCart } from "@/app/components/cart-provider";
import FormField from "@/app/components/form-field";
import QuantityStepper from "@/app/components/quantity-stepper";
import Totals from "@/app/components/totals";
import { formatPrice } from "@/lib/format";

type ApiError = {
  code: string;
  message: string;
  fields?: Record<string, string>;
  orderId?: string;
};

const CONNECTION_ERROR: ApiError = {
  code: "CONNECTION",
  message: "We could not confirm your order. Check your connection and try again. Trying again will not create a second order.",
};

export default function CheckoutForm({
  defaultName,
  defaultEmail,
}: {
  defaultName?: string;
  defaultEmail?: string;
}) {
  const { lines, totals, status, hasStockIssue, clearCart, refresh } = useCart();
  const router = useRouter();
  const [phase, setPhase] = useState<"editing" | "submitting" | "placed">("editing");
  const [error, setError] = useState<ApiError | null>(null);
  // The key stays the same for every attempt from this page, so a retry cannot order twice.
  const idempotencyKey = useRef<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customer = Object.fromEntries(new FormData(event.currentTarget));
    idempotencyKey.current ??= crypto.randomUUID();
    setPhase("submitting");
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: idempotencyKey.current,
          items: lines.map(({ productId, quantity }) => ({ productId, quantity })),
          customer,
          expectedTotal: totals.total,
        }),
      });
      const body = (await response.json()) as { orderId: string } | { error: ApiError };

      if ("orderId" in body) {
        setPhase("placed");
        clearCart();
        router.push(`/orders/${body.orderId}`);
        return;
      }
      setError(body.error);
      // Show the current prices and stock next to the message.
      if (response.status === 409) refresh();
    } catch {
      setError(CONNECTION_ERROR);
    }
    setPhase("editing");
  }

  if (phase === "placed") {
    return <p role="status" className="mt-10 text-lg text-ink/70">Order placed. Opening your confirmation...</p>;
  }

  if (lines.length === 0) {
    if (status === "loading") return <p className="mt-10 text-lg text-ink/70">Loading your cart...</p>;
    if (status === "error") {
      return (
        <p role="alert" className="mt-10 text-lg text-ink/70">
          Your cart could not be loaded.{" "}
          <button type="button" onClick={refresh} className="font-medium text-accent hover:text-accent-hover">
            Try again
          </button>
        </p>
      );
    }
    return (
      <p className="mt-10 text-lg text-ink/70">
        Your cart is empty.{" "}
        <Link href="/shop" className="font-medium text-accent hover:text-accent-hover">
          Browse the shop
        </Link>
      </p>
    );
  }

  const fieldError = (name: string) => error?.fields?.[`customer.${name}`];

  return (
    <form onSubmit={submit} noValidate className="mt-10 grid items-start gap-12 lg:grid-cols-5 lg:gap-16">
      <div className="space-y-10 lg:col-span-3">
        <fieldset>
          <legend className="font-serif text-2xl text-ink">Contact</legend>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <FormField label="Full name" name="name" autoComplete="name" defaultValue={defaultName} error={fieldError("name")} />
            <FormField label="Email" name="email" type="email" autoComplete="email" defaultValue={defaultEmail} error={fieldError("email")} />
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-serif text-2xl text-ink">Shipping address</legend>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormField label="Street address" name="addressLine" autoComplete="street-address" error={fieldError("addressLine")} />
            </div>
            <FormField label="City" name="city" autoComplete="address-level2" error={fieldError("city")} />
            <FormField label="Postal code" name="postalCode" autoComplete="postal-code" error={fieldError("postalCode")} />
            <div className="sm:col-span-2">
              <FormField label="Country" name="country" autoComplete="country-name" error={fieldError("country")} />
            </div>
          </div>
        </fieldset>
      </div>

      <section aria-labelledby="summary-heading" className="rounded-lg border border-ink/10 bg-white p-6 sm:p-8 lg:col-span-2">
        <h2 id="summary-heading" className="font-serif text-2xl text-ink">Your order</h2>
        <ul role="list" className="mt-4 divide-y divide-ink/10">
          {lines.map((line) => (
            <li key={line.productId} className="flex gap-4 py-5">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-ink/5">
                <Image src={line.product.imageSrc} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div className="flex-1">
                <div className="mb-3 flex justify-between gap-4 text-ink">
                  <p>{line.product.name}</p>
                  <p className="tabular-nums">{formatPrice(line.lineTotal)}</p>
                </div>
                <QuantityStepper line={line} />
              </div>
            </li>
          ))}
        </ul>

        <div className="border-t border-ink/10 pt-5">
          <Totals totals={totals} />
        </div>

        {error && (
          <div role="alert" className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error.message}</p>
            {error.code === "PRICE_CHANGED" && <p className="mt-1">Check the new total, then place your order.</p>}
            {error.orderId && (
              <Link href={`/orders/${error.orderId}`} className="mt-1 inline-block font-medium underline">
                View that order
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={phase === "submitting" || hasStockIssue}
          className="mt-6 w-full rounded-md bg-accent px-6 py-3 text-base font-medium text-cream transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {phase === "submitting" ? "Placing order..." : "Place order"}
        </button>
        <p className="mt-3 text-center text-sm text-ink/60">This is a demo store. No payment is taken.</p>
      </section>
    </form>
  );
}
