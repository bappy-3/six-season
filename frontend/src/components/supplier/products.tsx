"use client";

import { Plus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/workspace/data-table";
import { PageHeader, productStatuses, Segmented, StatusBadge } from "@/components/workspace/ui";
import type { Product, ProductStatus } from "@/data/types";
import { demoActions, useAllProducts } from "@/lib/demo-store";
import { formatPriceRange, formatQuantity } from "@/lib/format";
import { matchesQuery } from "@/lib/search";
import { ProductEditor } from "./product-editor";
import { useMySupplier } from "./use-my-supplier";

type Filter = ProductStatus | "all";

export function SupplierProducts() {
  const supplier = useMySupplier();
  const all = useAllProducts().filter((p) => p.supplierId === supplier.id);
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Product>();

  // "?new=1" opens the editor, so other pages can link straight to it.
  const creating = adding || params.get("new") === "1";
  const shown = all
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => !query || matchesQuery(query, p.name, p.subcategory));

  function closeEditor() {
    setEditing(undefined);
    setAdding(false);
    if (params.get("new")) router.replace("/supplier/products", { scroll: false });
  }

  function setStatus(product: Product, status: ProductStatus, message: string) {
    demoActions.updateProduct(product.id, { status });
    toast({ title: message, description: product.name });
  }

  return (
    <>
      <PageHeader title="Products" description="Add listings, edit details and control what buyers can see.">
        <Button onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden="true" />
          Add product
        </Button>
      </PageHeader>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Segmented<Filter>
          label="Filter by status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: all.length },
            ...(Object.keys(productStatuses) as ProductStatus[]).map((s) => ({
              value: s,
              label: productStatuses[s].label,
              count: all.filter((p) => p.status === s).length,
            })),
          ]}
        />
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey-500" aria-hidden="true" />
          <Input type="search" aria-label="Search your products" placeholder="Search your products" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-grey-200 bg-white">
        <DataTable
          caption="Your product listings"
          rows={shown}
          rowKey={(p) => p.id}
          empty="No listings match. Change the filter or add a product."
          columns={[
            {
              header: "Product",
              primary: true,
              cell: (p) => (
                <span className="flex items-center gap-3">
                  <Image src={p.images[0] ?? ""} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-xs object-cover" />
                  <span className="min-w-0">
                    <Link href={`/products/${p.slug}`} className="font-semibold hover:text-green-700 hover:underline">
                      {p.name}
                    </Link>
                    <span className="block text-sm text-grey-500">{p.subcategory}</span>
                  </span>
                </span>
              ),
            },
            { header: "Price", cell: (p) => <span className="tabular whitespace-nowrap">{formatPriceRange(p)}</span> },
            { header: "Minimum order", cell: (p) => <span className="tabular whitespace-nowrap">{formatQuantity(p.moq, p.unit)}</span> },
            { header: "Status", cell: (p) => <StatusBadge status={productStatuses[p.status]} /> },
            {
              header: "Actions",
              align: "right",
              cell: (p) => (
                <span className="inline-flex flex-wrap justify-end gap-1.5">
                  <Button variant="outline" size="sm" onClick={() => setEditing(p.id)}>
                    Edit<span className="sr-only"> {p.name}</span>
                  </Button>
                  {p.status === "published" ? (
                    <Button variant="ghost" size="sm" onClick={() => setStatus(p, "draft", "Listing unpublished")}>
                      Unpublish<span className="sr-only"> {p.name}</span>
                    </Button>
                  ) : p.status === "pending" ? (
                    <Button variant="ghost" size="sm" onClick={() => setStatus(p, "draft", "Submission withdrawn")}>
                      Withdraw<span className="sr-only"> {p.name}</span>
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => setStatus(p, "pending", "Submitted for review")}>
                      Submit<span className="sr-only"> {p.name}</span>
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setRemoving(p)} className="text-danger-700">
                    Delete<span className="sr-only"> {p.name}</span>
                  </Button>
                </span>
              ),
            },
          ]}
        />
      </div>

      <ProductEditor
        supplier={supplier}
        product={all.find((p) => p.id === editing)}
        open={creating || Boolean(editing)}
        onClose={closeEditor}
      />

      <Dialog
        open={Boolean(removing)}
        onClose={() => setRemoving(undefined)}
        title="Delete this listing?"
        footer={
          <>
            <Button variant="outline" onClick={() => setRemoving(undefined)}>
              Keep listing
            </Button>
            <Button
              onClick={() => {
                if (!removing) return;
                demoActions.removeProduct(removing.id);
                toast({ title: "Listing deleted", description: removing.name });
                setRemoving(undefined);
              }}
            >
              Delete listing
            </Button>
          </>
        }
      >
        <p className="text-grey-700">
          {removing?.name} will be removed from your products and the marketplace. “Reset demo data” brings sample
          listings back.
        </p>
      </Dialog>
    </>
  );
}
