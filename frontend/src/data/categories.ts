import type { Category, CategorySlug } from "./types";

export const img = (name: string) => `/images/catalog/${name}.webp`;

export const categories: Category[] = [
  {
    slug: "jute-handicrafts",
    name: "Jute & Handicrafts",
    summary: "Jute bags, fabric and twine, plus handwoven baskets and accessories.",
    subcategories: ["Jute bags", "Jute fabric & twine", "Baskets", "Woven accessories"],
    image: img("basket-willow-1"),
  },
  {
    slug: "apparel-textiles",
    name: "Apparel & Textiles",
    summary: "Knitwear, denim and woven fabric from garment and weaving units.",
    subcategories: ["Knitwear", "Denim", "Woven fabric", "Printed fabric"],
    image: img("tshirt-2"),
  },
  {
    slug: "leather-products",
    name: "Leather Products",
    summary: "Small leather goods, bags, belts and footwear.",
    subcategories: ["Wallets & small goods", "Bags", "Belts", "Footwear"],
    image: img("handbag-1"),
  },
  {
    slug: "home-lifestyle",
    name: "Home & Lifestyle",
    summary: "Tableware, towels and terracotta for retail and hospitality buyers.",
    subcategories: ["Tableware", "Drinkware", "Home textiles", "Garden & decor"],
    image: img("terracotta-1"),
  },
  {
    slug: "food-agriculture",
    name: "Food & Agriculture",
    summary: "Rice, tea, spices, honey and packaged foods.",
    subcategories: ["Processed foods", "Rice & grains", "Tea", "Spices"],
    image: img("spice-3"),
  },
  {
    slug: "industrial-products",
    name: "Industrial Products",
    summary: "Thread, yarn, cordage and export packaging.",
    subcategories: ["Thread & yarn", "Rope & cord", "Packaging"],
    image: img("rope-1"),
  },
];

const bySlug = new Map(categories.map((c) => [c.slug, c]));

export function getCategory(slug: string): Category | undefined {
  return bySlug.get(slug as CategorySlug);
}

export function categoryName(slug: CategorySlug): string {
  return bySlug.get(slug)?.name ?? slug;
}
