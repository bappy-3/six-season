"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { usePublicProducts } from "@/lib/demo-store";
import { formatPriceRange } from "@/lib/format";
import { useCategories } from "@/lib/use-categories";

/** Pointer must rest on a row this long before its panel opens, so passing over does nothing. */
const HOVER_DELAY = 120;

/**
 * Category list beside the hero. On desktop each row opens a panel of product groups,
 * by resting the pointer on it or with its arrow button. On small screens it is a
 * plain grid of photo links.
 */
export function CategoryRail({ className }: { className?: string }) {
  const categories = useCategories();
  const products = usePublicProducts();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!openSlug) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Return focus to the row's button when it was inside the panel.
      if (root.current?.contains(document.activeElement)) {
        root.current.querySelector<HTMLButtonElement>(`[data-toggle="${openSlug}"]`)?.focus();
      }
      setOpenSlug(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSlug]);

  function hover(slug: string | null) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpenSlug(slug), HOVER_DELAY);
  }

  return (
    <div
      ref={root}
      className={cn("relative lg:rounded-md lg:border lg:border-grey-200 lg:bg-white", className)}
      onPointerLeave={(event) => event.pointerType === "mouse" && hover(null)}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenSlug(null);
      }}
    >
      <h2 className="mb-3 text-lg font-bold lg:mb-0 lg:border-b lg:border-grey-200 lg:px-3 lg:py-2.5 lg:text-md">
        Categories
      </h2>
      <ul aria-label="Browse export categories" className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:block">
        {categories.map((category) => {
          const listed = products.filter((p) => p.category === category.slug);
          const open = openSlug === category.slug;
          return (
            <li
              key={category.slug}
              onPointerEnter={(event) => event.pointerType === "mouse" && hover(category.slug)}
              className={cn("lg:flex lg:items-center lg:border-b lg:border-grey-100 lg:last:border-0", open && "lg:bg-green-50")}
            >
              <Link
                href={`/products?category=${category.slug}`}
                className="group flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-grey-200 bg-white lg:flex-row lg:items-center lg:gap-3 lg:rounded-none lg:border-0 lg:bg-transparent lg:py-2.5 lg:pl-3"
              >
                <span className="relative block aspect-4/3 w-full shrink-0 overflow-hidden bg-grey-100 lg:size-11 lg:rounded-sm">
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    loading="eager"
                    sizes="(min-width: 64rem) 3rem, (min-width: 40rem) 16vw, 33vw"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 px-2 py-1.5 lg:p-0">
                  <span className="block text-sm leading-tight font-bold group-hover:text-red-700 lg:text-base">
                    {category.name}
                  </span>
                  <span className="tabular mt-0.5 block text-xs text-grey-500">
                    {listed.length} {listed.length === 1 ? "listing" : "listings"}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                data-toggle={category.slug}
                aria-expanded={open}
                aria-controls={`rail-${category.slug}`}
                aria-label={`Product groups in ${category.name}`}
                onClick={() => {
                  clearTimeout(timer.current);
                  setOpenSlug(open ? null : category.slug);
                }}
                className="mr-1 grid size-9 shrink-0 place-items-center rounded-sm text-grey-500 hover:bg-white hover:text-ink max-lg:hidden"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>

              <div
                id={`rail-${category.slug}`}
                hidden={!open}
                className="absolute top-0 left-full z-20 min-h-full w-[34rem] rounded-r-md border border-grey-200 bg-white p-5 shadow-float max-lg:hidden"
              >
                <p className="text-lg font-bold">{category.name}</p>
                <p className="mt-0.5 text-sm text-grey-600">{category.summary}</p>
                <ul className="mt-3 grid grid-cols-2 gap-x-6">
                  {category.subcategories.map((sub) => (
                    <li key={sub}>
                      <Link
                        href={`/products?category=${category.slug}&sub=${encodeURIComponent(sub)}`}
                        className="block py-1.5 font-medium text-grey-700 hover:text-green-700 hover:underline"
                      >
                        {sub}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="mt-4 grid grid-cols-3 gap-3 border-t border-grey-100 pt-4">
                  {listed.slice(0, 3).map((product) => (
                    <li key={product.id}>
                      <Link href={`/products/${product.slug}`} className="group block">
                        <span className="relative block aspect-4/3 overflow-hidden rounded-sm bg-grey-100">
                          <Image src={product.images[0] ?? ""} alt="" fill sizes="10rem" className="object-cover" />
                        </span>
                        <span className="mt-1.5 line-clamp-2 text-sm font-semibold group-hover:text-red-700">
                          {product.name}
                        </span>
                        <span className="tabular block text-xs text-grey-500">{formatPriceRange(product)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
