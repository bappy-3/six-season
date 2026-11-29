import { categoryName, getCategory } from "@/data/categories";
import {
  supplierLocations,
  type CategorySlug,
  type Product,
  type Supplier,
  type SupplierLocation,
  type VerificationStatus,
} from "@/data/types";
import { filterableStatuses } from "./product-filters";
import { matchesQuery, titleRank } from "./search";

export const capabilityOptions = [
  { value: "manufacturing", label: "Manufacturing" },
  { value: "trading", label: "Trading and sourcing" },
] as const;
export type Capability = (typeof capabilityOptions)[number]["value"];

export const supplierSortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "products", label: "Most products" },
  { value: "oldest", label: "Longest established" },
  { value: "name", label: "Name: A to Z" },
] as const;
export type SupplierSort = (typeof supplierSortOptions)[number]["value"];

export interface SupplierFilters {
  q: string;
  category: CategorySlug | "";
  locations: SupplierLocation[];
  capabilities: Capability[];
  statuses: VerificationStatus[];
  sort: SupplierSort;
  page: number;
}

export function hasCapability(supplier: Supplier, capability: Capability): boolean {
  if (supplier.type === "Manufacturer & trading") return true;
  return capability === "manufacturing" ? supplier.type === "Manufacturer" : supplier.type === "Trading company";
}

function parseList<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  return (raw ?? "").split(",").filter((v): v is T => (allowed as readonly string[]).includes(v));
}

export function parseSupplierFilters(params: URLSearchParams): SupplierFilters {
  const page = Number(params.get("page"));
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    category: getCategory(params.get("category") ?? "")?.slug ?? "",
    locations: parseList(params.get("location"), supplierLocations),
    capabilities: parseList(params.get("capability"), capabilityOptions.map((c) => c.value)),
    statuses: parseList(params.get("status"), filterableStatuses),
    sort: supplierSortOptions.find((o) => o.value === params.get("sort"))?.value ?? "recommended",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function supplierFiltersToQuery(f: SupplierFilters): string {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.category) params.set("category", f.category);
  if (f.locations.length) params.set("location", f.locations.join(","));
  if (f.capabilities.length) params.set("capability", f.capabilities.join(","));
  if (f.statuses.length) params.set("status", f.statuses.join(","));
  if (f.sort !== "recommended") params.set("sort", f.sort);
  if (f.page > 1) params.set("page", String(f.page));
  const text = params.toString();
  return text ? `?${text}` : "";
}

type Facet = "category" | "locations" | "capabilities" | "statuses";

export function filterSuppliers(
  suppliers: Supplier[],
  products: Product[],
  f: SupplierFilters,
  ignore?: Facet,
): Supplier[] {
  return suppliers.filter((s) => {
    if (f.q) {
      const listed = products.filter((p) => p.supplierId === s.id).map((p) => p.name);
      const matched = matchesQuery(
        f.q,
        s.name,
        s.location,
        s.type,
        ...s.categories.map(categoryName),
        ...s.mainProducts,
        ...s.capabilities,
        ...listed,
      );
      if (!matched) return false;
    }
    if (ignore !== "category" && f.category && !s.categories.includes(f.category)) return false;
    if (ignore !== "locations" && f.locations.length && !f.locations.includes(s.location)) return false;
    if (ignore !== "capabilities" && f.capabilities.length && !f.capabilities.some((c) => hasCapability(s, c)))
      return false;
    if (ignore !== "statuses" && f.statuses.length && !f.statuses.includes(s.status)) return false;
    return true;
  });
}

const statusRank: Record<VerificationStatus, number> = {
  "demo-verified": 0,
  "under-review": 1,
  unverified: 2,
  suspended: 3,
};

export function sortSuppliers(suppliers: Supplier[], products: Product[], sort: SupplierSort, q = ""): Supplier[] {
  const count = (id: string) => products.filter((p) => p.supplierId === id).length;
  const compare: Record<SupplierSort, (a: Supplier, b: Supplier) => number> = {
    recommended: (a, b) =>
      (q ? titleRank(q, b.name) - titleRank(q, a.name) : 0) ||
      statusRank[a.status] - statusRank[b.status] ||
      count(b.id) - count(a.id),
    products: (a, b) => count(b.id) - count(a.id),
    oldest: (a, b) => a.established - b.established,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return [...suppliers].sort(compare[sort]);
}
