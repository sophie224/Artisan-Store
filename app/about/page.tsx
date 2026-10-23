import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/app/components/section-heading";
import ValuesGrid from "@/app/components/values-grid";
import { IMAGE_BASE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
};

const promises = [
  {
    title: "We know every maker",
    description: "We only work with people whose workshops we have visited and whose process we can describe to you.",
  },
  {
    title: "Fair prices, paid upfront",
    description: "Makers set their own prices and are paid when we order, not when something sells.",
  },
  {
    title: "Packaging without plastic",
    description: "Orders ship in recycled cardboard and paper tape, and every box can go in your recycling bin.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-ink pt-36 pb-20 text-cream lg:pt-44">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <p className="text-sm uppercase tracking-widest text-accent">About us</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
            Every object has a story. We want you to know it.
          </h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2 lg:gap-20 lg:px-12">
        <div>
          <SectionHeading eyebrow="How we started" title="A shop for things made with care" />
          <div className="mt-6 space-y-5 leading-relaxed text-ink/70">
            <p>
              Artisan store brings together independent makers who care about materials, craft and
              the time it takes to do things well.
            </p>
            <p>
              Most of what we use every day is made far away, in huge quantities, by people we never
              hear about. We wanted the opposite: a small collection of useful things, each made in a
              small batch, by someone with a name and a workshop.
            </p>
            <p>
              We visit the workshops, learn how each piece is made, and share those stories alongside
              the work - so when you buy a bottle or a pencil, you know where it came from.
            </p>
          </div>
        </div>
        <div className="relative aspect-square overflow-hidden rounded-lg">
          <Image
            src={`${IMAGE_BASE}/category-page-01-featured-collection.jpg`}
            alt="Walnut desk organizer holding a phone, pens and cards beside a keyboard."
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="border-t border-ink/10 bg-ink/[0.03] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <SectionHeading
            eyebrow="What we stand for"
            title="Our values"
            description="Four principles guide every product we add to the shop."
          />
          <div className="mt-12">
            <ValuesGrid />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <SectionHeading eyebrow="Our promise" title="What you can count on" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {promises.map((promise) => (
            <div key={promise.title} className="rounded-lg border border-ink/10 p-8">
              <h3 className="font-serif text-xl text-ink">{promise.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{promise.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink py-20 text-center text-cream">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <h2 className="font-serif text-3xl sm:text-4xl">See what our makers are working on</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/shop"
              className="rounded-md bg-accent px-8 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:bg-accent-hover"
            >
              Shop the collection
            </Link>
            <Link
              href="/contact"
              className="rounded-md border border-cream/40 px-8 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:border-cream"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
