import { getProducts, getProductsByIds } from "@/lib/products";

/** GET /api/products returns the catalog. GET /api/products?ids=p1,p2 returns only those products. */
export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.get("ids");
  const products =
    ids === null ? await getProducts() : await getProductsByIds(ids.split(",").slice(0, 100));
  return Response.json({ products });
}
