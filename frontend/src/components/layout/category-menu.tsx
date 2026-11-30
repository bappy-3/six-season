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
          "flex h-11 items-center gap-2 px-4 font-semibold text-white transition-colors xl:w-60 [&>svg:last-child]:xl:ml-auto",
          open ? "bg-green-900" : "bg-green-700 hover:bg-green-800",
        )}
      >
        <LayoutGrid className="size-4.5" aria-hidden="true" />
        All categories
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      <div
        id="category-panel"
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 border-b border-grey-200 bg-white shadow-float"
      >
        <ul className="container-page grid grid-cols-3 gap-x-8 gap-y-6 py-6">
          {categories.map((category) => (
            <li key={category.slug} className="flex gap-3">
              <Image
                src={category.image}
                alt=""
                width={88}
                height={66}
                className="h-16.5 w-22 shrink-0 rounded-sm object-cover"
              />
              <div className="min-w-0">
                <Link
                  href={`/products?category=${category.slug}`}
                  onClick={() => setOpen(false)}
                  className="font-bold hover:text-red-700"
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
