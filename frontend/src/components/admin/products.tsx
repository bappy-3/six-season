"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/workspace/data-table";
import { PageHeader, productStatuses, Segmented, StatusBadge } from "@/components/workspace/ui";
import { categoryName } from "@/data/categories";
import type { Product, ProductStatus } from "@/data/types";
import { demoActions, useAllProducts, useAllSuppliers } from "@/lib/demo-store";
import { formatDate } from "@/lib/format";
import { matchesQuery } from "@/lib/search";

type Filter = ProductStatus | "all";
const PAGE = 10;

export function AdminProducts() {
  const products = useAllProducts();
  const suppliers = useAllSuppliers();
  const toast = useToast();
  const requested = useSearchParams().get("status");
  const [filter, setFilter] = useState<Filter>(requested === "published" || requested === "all" ? requested : "pending");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const shown = products
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => !query || matchesQuery(query, p.name, suppliers.find((s) => s.id === p.supplierId)?.name ?? ""))
    .sort((a, b) => b.listedOn.localeCompare(a.listedOn));

  function setStatus(product: Product, status: ProductStatus, title: string) {
    demoActions.updateProduct(product.id, { status });
    toast({
      title,
      description: product.name,
      action: status === "published" ? { label: "View listing", href: `/products/${product.slug}` } : undefined,
    });
  }

  return (
    <>
      <PageHeader title="Product moderation" description="Publish, reject or withdraw listings. Published listings appear in the marketplace." />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Segmented<Filter>
          label="Filter by status"
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setLimit(PAGE);
          }}
          options={[
            ...(["pending", "published", "rejected", "draft"] as ProductStatus[]).map((s) => ({
              value: s,
              label: productStatuses[s].label,
              count: products.filter((p) => p.status === s).length,
            })),
            { value: "all" as const, label: "All", count: products.length },
          ]}
        />
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey-500" aria-hidden="true" />
          <Input type="search" aria-label="Search listings" placeholder="Product or supplier" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-grey-200 bg-white">
        <DataTable
          caption="Listings"
          rows={shown.slice(0, limit)}
          rowKey={(p) => p.id}
          empty={filter === "pending" ? "Nothing is waiting for review." : "No listings match."}
          columns={[
            {
              header: "Listing",
              primary: true,
              cell: (p) => (
                <span className="flex items-center gap-3">
                  <Image src={p.images[0] ?? ""} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-xs object-cover" />
                  <span className="min-w-0">
                    <Link href={`/products/${p.slug}`} className="font-semibold hover:text-green-700 hover:underline">
                      {p.name}
                    </Link>
                    <span className="block text-sm text-grey-500">{suppliers.find((s) => s.id === p.supplierId)?.name}</span>
                  </span>
                </span>
              ),
            },
            { header: "Category", cell: (p) => categoryName(p.category) },
            { header: "Listed", cell: (p) => <span className="tabular whitespace-nowrap">{formatDate(p.listedOn)}</span> },
            { header: "Status", cell: (p) => <StatusBadge status={productStatuses[p.status]} /> },
            {
              header: "Actions",
              align: "right",
              cell: (p) => (
                <span className="inline-flex flex-wrap justify-end gap-1.5">
                  {p.status === "published" ? (
                    <Button variant="outline" size="sm" onClick={() => setStatus(p, "pending", "Moved back to review")}>
                      Unpublish<span className="sr-only"> {p.name}</span>
                    </Button>
                  ) : (
                    <Button variant="secondary" size="sm" onClick={() => setStatus(p, "published", "Listing published")}>
                      Publish<span className="sr-only"> {p.name}</span>
                    </Button>
                  )}
                  {p.status === "pending" ? (
                    <Button variant="danger" size="sm" onClick={() => setStatus(p, "rejected", "Listing rejected")}>
                      Reject<span className="sr-only"> {p.name}</span>
                    </Button>
                  ) : null}
                </span>
              ),
            },
          ]}
        />
      </div>
      {shown.length > limit ? (
        <div className="mt-4 flex flex-col items-center gap-2">
          <p className="tabular text-sm text-grey-500">
            Showing {limit} of {shown.length}
          </p>
          <Button variant="outline" onClick={() => setLimit((n) => n + PAGE)}>
            Load more listings
          </Button>
        </div>
      ) : null}
    </>
  );
}
