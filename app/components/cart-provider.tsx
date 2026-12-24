'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { cartReducer, emptyCart, parseStoredCart, summarizeCart, type CartState } from "@/lib/cart";
import type { CartLine, Product, Totals } from "@/lib/types";

const STORAGE_KEY = "artisan-store-cart";

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  totals: Totals;
  hasStockIssue: boolean;
  status: CartState["status"];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  /** Loads current prices and stock for everything in the cart. */
  refresh: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, emptyCart);
  const [isOpen, setIsOpen] = useState(false);

  const loadProducts = useCallback(async (requestedIds: string[]) => {
    if (requestedIds.length === 0) {
      dispatch({ type: "productsLoaded", requestedIds, products: [] });
      return;
    }
    try {
      const response = await fetch(`/api/products?ids=${requestedIds.map(encodeURIComponent).join(",")}`);
      if (!response.ok) throw new Error(`Products request failed with ${response.status}`);
      const { products } = (await response.json()) as { products: Product[] };
      dispatch({ type: "productsLoaded", requestedIds, products });
    } catch {
      dispatch({ type: "productsFailed" });
    }
  }, []);

  // Only ids and quantities are stored in the browser. Prices and stock always come from the server.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage can be blocked. The cart then lasts until the page is closed.
    }
    const items = parseStoredCart(stored);
    dispatch({ type: "restore", items });
    void loadProducts(items.map((item) => item.productId));
  }, [loadProducts]);

  useEffect(() => {
    if (!state.restored) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // See above.
    }
  }, [state.items, state.restored]);

  const value = useMemo<CartContextValue>(() => {
    const refresh = () => void loadProducts(state.items.map((item) => item.productId));
    return {
      ...summarizeCart(state),
      status: state.status,
      addItem: (product) => dispatch({ type: "add", product }),
      removeItem: (productId) => dispatch({ type: "remove", productId }),
      setQuantity: (productId, quantity) => dispatch({ type: "setQuantity", productId, quantity }),
      clearCart: () => dispatch({ type: "clear" }),
      refresh,
      isOpen,
      openCart: () => {
        setIsOpen(true);
        refresh();
      },
      closeCart: () => setIsOpen(false),
    };
  }, [state, isOpen, loadProducts]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return context;
}
