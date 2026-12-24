'use client';

import { useCart } from "@/app/components/cart-provider";
import type { Product } from "@/lib/types";

export default function AddToCartButton({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  const { addItem, openCart } = useCart();
  const soldOut = product.stock === 0;

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => {
        openCart();
        addItem(product);
      }}
      className={`rounded-md bg-ink px-4 py-2 text-sm font-medium text-cream transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/60 ${className}`}
    >
      {soldOut ? "Sold out" : "Add to cart"}
    </button>
  );
}
