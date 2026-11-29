"use client";

import { FileText, Factory } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { categories } from "@/data/categories";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";

const popular = [
  { label: "Jute bags", href: "/products?q=jute%20bags" },
  { label: "Cotton T-shirts", href: "/products?q=t-shirts" },
  { label: "Leather wallets", href: "/products?q=wallets" },
  { label: "Tableware", href: "/products?q=tableware" },
  { label: "Spices", href: "/products?q=spices" },
];

export function Hero() {
  const products = usePublicProducts();
  const suppliers = usePublicSuppliers();
  const facts = [
    { value: String(categories.length), label: "export categories" },
    { value: String(products.length), label: "sample listings" },
    { value: String(suppliers.length), label: "sample suppliers" },
    { value: "2", label: "seaports: Chattogram and Mongla" },
  ];

  return (
    <section aria-labelledby="hero-title" className="border-b border-grey-200 bg-grey-50">
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch lg:gap-10 lg:py-10">
        <div className="flex flex-col justify-center">
          <h1 id="hero-title" className="text-3xl leading-[1.08] font-extrabold sm:text-4xl">
            Source from Bangladesh&rsquo;s manufacturers
          </h1>
          <p className="mt-4 max-w-md text-md text-grey-600">
            Connecting Bangladeshi manufacturers to global markets. Compare minimum order quantities, indicative FOB
            prices and lead times, then ask suppliers to quote.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/rfq" size="lg" className="max-sm:w-full">
              <FileText className="size-4.5" aria-hidden="true" />
              Post a request for quotation
            </ButtonLink>
            <ButtonLink href="/suppliers" variant="outline" size="lg" className="max-sm:w-full">
              <Factory className="size-4.5" aria-hidden="true" />
              Find suppliers
            </ButtonLink>
          </div>
          <div className="mt-6">
            <h2 className="text-sm font-semibold tracking-normal text-grey-700 [font-stretch:100%]">Popular searches</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {popular.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="flex min-h-10 items-center rounded-sm border border-grey-200 bg-white px-3 text-sm font-medium text-grey-700 transition-colors hover:border-green-700 hover:text-green-800 sm:min-h-8"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3" aria-label="Browse export categories">
          {categories.map((category, index) => {
            const count = products.filter((p) => p.category === category.slug).length;
            return (
              <li key={category.slug}>
                <Link
                  href={`/products?category=${category.slug}`}
                  className="group relative flex aspect-square h-full w-full flex-col justify-end overflow-hidden rounded-md bg-green-950 xs:aspect-5/4 sm:aspect-4/5 lg:aspect-auto lg:min-h-48"
                >
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    loading="eager"
                    fetchPriority={index < 3 ? "high" : "auto"}
                    sizes="(min-width: 64rem) 15rem, (min-width: 40rem) 33vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* A solid caption bar keeps the label legible over any photograph. */}
                  <span className="relative block border-t-4 border-red-700 bg-white/95 px-3 py-2 transition-colors group-hover:bg-white">
                    <span className="block leading-tight font-bold group-hover:text-red-700">{category.name}</span>
                    <span className="tabular block text-xs text-grey-500">
                      {count} {count === 1 ? "listing" : "listings"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-grey-200 bg-white">
        <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-4 py-4 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex items-baseline gap-2.5">
              <dt className="order-2 text-sm text-grey-600">{fact.label}</dt>
              <dd className="tabular order-1 text-2xl font-extrabold text-green-800 [font-stretch:112%]">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
