'use client';

import { ShoppingBasket, Menu, User, X } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/app/components/cart-provider";
import { navLinks } from "@/lib/navigation";

function isActiveLink(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-ink py-6">
      <div className="flex items-center justify-between max-w-7xl mx-auto px-6 lg:px-12">

        <Link href="/" className="font-bold text-xl">
          <span className="text-2xl md:text-3xl font-medium text-cream tracking-wide font-serif">
            Artisan store
          </span>
        </Link>

        <nav className="hidden md:flex gap-10">
          {navLinks.map((link) => {
            const active = isActiveLink(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`
                  relative py-1 text-sm uppercase tracking-wide transition
                  after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300
                  ${active ? "text-cream after:scale-x-100" : "text-cream/70 hover:text-cream after:scale-x-0 hover:after:scale-x-100"}
                `}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 text-cream">
          <Link href="/account" aria-label="Your account" className="transition hover:text-accent">
            <User aria-hidden="true" className="size-6" />
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative"
            aria-label={`Open cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
          >
            <ShoppingBasket aria-hidden="true" className="size-6" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 flex min-w-5 h-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-medium text-cream">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <X className="size-6 transition-transform duration-300" />
            ) : (
              <Menu className="size-6 transition-transform duration-300" />
            )}
          </button>
        </div>
      </div>

      <div
        className={`
          md:hidden bg-ink overflow-hidden transition-all duration-300 ease-in-out
          ${isOpen ? "max-h-96 opacity-100 py-6" : "max-h-0 opacity-0 py-0"}
        `}
      >
        <nav className="flex flex-col gap-6 px-6 uppercase tracking-widest text-sm">
          {navLinks.map((link) => {
            const active = isActiveLink(pathname, link.href);
            return (
              <Link
                key={link.href}
                onClick={() => setIsOpen(false)}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`border-l-2 pl-3 transition ${active ? "border-accent text-cream" : "border-transparent text-cream/70 hover:text-cream"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
