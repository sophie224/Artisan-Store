import Image from "next/image";
import Link from "next/link";
import { RotateCcw, Truck } from "lucide-react";
import ProductCard from "@/app/components/product-card";
import SectionHeading from "@/app/components/section-heading";
import ValuesGrid from "@/app/components/values-grid";
import { formatPrice } from "@/lib/format";
import { categories as categoryNames, categoryHref } from "@/lib/navigation";
import { getProducts } from "@/lib/products";
import { IMAGE_BASE, storeInfo } from "@/lib/site";

const steps = [
  {
    title: "We find the makers",
    description: "We visit small workshops and studios, and only stock work we would use every day ourselves.",
  },
  {
    title: "They make it by hand",
    description: "Each batch is made to order in the maker's own studio, with their own tools and methods.",
  },
  {
    title: "It ships to you",
    description: "We pack every order in recycled, plastic-free packaging and send it straight to your door.",
  },
];

// Prices and stock change, so the page is rendered for each request.
export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getProducts();
  const featured = products.slice(0, 4);
  const categories = categoryNames.flatMap((name) => {
    const inCategory = products.filter((product) => product.category === name);
    return inCategory.length > 0 ? [{ name, count: inCategory.length, image: inCategory[0] }] : [];
  });

  return (
    <>
      <section className="relative flex min-h-[85vh] items-end overflow-hidden bg-ink pt-32">
        <Image
          src={`${IMAGE_BASE}/home-page-01-hero-full-width.jpg`}
          alt="Paper cards in a walnut tray beside a brass pencil and a dark green card case."
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="relative mx-auto w-full max-w-7xl px-6 pb-20 lg:px-12 lg:pb-28">
          <p className="text-sm uppercase tracking-widest text-cream/80">Made by hand, in small batches</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight text-cream sm:text-7xl">
            Objects with a story behind them.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream/80">
            We work with independent makers to bring you everyday goods that are built to last -
            and we tell you who made them, and how.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="rounded-md bg-accent px-8 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:bg-accent-hover"
            >
              Shop the collection
            </Link>
            <Link
              href="/about"
              className="rounded-md border border-cream/40 px-8 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:border-cream"
            >
              Our story
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-5 text-sm text-ink/80 sm:flex-row sm:justify-center sm:gap-12 lg:px-12">
          <p className="flex items-center gap-2">
            <Truck aria-hidden="true" className="size-5 text-accent" />
            Free shipping on orders over {formatPrice(storeInfo.freeShippingThreshold)}
          </p>
          <p className="flex items-center gap-2">
            <RotateCcw aria-hidden="true" className="size-5 text-accent" />
            {storeInfo.returnDays}-day returns, no questions asked
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <SectionHeading
          eyebrow="Browse"
          title="Shop by category"
          description="From the kitchen table to the writing desk - pieces for the places you spend your days."
        />
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={categoryHref(category.name)}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-ink"
            >
              <Image
                src={category.image.imageSrc}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover opacity-75 transition duration-500 group-hover:scale-105 group-hover:opacity-60"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute bottom-0 p-4 sm:p-6">
                <h3 className="font-serif text-xl text-cream sm:text-2xl">{category.name}</h3>
                <p className="mt-1 text-sm text-cream/70">
                  {category.count} {category.count === 1 ? "piece" : "pieces"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-ink/[0.03] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="New this season" title="Featured pieces" />
            <Link href="/shop" className="text-sm font-medium text-accent hover:text-accent-hover">
              View all products <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2 lg:gap-20 lg:px-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
          <Image
            src={`${IMAGE_BASE}/home-page-03-feature-section-full-width.jpg`}
            alt="Wooden shelves holding ceramics, folded textiles and small objects in a bright studio."
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <SectionHeading
            eyebrow="Our story"
            title="Fewer, better things"
            description="Artisan store started with a simple idea: the things we use every day should be made with care, and we should know who made them."
          />
          <p className="mt-6 leading-relaxed text-ink/70">
            Every product page tells you where a piece comes from, what it is made of and how to look
            after it. When you buy from us, most of the price goes directly to the maker.
          </p>
          <Link
            href="/about"
            className="mt-8 inline-block text-sm font-medium uppercase tracking-widest text-accent hover:text-accent-hover"
          >
            Read more about us <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>

      <section className="border-t border-ink/10 py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <SectionHeading eyebrow="What we stand for" title="Why shop with us" />
          <div className="mt-12">
            <ValuesGrid />
          </div>
        </div>
      </section>

      <section className="bg-ink py-24 text-cream">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <p className="text-sm uppercase tracking-widest text-accent">How it works</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">From workshop to your home</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t border-cream/20 pt-6">
                <span className="font-serif text-4xl text-accent">0{index + 1}</span>
                <h3 className="mt-4 font-serif text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/70">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 text-center lg:px-12">
        <h2 className="mx-auto max-w-2xl font-serif text-3xl text-ink sm:text-4xl">
          Find something you&apos;ll keep for years.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-ink/70">
          Browse the full collection of handmade pieces, each one made in a small batch.
        </p>
        <Link
          href="/shop"
          className="mt-10 inline-block rounded-md bg-ink px-8 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:bg-accent"
        >
          Browse the shop
        </Link>
      </section>
    </>
  );
}
