'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { ShoppingBasket, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/components/cart-provider";
import QuantityStepper from "@/app/components/quantity-stepper";
import { formatPrice } from "@/lib/format";
import { storeInfo } from "@/lib/site";

export default function CartDrawer() {
  const { lines, totals, hasStockIssue, status, isOpen, closeCart, clearCart, refresh } = useCart();
  const { subtotal } = totals;
  const amountToFreeShipping = Math.max(storeInfo.freeShippingThreshold - subtotal, 0);
  const shippingProgress = Math.min(subtotal / storeInfo.freeShippingThreshold, 1) * 100;

  return (
    <Dialog open={isOpen} onClose={closeCart} className="relative z-60">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-ink/50 transition-opacity duration-500 ease-in-out data-closed:opacity-0"
      />

      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16">
            <DialogPanel
              transition
              className="pointer-events-auto w-screen max-w-md transform transition duration-500 ease-in-out data-closed:translate-x-full sm:duration-700"
            >
              <div className="flex h-full flex-col bg-cream shadow-xl">
                <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                  <div className="flex items-start justify-between">
                    <DialogTitle className="font-serif text-xl text-ink">Shopping cart</DialogTitle>
                    <button
                      type="button"
                      onClick={closeCart}
                      className="-m-2 p-2 text-ink/50 hover:text-ink"
                    >
                      <span className="sr-only">Close cart</span>
                      <X aria-hidden="true" className="size-6" />
                    </button>
                  </div>

                  {status === "error" && (
                    <p role="alert" className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                      Current prices and stock could not be loaded.{" "}
                      <button type="button" onClick={refresh} className="font-medium underline">
                        Try again
                      </button>
                    </p>
                  )}

                  {lines.length === 0 ? (
                    <div className="mt-20 flex flex-col items-center text-center text-ink/60">
                      <ShoppingBasket aria-hidden="true" className="size-12" />
                      <p className="mt-4">{status === "ready" ? "Your cart is empty." : "Loading your cart..."}</p>
                      <Link
                        href="/shop"
                        onClick={closeCart}
                        className="mt-6 font-medium text-accent hover:text-accent-hover"
                      >
                        Browse the shop <span aria-hidden="true">&rarr;</span>
                      </Link>
                    </div>
                  ) : (
                    <ul role="list" className="mt-8 divide-y divide-ink/10">
                      {lines.map((line) => {
                        const { product, lineTotal } = line;
                        return (
                        <li key={product.id} className="flex py-6">
                          <div className="relative size-24 shrink-0 overflow-hidden rounded-md border border-ink/10">
                            <Image
                              src={product.imageSrc}
                              alt={product.imageAlt}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          </div>

                          <div className="ml-4 flex flex-1 flex-col">
                            <div className="flex justify-between text-base font-medium text-ink">
                              <h3>
                                <Link href={`/shop/${product.slug}`} onClick={closeCart}>
                                  {product.name}
                                </Link>
                              </h3>
                              <p className="ml-4">{formatPrice(lineTotal)}</p>
                            </div>
                            <p className="mt-1 text-sm text-ink/60">
                              {formatPrice(product.price)} each
                            </p>

                            <div className="mt-3 flex flex-1 items-end">
                              <QuantityStepper line={line} />
                            </div>
                          </div>
                        </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {lines.length > 0 && (
                  <div className="border-t border-ink/10 px-4 py-6 sm:px-6">
                    <div className="flex justify-between text-base font-medium text-ink">
                      <p>Subtotal</p>
                      <p>{formatPrice(subtotal)}</p>
                    </div>
                    <p className="mt-0.5 text-sm text-ink/60">Shipping is added at checkout.</p>
                    <div className="mt-4">
                      <p className="text-sm text-ink/80">
                        {amountToFreeShipping > 0
                          ? `Add ${formatPrice(amountToFreeShipping)} more for free shipping.`
                          : "Your order ships free."}
                      </p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${shippingProgress}%` }} />
                      </div>
                    </div>
                    {hasStockIssue ? (
                      <p className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                        Fix the quantities marked above to check out.
                      </p>
                    ) : (
                      <Link
                        href="/checkout"
                        onClick={closeCart}
                        className="mt-6 block w-full rounded-md bg-accent px-6 py-3 text-center text-base font-medium text-cream shadow-xs transition hover:bg-accent-hover"
                      >
                        Go to checkout
                      </Link>
                    )}
                    <div className="mt-6 flex justify-between text-sm">
                      <button
                        type="button"
                        onClick={clearCart}
                        className="text-ink/60 hover:text-ink"
                      >
                        Clear cart
                      </button>
                      <button
                        type="button"
                        onClick={closeCart}
                        className="font-medium text-accent hover:text-accent-hover"
                      >
                        Continue shopping <span aria-hidden="true">&rarr;</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </DialogPanel>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
