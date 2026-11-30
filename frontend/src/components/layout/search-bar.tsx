"use client";

import { Building2, ChevronDown, LayoutGrid, Package, Search } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { categories, categoryName } from "@/data/categories";
import { cn } from "@/lib/cn";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";
import { matchesQuery, titleRank } from "@/lib/search";

export type SearchScope = "products" | "suppliers" | "categories";

const scopes: { value: SearchScope; label: string; placeholder: string }[] = [
  { value: "products", label: "Products", placeholder: "Search jute bags, T-shirts, tableware" },
  { value: "suppliers", label: "Suppliers", placeholder: "Search by company, product or city" },
  { value: "categories", label: "Categories", placeholder: "Search an export category" },
];

interface Suggestion {
  key: string;
  group: SearchScope;
  title: string;
  detail: string;
  href: string;
  image?: string;
}

const groupIcons = { products: Package, suppliers: Building2, categories: LayoutGrid };

interface SearchBarProps {
  defaultScope?: SearchScope;
  className?: string;
}

/** Marketplace search with a scope selector and suggestions across all record types. */
export function SearchBar({ defaultScope = "products", className }: SearchBarProps) {
  const router = useRouter();
  const [scope, setScope] = useState<SearchScope>(defaultScope);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const products = usePublicProducts();
  const suppliers = usePublicSuppliers();

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = query.trim();
    if (q.length < 2) return [];
    const byGroup: Record<SearchScope, Suggestion[]> = {
      products: products
        .filter((p) => matchesQuery(q, p.name, p.subcategory, categoryName(p.category), ...p.materials))
        .sort((a, b) => titleRank(q, b.name) - titleRank(q, a.name))
        .map((p) => ({
          key: p.id,
          group: "products",
          title: p.name,
          detail: categoryName(p.category),
          href: `/products/${p.slug}`,
          image: p.images[0],
        })),
      suppliers: suppliers
        .filter((s) => matchesQuery(q, s.name, s.location, ...s.mainProducts))
        .map((s) => ({
          key: s.id,
          group: "suppliers",
          title: s.name,
          detail: `${s.type} in ${s.location}`,
          href: `/suppliers/${s.slug}`,
        })),
      categories: categories
        .filter((c) => matchesQuery(q, c.name, ...c.subcategories))
        .map((c) => ({
          key: c.slug,
          group: "categories",
          title: c.name,
          detail: c.subcategories.join(", "),
          href: `/products?category=${c.slug}`,
        })),
    };
    // The selected scope leads and gets the most room.
    const order = [scope, ...scopes.map((s) => s.value).filter((v) => v !== scope)];
    return order.flatMap((group, i) => byGroup[group].slice(0, i === 0 ? 5 : 2));
  }, [query, scope, products, suppliers]);

  const expanded = open && query.trim().length >= 2;

  function go(href: string) {
    setOpen(false);
    setActive(-1);
    inputRef.current?.blur();
    router.push(href);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    const suggestion = expanded ? suggestions[active] : undefined;
    if (suggestion) return go(suggestion.href);

    if (scope === "categories") {
      const match = q ? categories.find((c) => matchesQuery(q, c.name, ...c.subcategories)) : undefined;
      if (match) return go(`/products?category=${match.slug}`);
    }
    const base = scope === "suppliers" ? "/suppliers" : "/products";
    go(q ? `${base}?q=${encodeURIComponent(q)}` : base);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      const total = suggestions.length;
      if (total) setActive((i) => (i < 0 ? (step === 1 ? 0 : total - 1) : (i + step + total) % total));
    } else if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  const current = scopes.find((s) => s.value === scope) ?? scopes[0]!;

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn("relative w-full", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div
        className={cn(
          "flex w-full items-stretch rounded-md border border-grey-300 bg-grey-50 p-1 transition-[border-color,background-color,box-shadow] duration-200 focus-within:border-green-700 focus-within:bg-white focus-within:shadow-soft focus-within:outline-3 focus-within:outline-green-700/15",
          "h-12",
        )}
      >
        <label className="relative hidden shrink-0 border-r border-grey-200 sm:block">
          <span className="sr-only">Search in</span>
          <select
            value={scope}
            onChange={(e) => {
              setScope(e.target.value as SearchScope);
              setActive(-1);
            }}
            className="h-full appearance-none rounded-sm bg-transparent pr-9 pl-3.5 text-base font-medium text-grey-700 outline-offset-[-2px]"
          >
            {scopes.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-grey-500" aria-hidden="true" />
        </label>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={current.placeholder}
          aria-label="Search the marketplace"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          className="min-w-0 flex-1 rounded-sm bg-transparent px-3 text-base text-ink outline-none placeholder:text-grey-500"
        />
        <button
          type="submit"
          className="flex shrink-0 items-center gap-2 rounded-sm bg-green-700 px-3.5 font-semibold text-white transition-colors hover:bg-green-900 sm:px-6"
        >
          <Search className="size-4" aria-hidden="true" />
          <span className="max-sm:sr-only">Search</span>
        </button>
      </div>

      <div
        className={cn(
          "absolute inset-x-0 top-full z-40 mt-2 max-h-[min(26rem,60vh)] overflow-y-auto rounded-lg bg-white py-2 text-left shadow-float ring-1 ring-ink/5",
          !expanded && "hidden",
        )}
      >
        <ul id={listId} role="listbox" aria-label="Suggestions">
          {suggestions.map((s, i) => {
            const Icon = groupIcons[s.group];
            const first = suggestions[i - 1]?.group !== s.group;
            return (
              <li key={s.key} role="presentation">
                {first ? (
                  <p role="presentation" className="px-3 pt-2 pb-1 text-xs font-semibold text-grey-500">
                    {scopes.find((x) => x.value === s.group)?.label}
                  </p>
                ) : null}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={active === i}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(s.href)}
                  className={cn("flex cursor-pointer items-center gap-3 px-3 py-2", active === i && "bg-grey-100")}
                >
                  {s.image ? (
                    <Image src={s.image} alt="" width={40} height={40} className="size-10 rounded-xs object-cover" />
                  ) : (
                    <span className="grid size-10 place-items-center rounded-xs bg-grey-100 text-grey-500">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{s.title}</span>
                    <span className="block truncate text-xs text-grey-500">{s.detail}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        {suggestions.length === 0 ? (
          <p className="px-3 py-3 text-grey-500">
            No quick matches for “{query.trim()}”. Press Enter to search all {current.label.toLowerCase()}.
          </p>
        ) : null}
      </div>
    </form>
  );
}
