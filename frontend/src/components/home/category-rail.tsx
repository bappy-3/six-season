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
      className={cn("relative flex min-w-0 flex-col", className)}
      onPointerLeave={(event) => event.pointerType === "mouse" && hover(null)}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenSlug(null);
      }}
    >
      <h2 className="mt-2 mb-3 text-lg font-semibold lg:mt-0 lg:mb-1 lg:flex lg:h-10 lg:items-center lg:px-4 lg:text-base">
        Categories
      </h2>
      <ul aria-label="Browse export categories" className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6 lg:flex lg:flex-col lg:gap-1">
        {categories.map((category) => {
          const listed = products.filter((p) => p.category === category.slug);
          const open = openSlug === category.slug;
          return (
            <li
              key={category.slug}
              onPointerEnter={(event) => event.pointerType === "mouse" && hover(category.slug)}
              className={cn(
                "rounded-md transition-colors duration-200 lg:flex lg:h-19 lg:items-center lg:hover:bg-white",
                open && "lg:bg-white",
              )}
            >
              <Link
                href={`/products?category=${category.slug}`}
                className="group flex h-full min-w-0 flex-1 flex-col gap-2 rounded-md lg:flex-row lg:items-center lg:gap-3 lg:pr-0 lg:pl-4"
              >
                <span className="relative block aspect-square w-full shrink-0 overflow-hidden rounded-md bg-grey-100 lg:size-12">
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    loading="eager"
                    sizes="(min-width: 64rem) 4rem, (min-width: 40rem) 16vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm leading-5 font-medium transition-colors group-hover:text-green-700 lg:text-base">
                    {category.name}
                  </span>
                  <span className="tabular block text-xs leading-5 text-grey-500">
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
                className="mr-2.5 grid size-7 shrink-0 place-items-center rounded-sm text-grey-400 transition-colors hover:bg-accent-50 hover:text-accent-600 aria-expanded:bg-accent-50 aria-expanded:text-accent-600 max-lg:hidden"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>

              <div
                id={`rail-${category.slug}`}
                hidden={!open}
                className="absolute top-0 left-full z-20 ml-1 min-h-full w-[38rem] rounded-lg bg-white p-6 shadow-float ring-1 ring-ink/5 max-lg:hidden"
              >
                <p className="font-display text-lg font-semibold">{category.name}</p>
                <p className="mt-0.5 text-sm text-grey-600">{category.summary}</p>
                <ul className="mt-3 grid grid-cols-2 gap-x-6">
                  {category.subcategories.map((sub) => (
                    <li key={sub}>
                      <Link
                        href={`/products?category=${category.slug}&sub=${encodeURIComponent(sub)}`}
                        className="block py-1.5 font-medium text-grey-700 underline-offset-4 transition-colors hover:text-green-700 hover:underline"
                      >
                        {sub}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 grid grid-cols-3 gap-4 border-t border-grey-100 pt-5">
                  {listed.slice(0, 3).map((product) => (
                    <li key={product.id}>
                      <Link href={`/products/${product.slug}`} className="group block">
                        <span className="relative block aspect-square overflow-hidden rounded-md bg-grey-100">
                          <Image src={product.images[0] ?? ""} alt="" fill sizes="10rem" className="object-cover" />
                        </span>
                        <span className="mt-2 line-clamp-2 text-sm font-semibold group-hover:text-green-700">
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
      {/* Sits on the same baseline as the foot of the neighbouring columns. */}
      <Link
        href="/products"
        className="mt-auto flex h-12 items-center justify-between rounded-md pr-4 pl-4 font-semibold text-green-800 transition-colors hover:bg-white max-lg:hidden"
      >
        All {products.length} listings
        <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
