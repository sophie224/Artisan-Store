export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export const categories = ["Ceramics", "Kitchen", "Stationery", "Woodwork", "Tools", "Textiles"];

export function categoryHref(category: string) {
  return `/shop?category=${encodeURIComponent(category)}`;
}
