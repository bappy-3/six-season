"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { verificationLabels } from "@/components/market/status-badge";
import { SupplierCard } from "@/components/market/supplier-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChip } from "@/components/ui/filter-chip";
import { Input, Select } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { getCategory } from "@/data/categories";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";
import {
  capabilityOptions,
  filterSuppliers,
  parseSupplierFilters,
  sortSuppliers,
  supplierFiltersToQuery,
  supplierSortOptions,
  type SupplierFilters,
  type SupplierSort,
} from "@/lib/supplier-filters";
import { useUrlFilters } from "@/lib/use-url-filters";
import { SupplierFiltersPanel } from "./supplier-filters-panel";

const PAGE_SIZE = 8;

const cleared: Partial<SupplierFilters> = { q: "", category: "", locations: [], capabilities: [], statuses: [] };

export function SupplierDirectory() {
  const { filters, update } = useUrlFilters(parseSupplierFilters, supplierFiltersToQuery);
  const suppliers = usePublicSuppliers();
  const products = usePublicProducts();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => sortSuppliers(filterSuppliers(suppliers, products, filters), products, filters.sort, filters.q),
    [suppliers, products, filters],
  );
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const visible = results.slice(start, start + PAGE_SIZE);
  const category = getCategory(filters.category);

  const chips: { label: string; patch: Partial<SupplierFilters> }[] = [
    ...(filters.q ? [{ label: `Search: ${filters.q}`, patch: { q: "" } }] : []),
    ...(category ? [{ label: category.name, patch: { category: "" as const } }] : []),
    ...filters.locations.map((l) => ({ label: l, patch: { locations: filters.locations.filter((x) => x !== l) } })),
    ...filters.capabilities.map((c) => ({
      label: capabilityOptions.find((o) => o.value === c)?.label ?? c,
      patch: { capabilities: filters.capabilities.filter((x) => x !== c) },
    })),
    ...filters.statuses.map((s) => ({
      label: verificationLabels[s],
      patch: { statuses: filters.statuses.filter((x) => x !== s) },
    })),
  ];
  const filterCount = chips.length - (filters.q ? 1 : 0);

  const panel = (
    <SupplierFiltersPanel suppliers={suppliers} products={products} filters={filters} onChange={update} />
  );

  return (
    <div className="container-page py-6 pb-16 lg:py-8 lg:pb-20">
      <div ref={top} className="scroll-mt-4">
        <PageHeader
          crumbs={[{ label: "Home", href: "/" }, { label: "Suppliers" }]}
          title="Suppliers"
          description="Fictional sample manufacturers and trading companies across Bangladesh."
        >
          <ButtonLink href="/supplier/register" variant="outline">
            Register your company
          </ButtonLink>
        </PageHeader>
      </div>

      <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside aria-label="Filters" className="max-lg:hidden">
          <div className="mb-3 flex h-control-md items-center justify-between">
            <h2 className="type-subheading">Filters</h2>
            {chips.length ? (
              <button type="button" onClick={() => update(cleared)} className="py-1 text-sm font-semibold text-green-800 underline decoration-green-200 decoration-2 underline-offset-6 transition-colors hover:decoration-accent-500">
                Clear all
              </button>
            ) : null}
          </div>
          {panel}
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">Results</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 basis-full sm:basis-auto sm:flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey-500" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search suppliers"
                placeholder="Company, product, capability or city"
                value={filters.q}
                onChange={(e) => update({ q: e.target.value })}
                className="pl-9"
              />
            </div>
            <Button variant="outline" onClick={() => setDrawerOpen(true)} className="max-sm:w-full lg:hidden" aria-haspopup="dialog">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters
              {filterCount > 0 ? (
                <span className="tabular grid size-5 place-items-center rounded-full bg-accent-500 text-xs text-white">
                  {filterCount}
                </span>
              ) : null}
            </Button>
            <Select
              aria-label="Sort suppliers"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as SupplierSort })}
              className="min-w-0 max-sm:basis-full sm:w-52"
            >
              {supplierSortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <p role="status" className="tabular mr-1 text-grey-500">
              {results.length === 0
                ? "No suppliers found"
                : `Showing ${start + 1}–${start + visible.length} of ${results.length} ${results.length === 1 ? "supplier" : "suppliers"}`}
            </p>
            {chips.map((chip) => (
              <FilterChip key={chip.label} label={chip.label} onRemove={() => update(chip.patch)} />
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No suppliers match these filters"
                description="Remove a filter, or post a request for quotation so suppliers can come to you."
              >
                <Button variant="outline" onClick={() => update(cleared)}>
                  Clear all filters
                </Button>
                <ButtonLink href="/rfq" variant="accent">Post an RFQ</ButtonLink>
              </EmptyState>
            </div>
          ) : (
            <ul aria-label="Suppliers" className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-1">
              {visible.map((supplier, i) => (
                <li key={supplier.id}>
                  <SupplierCard
                    supplier={supplier}
                    products={products.filter((p) => p.supplierId === supplier.id)}
                    layout="row"
                    eager={i < 2}
                  />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <Pagination
              page={page}
              pageCount={pageCount}
              onChange={(next) => {
                update({ page: next }, { push: true });
                top.current?.scrollIntoView({ block: "start" });
              }}
            />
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
              Show {results.length} {results.length === 1 ? "supplier" : "suppliers"}
            </Button>
          </>
        }
      >
        {panel}
      </Dialog>
    </div>
  );
}
