'use client';

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { getProductById } from "@/lib/products";
import type { CartItem, CartLine } from "@/lib/types";

const STORAGE_KEY = "artisan-store-cart";
const MAX_QUANTITY = 99;

type CartState = {
  items: CartItem[];
  hydrated: boolean;
};

type CartAction =
  | { type: "add"; productId: string; quantity: number }
  | { type: "remove"; productId: string }
  | { type: "setQuantity"; productId: string; quantity: number }
  | { type: "clear" }
  | { type: "hydrate"; items: CartItem[] };

function clamp(quantity: number) {
  return Math.min(Math.max(Math.floor(quantity), 0), MAX_QUANTITY);
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "add": {
      const existing = state.items.find((item) => item.productId === action.productId);
      const items = existing
        ? state.items.map((item) =>
            item.productId === action.productId
              ? { ...item, quantity: clamp(item.quantity + action.quantity) }
              : item,
          )
        : [...state.items, { productId: action.productId, quantity: clamp(action.quantity) }];
      return { ...state, items };
    }
    case "remove":
      return { ...state, items: state.items.filter((item) => item.productId !== action.productId) };
    case "setQuantity": {
      const quantity = clamp(action.quantity);
      if (quantity === 0) {
        return cartReducer(state, { type: "remove", productId: action.productId });
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.productId ? { ...item, quantity } : item,
        ),
      };
    }
    case "clear":
      return { ...state, items: [] };
    case "hydrate":
      return { items: action.items, hydrated: true };
  }
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item?.productId === "string" &&
        typeof item?.quantity === "number" &&
        item.quantity > 0 &&
        getProductById(item.productId) !== undefined,
    );
  } catch {
    return [];
  }
}

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  addItem: (productId: string, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], hydrated: false });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    dispatch({ type: "hydrate", items: readStoredCart() });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
    }
  }, [state]);

  const value = useMemo<CartContextValue>(() => {
    const lines: CartLine[] = [];
    for (const item of state.items) {
      const product = getProductById(item.productId);
      if (product) {
        lines.push({ ...item, product, lineTotal: product.price * item.quantity });
      }
    }

    return {
      lines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
      addItem: (productId, quantity = 1) => dispatch({ type: "add", productId, quantity }),
      removeItem: (productId) => dispatch({ type: "remove", productId }),
      setQuantity: (productId, quantity) => dispatch({ type: "setQuantity", productId, quantity }),
      clearCart: () => dispatch({ type: "clear" }),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    };
  }, [state.items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return context;
}
