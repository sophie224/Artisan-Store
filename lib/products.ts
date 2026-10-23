import { IMAGE_BASE } from "@/lib/site";
import type { Product } from "@/lib/types";

const products: Product[] = [
  {
    id: "p1",
    slug: "earthen-bottle",
    name: "Earthen Bottle",
    description:
      "A hand-thrown stoneware bottle with a matte glaze. Each piece has small variations in color and shape.",
    category: "Ceramics",
    price: 4800,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-01.jpg`,
    imageAlt: "Tall slender porcelain bottle with natural clay textured body and cork stopper.",
    details: [
      "Hand-thrown stoneware with a matte glaze",
      "Height 28 cm, holds 750 ml",
      "Natural cork stopper",
      "Hand wash only",
    ],
  },
  {
    id: "p2",
    slug: "nomad-tumbler",
    name: "Nomad Tumbler",
    description:
      "An insulated tumbler with a hand-finished olive coating that keeps drinks hot or cold for hours.",
    category: "Kitchen",
    price: 3500,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-02.jpg`,
    imageAlt: "Olive drab green insulated bottle with flared screw lid and flat top.",
    details: [
      "Double-wall stainless steel",
      "Holds 500 ml",
      "Keeps drinks hot for 6 hours, cold for 12",
      "Hand wash to protect the finish",
    ],
  },
  {
    id: "p3",
    slug: "focus-paper-refill",
    name: "Focus Paper Refill",
    description:
      "Thick, bright paper sheets made in small batches. Fits the Focus card tray and multi-pack.",
    category: "Stationery",
    price: 8900,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-03.jpg`,
    imageAlt: "Person using a pen to cross a task off a productivity paper card.",
    details: [
      "Pack of 100 heavyweight cards",
      "Fits the Focus Card Tray",
      "Acid-free, FSC-certified paper",
      "Made in small batches",
    ],
  },
  {
    id: "p4",
    slug: "machined-mechanical-pencil",
    name: "Machined Mechanical Pencil",
    description:
      "A solid, weighted pencil machined from a single block of metal, with a knurled grip.",
    category: "Stationery",
    price: 3500,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-04.jpg`,
    imageAlt: "Hand holding black machined steel mechanical pencil with brass tip and top.",
    details: [
      "Machined from solid steel with brass accents",
      "0.5 mm lead, refills included",
      "Knurled grip for control",
      "Weighs 28 g",
    ],
  },
  {
    id: "p5",
    slug: "focus-card-tray",
    name: "Focus Card Tray",
    description:
      "A walnut tray that keeps your cards and notes within reach on your desk.",
    category: "Woodwork",
    price: 6400,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-05.jpg`,
    imageAlt: "Paper card sitting upright in walnut card holder on desk.",
    details: [
      "Solid walnut, oiled by hand",
      "Holds up to 100 cards",
      "Felt-lined base protects your desk",
      "Wipe clean with a dry cloth",
    ],
  },
  {
    id: "p6",
    slug: "focus-multi-pack",
    name: "Focus Multi-Pack",
    description:
      "Three refill packs of sheets in natural, white and black, bundled in a recycled wrap.",
    category: "Stationery",
    price: 3900,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-06.jpg`,
    imageAlt: "Stack of 3 small drab green cardboard paper card refill boxes with white text.",
    details: [
      "Three packs: natural, white and black",
      "100 cards per pack",
      "Wrapped in recycled paper",
      "Fits the Focus Card Tray",
    ],
  },
  {
    id: "p7",
    slug: "brass-scissors",
    name: "Brass Scissors",
    description:
      "Forged brass scissors with a heavy, balanced feel. They develop a warm patina over time.",
    category: "Tools",
    price: 5000,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-07.jpg`,
    imageAlt: "Brass scissors with geometric design, black steel finger holes, and included upright brass stand.",
    details: [
      "Forged brass handles, steel blades",
      "Includes an upright brass stand",
      "Length 17 cm",
      "Develops a warm patina over time",
    ],
  },
  {
    id: "p8",
    slug: "focus-carry-pouch",
    name: "Focus Carry Pouch",
    description:
      "A textured wool felt pouch with a snap flap, sized for cards, a pen and small tools.",
    category: "Textiles",
    price: 3200,
    imageSrc: `${IMAGE_BASE}/category-page-04-image-card-08.jpg`,
    imageAlt: "Textured gray felt pouch for paper cards with snap button flap and elastic pen holder loop.",
    details: [
      "Textured wool felt with a snap closure",
      "Elastic loop holds one pen",
      "Fits up to 50 cards",
      "Spot clean only",
    ],
  },
];

export function getProducts() {
  return products;
}

export function getFeaturedProducts(count = 4) {
  return products.slice(0, count);
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getCategories() {
  return [...new Set(products.map((product) => product.category))];
}

export function categoryHref(category: string) {
  return `/shop?category=${encodeURIComponent(category)}`;
}

export function getProductsByCategory(category: string) {
  return products.filter((product) => product.category === category);
}

export function getRelatedProducts(product: Product, count = 4) {
  const others = products.filter((p) => p.id !== product.id);
  const sameCategory = others.filter((p) => p.category === product.category);
  const rest = others.filter((p) => p.category !== product.category);
  return [...sameCategory, ...rest].slice(0, count);
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}
