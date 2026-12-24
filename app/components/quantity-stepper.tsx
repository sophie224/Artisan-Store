'use client';

import { Minus, Plus } from "lucide-react";
import { useCart } from "@/app/components/cart-provider";
import { maxQuantity } from "@/lib/cart";
import type { CartLine } from "@/lib/types";

/** Quantity controls for one cart line, with a fix when the cart holds more than is in stock. */
export default function QuantityStepper({ line }: { line: CartLine }) {
  const { setQuantity, removeItem } = useCart();
  const { product, quantity } = line;
  const limit = maxQuantity(product);

  return (
    <div className="w-full text-sm">
      <div className="flex items-end justify-between">
        <div className="flex items-center rounded-md border border-ink/20">
          <button
            type="button"
            onClick={() => setQuantity(product.id, quantity - 1)}
            className="p-1.5 text-ink/70 hover:text-ink"
          >
            <span className="sr-only">Decrease quantity of {product.name}</span>
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            disabled={quantity >= limit}
            onClick={() => setQuantity(product.id, quantity + 1)}
            className="p-1.5 text-ink/70 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
          >
            <span className="sr-only">Increase quantity of {product.name}</span>
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => removeItem(product.id)}
          className="font-medium text-accent hover:text-accent-hover"
        >
          Remove
        </button>
      </div>

      {quantity > product.stock ? (
        <p role="alert" className="mt-2 text-red-700">
          {product.stock === 0 ? (
            "Sold out. Remove it to continue."
          ) : (
            <>
              Only {product.stock} left.{" "}
              <button
                type="button"
                onClick={() => setQuantity(product.id, product.stock)}
                className="font-medium underline"
              >
                Change to {product.stock}
              </button>
            </>
          )}
        </p>
      ) : (
        quantity === product.stock && <p className="mt-2 text-ink/60">That is all we have in stock.</p>
      )}
    </div>
  );
}
