import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/app/components/add-to-cart-button";
import StockNote from "@/app/components/stock-note";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col">
      <Link href={`/shop/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-ink/5">
          <Image
            src={product.imageSrc}
            alt={product.imageAlt}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
        <p className="mt-4 text-xs uppercase tracking-widest text-ink/50">{product.category}</p>
        <h3 className="mt-1 font-serif text-lg text-ink">{product.name}</h3>
      </Link>
      <div className="mt-3 flex items-center justify-between">
        <div>
          <p className="font-medium text-ink">{formatPrice(product.price)}</p>
          <StockNote stock={product.stock} />
        </div>
        <AddToCartButton product={product} />
      </div>
    </div>
  );
}
