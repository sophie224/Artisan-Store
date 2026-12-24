import type { OrderStatus } from "@/lib/order-status";

/** All money values are whole cents. */
export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageSrc: string;
  imageAlt: string;
  details: string[];
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type CartLine = CartItem & {
  product: Product;
  lineTotal: number;
};

export type Totals = {
  subtotal: number;
  shipping: number;
  total: number;
};

export type OrderItem = {
  productId: string;
  name: string;
  slug: string;
  imageSrc: string;
  imageAlt: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type Order = Totals & {
  id: string;
  number: number;
  userId: string | null;
  status: OrderStatus;
  customer: {
    name: string;
    email: string;
    addressLine: string;
    city: string;
    postalCode: string;
    country: string;
  };
  items: OrderItem[];
  createdAt: Date;
};

export type OrderSummary = {
  id: string;
  number: number;
  status: OrderStatus;
  total: number;
  itemCount: number;
  createdAt: Date;
};
