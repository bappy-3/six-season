"use client";

import { Plus, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { PageHeader } from "@/components/workspace/ui";
import type { Category } from "@/data/types";
import { demoActions, useAllProducts, useAllSuppliers, useDemoState } from "@/lib/demo-store";
import { useCategories } from "@/lib/use-categories";

export function AdminCategories() {
  const { addedSubcategories } = useDemoState();
  const products = useAllProducts();
  const suppliers = useAllSuppliers();
  const categories = useCategories();

  return (
    <>
      <PageHeader title="Categories" description="Product groups used across the marketplace. Add groups to organise new listings." />
      <ul className="grid gap-4 md:grid-cols-2">
        {categories.map((category) => (
          <li key={category.slug}>
            <CategoryCard
              category={category}
              added={addedSubcategories[category.slug] ?? []}
              listings={products.filter((p) => p.category === category.slug)}
              supplierCount={suppliers.filter((s) => s.categories.includes(category.slug)).length}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

function CategoryCard({
  category,
  added,
  listings,
  supplierCount,
}: {
  category: Category;
  added: string[];
  listings: { subcategory: string }[];
  supplierCount: number;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const toast = useToast();
  const inputId = `add-${category.slug}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim().replace(/\s+/g, " ");
    if (value.length < 3) return setError("Enter at least 3 characters.");
    if (category.subcategories.some((s) => s.toLowerCase() === value.toLowerCase()))
      return setError("That product group already exists.");
    demoActions.addSubcategory(category.slug, value);
    toast({ title: "Product group added", description: `${value} in ${category.name}` });
    setName("");
    setError(undefined);
  }

  return (
    <section aria-label={category.name} className="flex h-full flex-col rounded-md border border-grey-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <Image src={category.image} alt="" width={64} height={48} className="h-12 w-16 rounded-xs object-cover" />
        <div className="min-w-0">
          <h2 className="text-md font-bold">{category.name}</h2>
          <p className="tabular text-sm text-grey-500">
            <Link href={`/products?category=${category.slug}`} className="hover:text-green-700 hover:underline">
              {listings.length} listings
            </Link>
            <span>, {supplierCount} suppliers</span>
          </p>
        </div>
      </div>
      <ul className="mt-3 flex-1">
        {category.subcategories.map((sub) => {
          const count = listings.filter((p) => p.subcategory === sub).length;
          const removable = added.includes(sub) && count === 0;
          return (
            <li key={sub} className="flex min-h-10 items-center justify-between gap-3 border-b border-grey-100">
              <span className="min-w-0 truncate">{sub}</span>
              <span className="flex items-center gap-1">
                <span className="tabular text-sm text-grey-500">{count}</span>
                {removable ? (
                  <button
                    type="button"
                    onClick={() => {
                      demoActions.removeSubcategory(category.slug, sub);
                      toast({ title: "Product group removed", description: sub, tone: "info" });
                    }}
                    aria-label={`Remove ${sub}`}
                    className="grid size-9 place-items-center rounded-sm text-grey-500 hover:bg-danger-50 hover:text-danger-700"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>
      <form onSubmit={submit} noValidate className="mt-3">
        <label htmlFor={inputId} className="text-sm font-semibold text-grey-700">
          New product group
        </label>
        <div className="mt-1 flex gap-2">
          <Input
            id={inputId}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
          />
          <Button type="submit" variant="outline">
            <Plus className="size-4" aria-hidden="true" />
            Add<span className="sr-only"> to {category.name}</span>
          </Button>
        </div>
        {error ? (
          <p id={`${inputId}-error`} className="mt-1 text-sm font-medium text-danger-700">
            {error}
          </p>
        ) : null}
      </form>
    </section>
  );
}
