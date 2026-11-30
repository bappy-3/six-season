"use client";

import { LayoutGrid, List, PackageSearch, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/market/product-card";
import { verificationLabels } from "@/components/market/status-badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChip } from "@/components/ui/filter-chip";
import { Input, Select } from "@/components/ui/form";
import { Pagination } from "@/components/ui/pagination";
import { getCategory } from "@/data/categories";
import { cn } from "@/lib/cn";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";
import { formatNumber } from "@/lib/format";
import {
  filterProducts,
  parseProductFilters,
  productFiltersToQuery,
  sortOptions,
  sortProducts,
  type ProductFilters,
  type SortValue,
} from "@/lib/product-filters";
import { useUrlFilters } from "@/lib/use-url-filters";
import { ProductFiltersPanel } from "./product-filters-panel";

const PAGE_SIZE = 12;

const cleared: Partial<ProductFilters> = {
  q: "",
  category: "",
  sub: "",
  locations: [],
  maxMoq: 0,
  statuses: [],
};

export function ProductListing() {
  const { filters, update } = useUrlFilters(parseProductFilters, productFiltersToQuery);
  const products = usePublicProducts();
  const supplierList = usePublicSuppliers();
  const suppliers = useMemo(() => new Map(supplierList.map((s) => [s.id, s])), [supplierList]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => sortProducts(filterProducts(products, suppliers, filters), filters.sort, filters.q),
    [products, suppliers, filters],
  );
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const visible = results.slice(start, start + PAGE_SIZE);
  const category = getCategory(filters.category);
  const title = filters.sub || category?.name || "Products";

  const chips: { label: string; patch: Partial<ProductFilters> }[] = [
    ...(filters.q ? [{ label: `Search: ${filters.q}`, patch: { q: "" } }] : []),
    ...(category ? [{ label: category.name, patch: { category: "" as const, sub: "" } }] : []),
    ...(filters.sub ? [{ label: filters.sub, patch: { sub: "" } }] : []),
    ...filters.locations.map((l) => ({ label: l, patch: { locations: filters.locations.filter((x) => x !== l) } })),
    ...(filters.maxMoq ? [{ label: `MOQ up to ${formatNumber(filters.maxMoq)}`, patch: { maxMoq: 0 } }] : []),
    ...filters.statuses.map((s) => ({
      label: verificationLabels[s],
      patch: { statuses: filters.statuses.filter((x) => x !== s) },
    })),
  ];
  const filterCount = chips.length - (filters.q ? 1 : 0);

  const panel = <ProductFiltersPanel products={products} suppliers={suppliers} filters={filters} onChange={update} />;

  function changePage(next: number) {
    update({ page: next }, { push: true });
    top.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="container-page py-5 lg:py-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          ...(category ? [{ label: "Products", href: "/products" }] : []),
          ...(category && filters.sub
            ? [{ label: category.name, href: `/products?category=${category.slug}` }]
            : []),
          { label: title },
        ]}
      />
      <div ref={top} className="mt-2 flex scroll-mt-4 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          <p className="mt-1 max-w-2xl text-grey-600">
            {category?.summary ?? "Sample listings from Bangladeshi suppliers. Prices are indicative FOB figures."}
          </p>
        </div>
        <ButtonLink href="/rfq" variant="outline">
          Can’t find it? Post an RFQ
        </ButtonLink>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className="max-lg:hidden">
          <div className="mb-3 flex items-center justify-between border-b-2 border-ink pb-2">
            <h2 className="text-md font-bold">Filters</h2>
            {chips.length ? (
              <button type="button" onClick={() => update(cleared)} className="text-sm font-semibold text-green-700 hover:underline">
                Clear all
              </button>
            ) : null}
          </div>
          {panel}
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">Results</h2>
          <div className="flex flex-wrap items-center gap-2 rounded-md border border-grey-200 bg-grey-50 p-2">
            <div className="relative min-w-0 basis-full sm:basis-auto sm:flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey-500" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search within results"
                placeholder="Search within results"
                value={filters.q}
                onChange={(e) => update({ q: e.target.value })}
                className="pl-9"
              />
            </div>
            <Button variant="outline" onClick={() => setDrawerOpen(true)} className="h-11 max-sm:flex-1 sm:h-10 lg:hidden" aria-haspopup="dialog">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters
              {filterCount > 0 ? (
                <span className="tabular grid size-5 place-items-center rounded-full bg-accent-500 text-xs text-white">
                  {filterCount}
                </span>
              ) : null}
            </Button>
            <Select
              aria-label="Sort products"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as SortValue })}
              className="min-w-0 max-sm:order-last max-sm:basis-full sm:w-52"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
            <div role="group" aria-label="Layout" className="flex rounded-sm border border-grey-300 bg-white p-0.5">
              {(
                [
                  ["grid", LayoutGrid, "Grid view"],
                  ["list", List, "List view"],
                ] as const
              ).map(([view, Icon, label]) => (
                <button
                  key={view}
                  type="button"
                  aria-pressed={filters.view === view}
                  aria-label={label}
                  title={label}
                  onClick={() => update({ view, page })}
                  className={cn(
                    "grid size-9.5 place-items-center rounded-xs sm:size-8.5",
                    filters.view === view ? "bg-ink text-white" : "text-grey-600 hover:bg-grey-100",
                  )}
                >
                  <Icon className="size-4.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p role="status" className="tabular mr-1 text-grey-600">
              {results.length === 0
                ? "No products found"
                : `Showing ${start + 1}–${start + visible.length} of ${results.length} ${results.length === 1 ? "product" : "products"}`}
            </p>
            {chips.map((chip) => (
              <FilterChip key={chip.label} label={chip.label} onRemove={() => update(chip.patch)} />
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={PackageSearch}
                title="No products match these filters"
                description="Remove a filter, raise the minimum order limit, or tell suppliers what you need with a request for quotation."
              >
                <Button variant="outline" onClick={() => update(cleared)}>
                  Clear all filters
                </Button>
                <ButtonLink href={filters.q ? `/rfq?name=${encodeURIComponent(filters.q)}` : "/rfq"} variant="accent">Post an RFQ</ButtonLink>
              </EmptyState>
            </div>
          ) : (
            <ul
              aria-label="Products"
              className={cn(
                "mt-4",
                filters.view === "grid"
                  ? "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
                  : "flex flex-col gap-3",
              )}
            >
              {visible.map((product, i) => (
                <li key={product.id}>
                  <ProductCard
                    product={product}
                    supplier={suppliers.get(product.supplierId)}
                    layout={filters.view}
                    eager={i < 4}
                  />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <Pagination page={page} pageCount={pageCount} onChange={changePage} />
          </div>
        </div>
      </div>

      <Dialog
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        placement="right"
        title="Filters"
        footer={
          <>
            <Button variant="outline" onClick={() => update(cleared)} disabled={!chips.length}>
              Clear all
            </Button>
            <Button onClick={() => setDrawerOpen(false)} className="flex-1">
              Show {results.length} {results.length === 1 ? "product" : "products"}
            </Button>
          </>
        }
      >
        {panel}
      </Dialog>
    </div>
  );
}
