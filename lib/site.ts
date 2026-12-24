export const IMAGE_BASE = "https://tailwindcss.com/plus-assets/img/ecommerce-images";

export const storeInfo = {
  email: "hello@example.com",
  hours: "Mon-Fri, 9:00-17:00",
  shippingTime: "2-4 business days",
  freeShippingThreshold: 10000,
  shippingFee: 800,
  returnDays: 30,
};

export const values = [
  {
    icon: "hand",
    title: "Made by hand",
    description: "Every piece is shaped, cut or stitched by the person who designed it.",
  },
  {
    icon: "leaf",
    title: "Honest materials",
    description: "Natural clay, solid wood, brass and canvas, chosen to age well rather than wear out.",
  },
  {
    icon: "package",
    title: "Small batches",
    description: "We order in small runs, so nothing sits in a warehouse and makers are paid fairly.",
  },
  {
    icon: "heart",
    title: "Built to last",
    description: "Objects meant for daily use, for years. If something breaks, we help you repair it.",
  },
] as const;
