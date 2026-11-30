"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ProductCard } from "@/components/market/product-card";
import { categories } from "@/data/categories";
import type { CategorySlug } from "@/data/types";
import { cn } from "@/lib/cn";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";
import { Section } from "./section";

type Tab = "featured" | CategorySlug;

const tabs: { value: Tab; label: string }[] = [
  { value: "featured", label: "Featured" },
  ...categories.map((c) => ({ value: c.slug, label: c.name })),
];

export function FeaturedProducts() {
  const [tab, setTab] = useState<Tab>("featured");
  const list = useRef<HTMLDivElement>(null);
  const products = usePublicProducts();
  const suppliers = usePublicSuppliers();

  const shown =
    tab === "featured"
      ? products.filter((p) => p.featured).sort((a, b) => b.views - a.views)
      : products.filter((p) => p.category === tab).sort((a, b) => b.views - a.views);
  const visible = shown.slice(0, 8);

  const link =
    tab === "featured"
      ? { label: "View all products", href: "/products" }
      : { label: `View all ${tabs.find((t) => t.value === tab)?.label}`, href: `/products?category=${tab}` };

  /* Arrow keys move between tabs, as in the ARIA tabs pattern. */
  function onKeyDown(event: KeyboardEvent) {
    const index = tabs.findIndex((t) => t.value === tab);
    const target =
      event.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (index - 1 + tabs.length) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : -1;
    if (target < 0) return;
    event.preventDefault();
    setTab(tabs[target]!.value);
    list.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[target]?.focus();
  }

  return (
    <Section
      id="featured-title"
      title="Featured products"
      description="Sample listings from fictional suppliers, with indicative prices."
      link={link}
    >
      <div
        ref={list}
        role="tablist"
        aria-label="Product category"
        onKeyDown={onKeyDown}
        className="scrollbar-none -mx-4 flex gap-6 overflow-x-auto border-b border-grey-200 px-4 sm:mx-0 sm:px-0"
      >
        {tabs.map((t) => (
          <button
            key={t.value}
            id={`tab-${t.value}`}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            aria-controls="featured-panel"
            tabIndex={tab === t.value ? 0 : -1}
            onClick={() => setTab(t.value)}
            className={cn(
              // The same current-place rule as the main navigation.
              "min-h-11 shrink-0 border-b-2 font-medium whitespace-nowrap transition-colors duration-200",
              tab === t.value ? "border-accent-500 text-ink" : "border-transparent text-grey-500 hover:border-grey-300 hover:text-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="featured-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-8">
        <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-14">
          {visible.map((product) => (
            <li key={product.id} className="md:max-lg:nth-[n+7]:hidden">
              <ProductCard product={product} supplier={suppliers.find((s) => s.id === product.supplierId)} />
            </li>
          ))}
        </ul>
        {visible.length === 0 ? (
          <p className="py-10 text-center text-grey-500">There are no published listings in this category yet.</p>
        ) : null}
      </div>
    </Section>
  );
}
