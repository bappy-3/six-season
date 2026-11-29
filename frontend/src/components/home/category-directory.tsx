"use client";

import Link from "next/link";
import { usePublicSuppliers } from "@/lib/demo-store";
import { useCategories } from "@/lib/use-categories";
import { Section } from "./section";

export function CategoryDirectory() {
  const suppliers = usePublicSuppliers();
  const categories = useCategories();

  return (
    <Section id="industries-title" title="Browse by industry" description="Go straight to a product group, or to the suppliers who work in it.">
      <ul className="grid border-t border-l border-grey-200 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const supplierCount = suppliers.filter((s) => s.categories.includes(category.slug)).length;
          return (
            <li key={category.slug} className="flex flex-col border-r border-b border-grey-200 p-4 sm:p-5">
              <h3 className="text-md font-bold">
                <Link href={`/products?category=${category.slug}`} className="hover:text-red-700">
                  {category.name}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-grey-600">{category.summary}</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-4">
                {category.subcategories.map((sub) => (
                  <li key={sub}>
                    <Link
                      href={`/products?category=${category.slug}&sub=${encodeURIComponent(sub)}`}
                      className="block py-1.5 text-sm font-medium text-grey-700 hover:text-green-700 hover:underline sm:py-1"
                    >
                      {sub}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/suppliers?category=${category.slug}`}
                className="mt-auto inline-block self-start pt-3 pb-0.5 text-sm font-semibold text-green-700 hover:text-green-900 hover:underline"
              >
                {supplierCount} {supplierCount === 1 ? "supplier" : "suppliers"} in this industry
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
