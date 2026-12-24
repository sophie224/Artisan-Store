import "server-only";
import { cache } from "react";
import { pool } from "@/lib/db";
import type { Product } from "@/lib/types";

const COLUMNS = `
  id, slug, name, description, category, price_cents AS price, stock,
  image_src AS "imageSrc", image_alt AS "imageAlt", details
`;

export const getProducts = cache(async (): Promise<Product[]> => {
  const { rows } = await pool.query<Product>(`SELECT ${COLUMNS} FROM products ORDER BY position`);
  return rows;
});

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const { rows } = await pool.query<Product>(
    `SELECT ${COLUMNS} FROM products WHERE id = ANY($1) ORDER BY position`,
    [ids],
  );
  return rows;
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | undefined> => {
  const { rows } = await pool.query<Product>(`SELECT ${COLUMNS} FROM products WHERE slug = $1`, [slug]);
  return rows[0];
});

/** Products from the same category first, then the rest of the catalog. */
export async function getRelatedProducts(product: Product, count = 4): Promise<Product[]> {
  const { rows } = await pool.query<Product>(
    `SELECT ${COLUMNS} FROM products WHERE id <> $1 ORDER BY (category = $2) DESC, position LIMIT $3`,
    [product.id, product.category, count],
  );
  return rows;
}
