import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/app/components/product-card";
import { categories, categoryHref } from "@/lib/navigation";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop",
};

type Props = {
  searchParams: Promise<{ category?: string | string[] }>;
};

export default async function ShopPage({ searchParams }: Props) {
  const { category: rawCategory } = await searchParams;
  const allProducts = await getProducts();
  const requested = Array.isArray(rawCategory) ? rawCategory[0] : rawCategory;
  const activeCategory = requested && categories.includes(requested) ? requested : undefined;
  const products = activeCategory
    ? allProducts.filter((product) => product.category === activeCategory)
    : allProducts;

  const filters = [
    { label: "All", href: "/shop", active: !activeCategory, count: allProducts.length },
    ...categories.map((category) => ({
      label: category,
      href: categoryHref(category),
      active: category === activeCategory,
      count: allProducts.filter((product) => product.category === category).length,
    })),
  ];

  return (
    <>
      <section className="bg-ink pt-36 pb-16 text-cream lg:pt-44">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <p className="text-sm uppercase tracking-widest text-accent">The collection</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{activeCategory ?? "All products"}</h1>
          <p className="mt-4 max-w-xl text-cream/70">
            Handmade pieces from independent workshops. Every item is made in a small batch, so
            stock is limited.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-12">
        <nav aria-label="Product categories" className="flex flex-wrap gap-3">
          {filters.map((filter) => (
            <Link
              key={filter.label}
              href={filter.href}
              aria-current={filter.active ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                filter.active
                  ? "border-ink bg-ink text-cream"
                  : "border-ink/20 text-ink/70 hover:border-ink hover:text-ink"
              }`}
            >
              {filter.label} <span className="opacity-60">({filter.count})</span>
            </Link>
          ))}
        </nav>

        <p className="mt-8 text-sm text-ink/60">
          Showing {products.length} {products.length === 1 ? "product" : "products"}
        </p>

        <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </>
  );
}
