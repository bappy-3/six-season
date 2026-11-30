"use client";

import Image from "next/image";
import Link from "next/link";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";
import { formatPriceRange, formatQuantity } from "@/lib/format";
import { useCategories } from "@/lib/use-categories";
import { Section } from "./section";

/** One block per industry: its product groups, three listings and its suppliers. */
export function IndustryFloors() {
  const products = usePublicProducts();
  const suppliers = usePublicSuppliers();
  const categories = useCategories();

  return (
    <Section
      id="industries-title"
      title="Source by industry"
      description="Go straight to a product group, compare a few listings, or see who makes them."
      tone="mist"
    >
      <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        {categories.map((category) => {
          const supplierCount = suppliers.filter((s) => s.categories.includes(category.slug)).length;
          const shown = products
            .filter((p) => p.category === category.slug)
            .sort((a, b) => b.views - a.views)
            .slice(0, 3);
          return (
            <li key={category.slug} className="flex min-w-0 flex-col rounded-md border border-grey-200 bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-lg font-bold">
                  <Link href={`/products?category=${category.slug}`} className="hover:text-red-700">
                    {category.name}
                  </Link>
                </h3>
                <Link
                  href={`/suppliers?category=${category.slug}`}
                  className="py-1 text-sm font-semibold text-green-700 hover:text-green-900 hover:underline"
                >
                  {supplierCount} {supplierCount === 1 ? "supplier" : "suppliers"}
                  <span className="sr-only"> in {category.name}</span>
                </Link>
              </div>
              <ul className="mt-1 flex flex-wrap gap-x-4">
                {category.subcategories.map((sub) => (
                  <li key={sub}>
                    <Link
                      href={`/products?category=${category.slug}&sub=${encodeURIComponent(sub)}`}
                      className="block py-1 text-sm text-grey-600 hover:text-green-700 hover:underline"
                    >
                      {sub}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-auto grid grid-cols-3 gap-3 pt-3">
                {shown.map((product) => (
                  <li key={product.id} className="min-w-0">
                    <Link href={`/products/${product.slug}`} className="group block">
                      <span className="relative block aspect-4/3 overflow-hidden rounded-sm bg-grey-100">
                        <Image
                          src={product.images[0] ?? ""}
                          alt=""
                          fill
                          sizes="(min-width: 64rem) 12rem, 30vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="mt-2 line-clamp-2 min-h-[2.75em] text-sm leading-snug font-semibold group-hover:text-red-700">
                        {product.name}
                      </span>
                      <span className="tabular mt-1 block text-sm font-bold text-red-700">
                        {formatPriceRange(product)}
                      </span>
                      <span className="tabular block text-xs text-grey-500">
                        Min. {formatQuantity(product.moq, product.unit)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
