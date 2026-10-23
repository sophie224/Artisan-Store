'use client';

import { useCart } from "@/app/components/cart-provider";

export default function AddToCartButton({
  productId,
  className = "",
}: {
  productId: string;
  className?: string;
}) {
  const { addItem, openCart } = useCart();

  return (
    <button
      type="button"
      onClick={() => {
        addItem(productId);
        openCart();
      }}
      className={`rounded-md bg-ink px-4 py-2 text-sm font-medium text-cream transition hover:bg-accent ${className}`}
    >
      Add to cart
    </button>
  );
}
