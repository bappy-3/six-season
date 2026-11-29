import type { Product } from "@/data/types";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const usdWhole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const count = new Intl.NumberFormat("en-US");

export function formatPrice(value: number): string {
  return value >= 100 ? usdWhole.format(value) : usd.format(value);
}

export function formatPriceRange(product: Pick<Product, "priceMin" | "priceMax">): string {
  return `${formatPrice(product.priceMin)} – ${formatPrice(product.priceMax)}`;
}

export function formatNumber(value: number): string {
  return count.format(value);
}

export function formatQuantity(value: number, unit: string): string {
  return `${count.format(value)} ${pluralUnit(unit, value)}`;
}

const invariantUnits = new Set(["kg", "dozen", "sq m"]);

export function pluralUnit(unit: string, value: number): string {
  if (value === 1 || invariantUnits.has(unit)) return unit;
  if (unit === "box") return "boxes";
  return `${unit}s`;
}

export function formatLeadTime([min, max]: readonly [number, number]): string {
  return `${min}–${max} days`;
}

/** Formats an ISO date (YYYY-MM-DD or full timestamp) the same way on server and client. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}
