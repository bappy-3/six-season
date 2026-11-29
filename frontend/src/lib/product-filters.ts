import { categoryName, getCategory } from "@/data/categories";
import {
  supplierLocations,
  type CategorySlug,
  type Product,
  type Supplier,
  type SupplierLocation,
  type VerificationStatus,
} from "@/data/types";
import { matchesQuery, titleRank } from "./search";

export const sortOptions = [
  { value: "popular", label: "Most viewed" },
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "moq-asc", label: "Lowest minimum order" },
  { value: "lead-asc", label: "Shortest lead time" },
] as const;
export type SortValue = (typeof sortOptions)[number]["value"];

export const moqOptions = [500, 1000, 2000, 5000] as const;

export const filterableStatuses: VerificationStatus[] = ["demo-verified", "under-review", "unverified"];

export interface ProductFilters {
  q: string;
  category: CategorySlug | "";
  sub: string;
  locations: SupplierLocation[];
  /** Largest acceptable minimum order quantity; 0 means any. */
  maxMoq: number;
  statuses: VerificationStatus[];
  sort: SortValue;
  view: "grid" | "list";
  page: number;
}

function parseList<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  return (raw ?? "").split(",").filter((v): v is T => (allowed as readonly string[]).includes(v));
}

/** Reads filters from the address, ignoring anything unrecognised. */
export function parseProductFilters(params: URLSearchParams): ProductFilters {
  const category = getCategory(params.get("category") ?? "")?.slug ?? "";
  const sort = sortOptions.find((o) => o.value === params.get("sort"))?.value ?? "popular";
  const maxMoq = Number(params.get("moq"));
  const page = Number(params.get("page"));
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    category,
    sub: category ? (params.get("sub") ?? "") : "",
    locations: parseList(params.get("location"), supplierLocations),
    maxMoq: Number.isInteger(maxMoq) && maxMoq > 0 ? maxMoq : 0,
    statuses: parseList(params.get("status"), filterableStatuses),
    sort,
    view: params.get("view") === "list" ? "list" : "grid",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** Writes only the non-default values, so addresses stay short. */
export function productFiltersToQuery(f: ProductFilters): string {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.category) params.set("category", f.category);
  if (f.category && f.sub) params.set("sub", f.sub);
  if (f.locations.length) params.set("location", f.locations.join(","));
  if (f.maxMoq) params.set("moq", String(f.maxMoq));
  if (f.statuses.length) params.set("status", f.statuses.join(","));
  if (f.sort !== "popular") params.set("sort", f.sort);
  if (f.view !== "grid") params.set("view", f.view);
  if (f.page > 1) params.set("page", String(f.page));
  const text = params.toString();
  return text ? `?${text}` : "";
}

type Facet = "category" | "locations" | "maxMoq" | "statuses";

/** Filters products. `ignore` leaves out one group, which is how option counts are computed. */
export function filterProducts(
  products: Product[],
  suppliers: Map<string, Supplier>,
  f: ProductFilters,
  ignore?: Facet,
): Product[] {
  return products.filter((p) => {
    const supplier = suppliers.get(p.supplierId);
    if (
      f.q &&
      !matchesQuery(
        f.q,
        p.name,
        p.summary,
        p.subcategory,
        categoryName(p.category),
        supplier?.name ?? "",
        ...p.materials,
      )
    )
      return false;
    if (ignore !== "category" && f.category) {
      if (p.category !== f.category) return false;
      if (f.sub && p.subcategory !== f.sub) return false;
    }
    if (ignore !== "locations" && f.locations.length && (!supplier || !f.locations.includes(supplier.location)))
      return false;
    if (ignore !== "maxMoq" && f.maxMoq && p.moq > f.maxMoq) return false;
    if (ignore !== "statuses" && f.statuses.length && (!supplier || !f.statuses.includes(supplier.status)))
      return false;
    return true;
  });
}

export function sortProducts(products: Product[], sort: SortValue, q = ""): Product[] {
  const compare: Record<SortValue, (a: Product, b: Product) => number> = {
    popular: (a, b) => (q ? titleRank(q, b.name) - titleRank(q, a.name) : 0) || b.views - a.views,
    newest: (a, b) => b.listedOn.localeCompare(a.listedOn),
    "price-asc": (a, b) => a.priceMin - b.priceMin,
    "price-desc": (a, b) => b.priceMin - a.priceMin,
    "moq-asc": (a, b) => a.moq - b.moq,
    "lead-asc": (a, b) => a.leadTimeDays[0] - b.leadTimeDays[0] || a.leadTimeDays[1] - b.leadTimeDays[1],
  };
  return [...products].sort(compare[sort]);
}
