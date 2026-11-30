"use client";

import { ChevronDown, LayoutGrid } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useCategories } from "@/lib/use-categories";

/** "All categories" disclosure panel in the desktop navigation. */
export function CategoryMenu() {
  const [open, setOpen] = useState(false);
  const categories = useCategories();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="static"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="category-panel"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-10 items-center gap-2.5 rounded-sm px-4 font-semibold transition-colors duration-200 xl:w-64 [&>svg:last-child]:xl:ml-auto",
          open ? "bg-green-900 text-white" : "bg-green-50 text-green-900 hover:bg-green-100",
        )}
      >
        <LayoutGrid className="size-4" aria-hidden="true" />
        All categories
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      <div
        id="category-panel"
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 border-t border-grey-200 bg-white shadow-float"
      >
        <ul className="container-page grid grid-cols-3 gap-x-10 gap-y-8 py-8">
          {categories.map((category) => (
            <li key={category.slug} className="flex gap-3">
              <Image
                src={category.image}
                alt=""
                width={112}
                height={84}
                className="h-21 w-28 shrink-0 rounded-md object-cover"
              />
              <div className="min-w-0">
                <Link
                  href={`/products?category=${category.slug}`}
                  onClick={() => setOpen(false)}
                  className="font-display text-md font-semibold transition-colors hover:text-green-700"
                >
                  {category.name}
                </Link>
                <ul className="mt-1 flex flex-col">
                  {category.subcategories.map((sub) => (
                    <li key={sub}>
                      <Link
                        href={`/products?category=${category.slug}&sub=${encodeURIComponent(sub)}`}
                        onClick={() => setOpen(false)}
                        className="block py-1 text-sm text-grey-600 hover:text-green-700 hover:underline"
                      >
                        {sub}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
