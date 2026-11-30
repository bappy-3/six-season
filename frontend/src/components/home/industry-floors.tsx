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
      <ul className="grid gap-y-12 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-20">
        {categories.map((category) => {
          const supplierCount = suppliers.filter((s) => s.categories.includes(category.slug)).length;
          const shown = products
            .filter((p) => p.category === category.slug)
            .sort((a, b) => b.views - a.views)
            .slice(0, 3);
          return (
            <li key={category.slug} className="flex min-w-0 flex-col">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-xl font-semibold">
                  <Link href={`/products?category=${category.slug}`} className="transition-colors hover:text-green-700">
                    {category.name}
                  </Link>
                </h3>
                <Link
                  href={`/suppliers?category=${category.slug}`}
                  className="py-1 text-sm font-semibold text-green-800 underline-offset-4 hover:underline"
                >
                  {supplierCount} {supplierCount === 1 ? "supplier" : "suppliers"}
                  <span className="sr-only"> in {category.name}</span>
                </Link>
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-5">
                {category.subcategories.map((sub) => (
                  <li key={sub}>
                    <Link
                      href={`/products?category=${category.slug}&sub=${encodeURIComponent(sub)}`}
                      className="block py-1 text-sm text-grey-500 underline-offset-4 transition-colors hover:text-green-700 hover:underline"
                    >
                      {sub}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-auto grid grid-cols-3 gap-3 pt-5 sm:gap-5">
                {shown.map((product) => (
                  <li key={product.id} className="min-w-0">
                    <Link href={`/products/${product.slug}`} className="group block">
                      <span className="relative block aspect-square overflow-hidden rounded-md bg-grey-100">
                        <Image
                          src={product.images[0] ?? ""}
                          alt=""
                          fill
                          sizes="(min-width: 64rem) 14rem, 30vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="mt-3 line-clamp-2 min-h-[2.75em] text-sm leading-snug font-medium xl:min-h-0 transition-colors group-hover:text-green-700 sm:text-base">
                        {product.name}
                      </span>
                      <span className="tabular mt-1 block text-sm font-semibold">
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
