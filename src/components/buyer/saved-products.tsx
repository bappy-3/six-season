"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProductCard } from "@/components/market/product-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { DataTable } from "@/components/workspace/data-table";
import { PageHeader, Segmented } from "@/components/workspace/ui";
import { useAllSuppliers, useDemoState, useHydrated, demoActions, usePublicProducts } from "@/lib/demo-store";
import { formatLeadTime, formatPriceRange, formatQuantity } from "@/lib/format";

type View = "cards" | "compare";

export function SavedProducts() {
  const { savedIds } = useDemoState();
  const products = usePublicProducts();
  const suppliers = useAllSuppliers();
  const hydrated = useHydrated();
  const [view, setView] = useState<View>("cards");
  const saved = savedIds.flatMap((id) => products.find((p) => p.id === id) ?? []);
  const supplierOf = (id: string) => suppliers.find((s) => s.id === id);

  return (
    <>
      <PageHeader title="Saved products" description="Your shortlist. Switch to the comparison to line up the trade terms.">
        <ButtonLink href="/products" variant="outline">
          Find more products
        </ButtonLink>
      </PageHeader>

      {!hydrated ? (
        <p role="status" className="py-10 text-center text-grey-500">
          Loading your shortlist
        </p>
      ) : saved.length === 0 ? (
        <EmptyState icon={Heart} title="Nothing saved yet" description="Use the heart on any product to add it to your shortlist.">
          <ButtonLink href="/products">Browse products</ButtonLink>
        </EmptyState>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <Segmented<View>
              label="View"
              value={view}
              onChange={setView}
              options={[
                { value: "cards", label: "Cards" },
                { value: "compare", label: "Compare terms" },
              ]}
            />
            <p role="status" className="tabular text-grey-600">
              {saved.length} saved
            </p>
          </div>
          <h2 className="sr-only">Shortlist</h2>
          {view === "cards" ? (
            <ul aria-label="Saved products" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {saved.map((p, i) => (
                <li key={p.id}>
                  <ProductCard product={p} supplier={supplierOf(p.supplierId)} eager={i < 4} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="overflow-hidden rounded-md border border-grey-200 bg-white">
              <DataTable
                caption="Comparison of saved products"
                rows={saved}
                rowKey={(p) => p.id}
                columns={[
                  {
                    header: "Product",
                    primary: true,
                    cell: (p) => (
                      <>
                        <Link href={`/products/${p.slug}`} className="font-semibold hover:text-green-700 hover:underline">
                          {p.name}
                        </Link>
                        <span className="block text-sm text-grey-500">
                          {supplierOf(p.supplierId)?.name}, {supplierOf(p.supplierId)?.location}
                        </span>
                      </>
                    ),
                  },
                  {
                    header: "Indicative price",
                    cell: (p) => (
                      <span className="tabular">
                        <span className="font-semibold">{formatPriceRange(p)}</span>
                        <span className="text-sm text-grey-500"> per {p.unit}</span>
                      </span>
                    ),
                  },
                  { header: "Minimum order", cell: (p) => <span className="tabular">{formatQuantity(p.moq, p.unit)}</span> },
                  { header: "Lead time", cell: (p) => <span className="tabular whitespace-nowrap">{formatLeadTime(p.leadTimeDays)}</span> },
                  {
                    header: "Actions",
                    align: "right",
                    cell: (p) => (
                      <span className="inline-flex gap-1.5">
                        <ButtonLink href={`/rfq?product=${p.slug}`} size="sm">
                          Quote
                        </ButtonLink>
                        <Button variant="ghost" size="sm" onClick={() => demoActions.toggleSaved(p.id)}>
                          Remove<span className="sr-only"> {p.name}</span>
                        </Button>
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}
