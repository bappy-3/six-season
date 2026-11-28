"use client";

import { Check, EyeOff, FileText, PackageX, Send } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { ProductCard } from "@/components/market/product-card";
import { SaveButton } from "@/components/market/save-button";
import { SupplierPanel } from "@/components/market/supplier-panel";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink, buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { categoryName } from "@/data/categories";
import type { Product } from "@/data/types";
import { useAllProducts, useAllSuppliers, useHydrated, usePublicProducts } from "@/lib/demo-store";
import { formatLeadTime, formatNumber, formatPrice, formatPriceRange, formatQuantity, pluralUnit } from "@/lib/format";
import { ProductGallery } from "./product-gallery";

const sections = [
  { id: "specifications", label: "Specifications" },
  { id: "customization", label: "Materials and customisation" },
  { id: "delivery", label: "Packaging and lead time" },
  { id: "inquiry", label: "Send inquiry" },
];

/** Three indicative price breaks between the listed minimum and maximum. */
function priceBreaks(product: Product) {
  const middle = (product.priceMin + product.priceMax) / 2;
  const second = product.moq * 3;
  const third = product.moq * 10;
  return [
    { range: `${formatNumber(product.moq)} – ${formatNumber(second - 1)}`, price: product.priceMax },
    { range: `${formatNumber(second)} – ${formatNumber(third - 1)}`, price: middle },
    { range: `${formatNumber(third)} or more`, price: product.priceMin },
  ];
}

function DetailSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 border-t border-grey-200 pt-6">
      <h2 id={`${id}-title`} className="text-xl font-bold">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Table({ rows, caption }: { rows: { label: string; value: string }[]; caption: string }) {
  return (
    <table className="w-full border-collapse border border-grey-200 text-left">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-b border-grey-200">
            <th scope="row" className="w-2/5 bg-grey-50 px-3 py-2.5 align-top font-medium text-grey-600 sm:w-1/3">
              {row.label}
            </th>
            <td className="px-3 py-2.5 align-top">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ProductDetail({ slug }: { slug: string }) {
  const hydrated = useHydrated();
  const products = useAllProducts();
  const suppliers = useAllSuppliers();
  const published = usePublicProducts();
  const product = products.find((p) => p.slug === slug);
  const supplier = suppliers.find((s) => s.id === product?.supplierId);

  if (!product || !supplier) {
    // Listings created in this browser only become known after hydration.
    if (!hydrated) return <PageSkeleton label="Loading product" />;
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={PackageX}
          title="This listing is not available"
          description="It may have been removed, or the address may be mistyped."
        >
          <ButtonLink href="/products">Browse products</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const isPublic = product.status === "published" && supplier.status !== "suspended";
  const sameCategory = published.filter((p) => p.id !== product.id && p.category === product.category);
  const others = published.filter((p) => p.id !== product.id && p.category !== product.category);
  const similar = [...sameCategory, ...others].slice(0, 4);

  const keyFacts = [
    { label: "Minimum order", value: formatQuantity(product.moq, product.unit) },
    { label: "Lead time", value: formatLeadTime(product.leadTimeDays) },
    { label: "Sample time", value: `About ${product.sampleLeadDays} days` },
    { label: "Monthly capacity", value: formatQuantity(product.monthlyCapacity, product.unit) },
    { label: "Port of loading", value: `${supplier.portOfLoading}, Bangladesh` },
    { label: "Payment terms", value: supplier.paymentTerms.join(", ") },
  ];

  return (
    <div className="container-page py-5 pb-10 lg:py-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: categoryName(product.category), href: `/products?category=${product.category}` },
          { label: product.name },
        ]}
      />

      {!isPublic ? (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-800">
          <EyeOff className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
          Preview only. This listing is not visible in the marketplace
          {product.status === "pending" ? " while it waits for review." : "."}
        </p>
      ) : null}

      <div className="mt-4 grid gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)_17rem]">
        <ProductGallery key={product.id} images={product.images} name={product.name} />

        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{product.name}</h1>
          <p className="mt-2 text-md text-grey-600">{product.summary}</p>

          <div className="mt-4 rounded-md border border-grey-200">
            <div className="bg-grey-50 px-4 py-3">
              <p className="tabular">
                <span className="text-2xl font-extrabold text-red-700">{formatPriceRange(product)}</span>{" "}
                <span className="text-grey-600">per {product.unit}, indicative FOB</span>
              </p>
            </div>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Indicative price by order quantity</caption>
              <thead>
                <tr className="border-y border-grey-200 text-grey-500">
                  <th scope="col" className="px-4 py-1.5 font-medium">
                    Order quantity ({pluralUnit(product.unit, 2)})
                  </th>
                  <th scope="col" className="px-4 py-1.5 text-right font-medium">
                    Unit price
                  </th>
                </tr>
              </thead>
              <tbody className="tabular">
                {priceBreaks(product).map((tier) => (
                  <tr key={tier.range} className="border-b border-grey-100 last:border-0">
                    <td className="px-4 py-1.5">{tier.range}</td>
                    <td className="px-4 py-1.5 text-right font-semibold">{formatPrice(tier.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
            {keyFacts.map((fact) => (
              <div key={fact.label} className="border-l-2 border-green-700 pl-3">
                <dt className="text-xs text-grey-500">{fact.label}</dt>
                <dd className="tabular font-semibold">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <a href="#inquiry" className={buttonStyles("primary", "lg", "flex-1")}>
              <Send className="size-4.5" aria-hidden="true" />
              Send inquiry
            </a>
            <ButtonLink href={`/rfq?product=${product.slug}`} variant="outline" size="lg" className="flex-1">
              <FileText className="size-4.5" aria-hidden="true" />
              Request quotation
            </ButtonLink>
            <SaveButton productId={product.id} productName={product.name} variant="labelled" className="max-sm:w-full" />
          </div>
        </div>

        <SupplierPanel supplier={supplier} className="self-start lg:col-span-2 xl:col-span-1" />
      </div>

      <nav aria-label="On this page" className="sticky top-0 z-20 mt-8 border-b border-grey-200 bg-white">
        <ul className="scrollbar-none flex gap-1 overflow-x-auto">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="flex min-h-11 items-center px-3.5 font-semibold whitespace-nowrap text-grey-700 hover:text-red-700"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex max-w-4xl min-w-0 flex-col gap-10">
        <section id="specifications" aria-labelledby="specifications-title" className="scroll-mt-16">
          <h2 id="specifications-title" className="text-xl font-bold">
            Specifications
          </h2>
          <p className="mt-3 max-w-3xl text-grey-700">{product.description}</p>
          <div className="mt-4">
            <Table
              caption="Product specifications"
              rows={[
                ...product.specs,
                { label: "Product group", value: `${categoryName(product.category)}, ${product.subcategory}` },
                { label: "Origin", value: "Bangladesh" },
              ]}
            />
          </div>
        </section>

        <DetailSection id="customization" title="Materials and customisation">
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              { title: "Materials", items: product.materials },
              { title: "Customisation available", items: product.customization },
            ].map((block) => (
              <div key={block.title}>
                <h3 className="font-bold tracking-normal [font-stretch:100%]">{block.title}</h3>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {block.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4.5 shrink-0 text-green-700" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </DetailSection>

        <DetailSection id="delivery" title="Packaging and lead time">
          <Table
            caption="Packaging and delivery"
            rows={[
              { label: "Packaging", value: product.packaging },
              { label: "Production lead time", value: `${formatLeadTime(product.leadTimeDays)} after sample approval and deposit` },
              { label: "Sample lead time", value: `About ${product.sampleLeadDays} days` },
              { label: "Port of loading", value: `${supplier.portOfLoading}, Bangladesh` },
              { label: "Incoterms offered", value: supplier.incoterms.join(", ") },
            ]}
          />
        </DetailSection>

        <DetailSection id="inquiry" title="Send inquiry">
          <p className="-mt-2 mb-4 text-grey-600">
            To{" "}
            <Link href={`/suppliers/${supplier.slug}`} className="font-semibold text-green-700 hover:underline">
              {supplier.name}
            </Link>
            , who usually replies {supplier.responseTime.toLowerCase()} in this sample profile.
          </p>
          <InquiryForm key={product.id} supplier={supplier} product={product} />
        </DetailSection>
      </div>

        <aside aria-label="Order summary" className="max-xl:hidden">
          <div className="sticky top-16 rounded-md border border-t-4 border-grey-200 border-t-red-700 p-4">
            <p className="font-bold">{product.name}</p>
            <p className="tabular mt-1 text-lg font-extrabold text-red-700">{formatPriceRange(product)}</p>
            <p className="text-xs text-grey-500">per {product.unit}, indicative FOB</p>
            <dl className="mt-3 space-y-1 border-t border-grey-100 pt-3 text-sm">
              {keyFacts.slice(0, 3).map((fact) => (
                <div key={fact.label} className="flex justify-between gap-3">
                  <dt className="text-grey-500">{fact.label}</dt>
                  <dd className="tabular text-right font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 grid gap-2">
              <a href="#inquiry" className={buttonStyles("primary", "md")}>
                Contact supplier
              </a>
              <ButtonLink href={`/rfq?product=${product.slug}`} variant="outline">
                Request quotation
              </ButtonLink>
            </div>
          </div>
        </aside>
      </div>

      <section aria-labelledby="similar-title" className="mt-12 border-t border-grey-200 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="similar-title" className="text-xl font-bold">
            Similar products
          </h2>
          <Link
            href={`/products?category=${product.category}`}
            className="py-1 font-semibold text-green-700 hover:underline"
          >
            More in {categoryName(product.category)}
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {similar.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} supplier={suppliers.find((s) => s.id === p.supplierId)} />
            </li>
          ))}
        </ul>
      </section>

      <div data-action-bar className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-grey-200 bg-white p-3 lg:hidden">
        <a href="#inquiry" className={buttonStyles("primary", "md", "flex-1")}>
          Send inquiry
        </a>
        <ButtonLink href={`/rfq?product=${product.slug}`} variant="outline" className="flex-1">
          Request quote
        </ButtonLink>
      </div>
    </div>
  );
}
