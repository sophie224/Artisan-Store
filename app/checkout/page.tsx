import type { Metadata } from "next";
import CheckoutForm from "@/app/components/checkout-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-7xl px-6 pt-36 pb-24 lg:px-12 lg:pt-44">
      <h1 className="font-serif text-4xl text-ink">Checkout</h1>
      <CheckoutForm defaultName={user?.name} defaultEmail={user?.email} />
    </div>
  );
}
