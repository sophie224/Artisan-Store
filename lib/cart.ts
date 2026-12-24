import { calculateTotals } from "@/lib/pricing";
import type { CartItem, CartLine, Product } from "@/lib/types";

export const MAX_QUANTITY = 99;

export type CartState = {
  items: CartItem[];
  /** Latest product data from the server, by product id. */
  products: Record<string, Product>;
  status: "loading" | "ready" | "error";
  /** False until the stored cart has been read, so an empty cart never overwrites it. */
  restored: boolean;
};

export type CartAction =
  | { type: "restore"; items: CartItem[] }
  | { type: "productsLoaded"; requestedIds: string[]; products: Product[] }
  | { type: "productsFailed" }
  | { type: "add"; product: Product }
  | { type: "setQuantity"; productId: string; quantity: number }
  | { type: "remove"; productId: string }
  | { type: "clear" };

export const emptyCart: CartState = { items: [], products: {}, status: "loading", restored: false };

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "restore":
      return { ...state, items: action.items, restored: true };

    case "productsLoaded": {
      const products = { ...state.products };
      for (const product of action.products) products[product.id] = product;
      // A requested product that did not come back is no longer sold.
      const found = new Set(action.products.map((product) => product.id));
      const gone = new Set(action.requestedIds.filter((id) => !found.has(id)));
      return {
        ...state,
        items: state.items.filter((item) => !gone.has(item.productId)),
        products,
        status: "ready",
      };
    }

    case "productsFailed":
      return { ...state, status: "error" };

    case "add": {
      const { product } = action;
      const products = { ...state.products, [product.id]: product };
      const current = state.items.find((item) => item.productId === product.id);
      const quantity = Math.min((current?.quantity ?? 0) + 1, maxQuantity(product));
      if (quantity === 0) return { ...state, products };
      const items = current
        ? state.items.map((item) => (item === current ? { ...item, quantity } : item))
        : [...state.items, { productId: product.id, quantity }];
      return { ...state, items, products };
    }

    case "setQuantity": {
      const product = state.products[action.productId];
      const limit = product ? maxQuantity(product) : MAX_QUANTITY;
      const quantity = Math.min(Math.floor(action.quantity), limit);
      if (!(quantity > 0)) return cartReducer(state, { type: "remove", productId: action.productId });
      return {
        ...state,
        items: state.items.map((item) => (item.productId === action.productId ? { ...item, quantity } : item)),
      };
    }

    case "remove":
      return { ...state, items: state.items.filter((item) => item.productId !== action.productId) };

    case "clear":
      return { ...state, items: [] };
  }
}

export function maxQuantity(product: Product) {
  return Math.min(product.stock, MAX_QUANTITY);
}

export function summarizeCart(state: CartState) {
  const lines: CartLine[] = [];
  for (const item of state.items) {
    const product = state.products[item.productId];
    if (product) lines.push({ ...item, product, lineTotal: product.price * item.quantity });
  }
  return {
    lines,
    itemCount: state.items.reduce((sum, item) => sum + item.quantity, 0),
    // Stock can drop after an item was added, so a cart may hold more than is left.
    hasStockIssue: lines.some((line) => line.quantity > line.product.stock),
    totals: calculateTotals(lines.map((line) => ({ unitPrice: line.product.price, quantity: line.quantity }))),
  };
}

/** Reads a stored cart and drops anything that is not a valid item. */
export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const items = new Map<string, CartItem>();
    for (const entry of parsed) {
      const { productId, quantity } = (entry ?? {}) as Partial<CartItem>;
      if (typeof productId !== "string" || !Number.isInteger(quantity) || quantity! < 1) continue;
      items.set(productId, { productId, quantity: Math.min(quantity!, MAX_QUANTITY) });
    }
    return [...items.values()];
  } catch {
    return [];
  }
}
