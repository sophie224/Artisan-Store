import type { Pool } from "pg";
import type { Product } from "@/lib/types";

/** Inserts products that are missing. Existing rows keep their current price and stock. */
export async function seed(pool: Pool, products: Product[]): Promise<number> {
  let inserted = 0;
  for (const [position, product] of products.entries()) {
    const result = await pool.query(
      `INSERT INTO products
         (id, slug, name, description, category, price_cents, stock, image_src, image_alt, details, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO NOTHING`,
      [
        product.id,
        product.slug,
        product.name,
        product.description,
        product.category,
        product.price,
        product.stock,
        product.imageSrc,
        product.imageAlt,
        product.details,
        position,
      ],
    );
    inserted += result.rowCount ?? 0;
  }
  return inserted;
}
