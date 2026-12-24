import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronDown, Hand, RotateCcw, Truck } from "lucide-react";
import AddToCartButton from "@/app/components/add-to-cart-button";
import ProductCard from "@/app/components/product-card";
import StockNote from "@/app/components/stock-note";
import { formatPrice } from "@/lib/format";
import { categoryHref } from "@/lib/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { storeInfo } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
};

// Prices and stock change, so the page is rendered for each request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product);

  const infoSections = [
    {
      title: "Shipping",
      body: `Orders ship within ${storeInfo.shippingTime}. Shipping is free on orders over ${formatPrice(storeInfo.freeShippingThreshold)}; smaller orders are charged at checkout.`,
    },
    {
      title: "Returns",
      body: `Not quite right? Send it back unused within ${storeInfo.returnDays} days for a full refund. Because every piece is handmade, small variations are part of its character and not a defect.`,
    },
    {
      title: "About the maker",
      body: "This piece is made in a small independent workshop. Each one is finished by hand, so yours will be slightly different from the one in the photo.",
    },
  ];

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 pt-36 pb-24 lg:px-12 lg:pt-44">
        <nav aria-label="Breadcrumb" className="text-sm text-ink/60">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/shop" className="hover:text-ink">Shop</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={categoryHref(product.category)} className="hover:text-ink">
                {product.category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="mt-8 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-ink/5">
            <Image
              src={product.imageSrc}
              alt={product.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-ink/50">{product.category}</p>
            <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">{product.name}</h1>
            <p className="mt-4 text-2xl text-ink">{formatPrice(product.price)}</p>
            <StockNote stock={product.stock} />
            <p className="mt-8 text-lg leading-relaxed text-ink/70">{product.description}</p>

            <AddToCartButton product={product} className="mt-10 w-full px-8 py-3 sm:w-auto" />

            <ul className="mt-10 space-y-3 border-t border-ink/10 pt-8 text-sm text-ink/80">
              <li className="flex items-center gap-3">
                <Truck aria-hidden="true" className="size-5 text-accent" />
                Free shipping over {formatPrice(storeInfo.freeShippingThreshold)}
              </li>
              <li className="flex items-center gap-3">
                <RotateCcw aria-hidden="true" className="size-5 text-accent" />
                {storeInfo.returnDays}-day returns
              </li>
              <li className="flex items-center gap-3">
                <Hand aria-hidden="true" className="size-5 text-accent" />
                Handmade in a small batch
              </li>
            </ul>

            <div className="mt-10">
              <h2 className="font-serif text-xl text-ink">Details</h2>
              <ul className="mt-4 space-y-2 text-ink/70">
                {product.details.map((detail) => (
                  <li key={detail} className="flex gap-3">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {infoSections.map((section) => (
                <details key={section.title} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-ink">
                    {section.title}
                    <ChevronDown aria-hidden="true" className="size-5 text-ink/50 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink/70">{section.body}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="border-t border-ink/10 bg-ink/[0.03] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <h2 className="font-serif text-3xl text-ink">You may also like</h2>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
