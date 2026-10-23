import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { navLinks } from "@/lib/navigation";
import { categoryHref, getCategories } from "@/lib/products";
import { storeInfo } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-ink text-cream/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-5 lg:px-12">
        <div className="lg:col-span-2">
          <p className="font-serif text-2xl text-cream">Artisan store</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Handmade goods from small workshops. Every piece is made in small batches by the people
            who designed it.
          </p>
        </div>

        <div>
          <h2 className="text-sm uppercase tracking-widest text-cream">Shop</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {getCategories().map((category) => (
              <li key={category}>
                <Link
                  href={categoryHref(category)}
                  className="hover:text-cream transition"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm uppercase tracking-widest text-cream">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-cream transition">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm uppercase tracking-widest text-cream">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={`mailto:${storeInfo.email}`} className="hover:text-cream transition">
                {storeInfo.email}
              </a>
            </li>
            <li>{storeInfo.hours}</li>
            <li>Free shipping over {formatPrice(storeInfo.freeShippingThreshold)}</li>
            <li>{storeInfo.returnDays}-day returns</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-7xl px-6 py-6 text-xs text-cream/50 lg:px-12">
          © {new Date().getFullYear()} Artisan store. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
