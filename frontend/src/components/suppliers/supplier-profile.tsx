"use client";

import { Building2, Check, FileText, MapPin, Send, ShieldAlert } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { ProductCard } from "@/components/market/product-card";
import { VerificationBadge } from "@/components/market/status-badge";
import { SupplierCard } from "@/components/market/supplier-card";
import { SupplierMonogram } from "@/components/market/supplier-monogram";
import { VerificationChecklist } from "@/components/market/verification-checklist";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink, buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { categoryName } from "@/data/categories";
import type { CategorySlug } from "@/data/types";
import { cn } from "@/lib/cn";
import { useAllSuppliers, usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";

const sections = [
  { id: "overview", label: "Company overview" },
  { id: "products", label: "Product catalogue" },
  { id: "capabilities", label: "Production" },
  { id: "export", label: "Export" },
  { id: "verification", label: "Verification" },
  { id: "inquiry", label: "Send inquiry" },
];

function ProfileSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 border-t border-grey-200 pt-6 first:border-t-0 first:pt-0">
      <h2 id={`${id}-title`} className="text-xl font-bold">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid border-t border-l border-grey-200 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="border-r border-b border-grey-200 px-3 py-2.5 sm:last:odd:col-span-2">
          <dt className="text-xs text-grey-500">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SupplierProfile({ slug }: { slug: string }) {
  const suppliers = useAllSuppliers();
  const published = usePublicProducts();
  const others = usePublicSuppliers();
  const [category, setCategory] = useState<CategorySlug | "all">("all");
  const supplier = suppliers.find((s) => s.slug === slug);

  if (!supplier || supplier.status === "suspended") {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={supplier ? ShieldAlert : Building2}
          title={supplier ? "This supplier is currently suspended" : "This supplier is not available"}
          description={
            supplier
              ? "The profile was suspended in the admin demonstration and is hidden from buyers."
              : "The address may be mistyped, or the profile may have been removed."
          }
        >
          <ButtonLink href="/suppliers">Browse suppliers</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const listings = published.filter((p) => p.supplierId === supplier.id);
  const listingCategories = [...new Set(listings.map((p) => p.category))];
  const activeCategory = category !== "all" && listingCategories.includes(category) ? category : "all";
  const shownListings = activeCategory === "all" ? listings : listings.filter((p) => p.category === activeCategory);
  const related = others
    .filter((s) => s.id !== supplier.id && s.categories.some((c) => supplier.categories.includes(c)))
    .slice(0, 3);

  return (
    <div className="pb-10">
      <div className="border-b border-grey-200 bg-grey-50">
        <div className="container-page py-4">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Suppliers", href: "/suppliers" }, { label: supplier.name }]}
          />
          <div className="mt-3 overflow-hidden rounded-lg border border-grey-200 bg-white">
            <div className="relative h-36 bg-green-900 sm:h-52 lg:h-60">
              <Image src={supplier.cover} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width: 80rem) 78rem, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <SupplierMonogram name={supplier.name} className="size-16 text-lg sm:size-20 sm:text-2xl" />
                <div className="min-w-0">
                  <h1 className="text-2xl font-extrabold sm:text-3xl">{supplier.name}</h1>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-grey-600">
                    <span>{supplier.type}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-4" aria-hidden="true" />
                      {supplier.area}
                    </span>
                    <span>Established {supplier.established}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <VerificationBadge status={supplier.status} />
                    <span className="text-xs text-grey-500">Fictional sample company</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href="#inquiry" className={buttonStyles("primary", "lg", "max-sm:flex-1")}>
                  <Send className="size-4.5" aria-hidden="true" />
                  Send inquiry
                </a>
                <ButtonLink href={`/rfq?supplier=${supplier.slug}`} variant="outline" size="lg" className="max-sm:flex-1">
                  <FileText className="size-4.5" aria-hidden="true" />
                  Request quotation
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="On this page" className="sticky top-0 z-20 border-b border-grey-200 bg-white">
        <ul className="container-page scrollbar-none flex gap-1 overflow-x-auto">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="flex min-h-11 items-center px-3 font-semibold whitespace-nowrap text-grey-700 hover:text-red-700">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-page mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-10">
          <ProfileSection id="overview" title="Company overview">
            <p className="max-w-3xl text-md font-semibold">{supplier.tagline}</p>
            <p className="mt-2 max-w-3xl text-grey-700">{supplier.about}</p>
            <div className="mt-4">
              <Facts
                rows={[
                  ["Business type", supplier.type],
                  ["Established", String(supplier.established)],
                  ["Team size", supplier.employees],
                  ["Location", `${supplier.location}, Bangladesh`],
                  ["Main products", supplier.mainProducts.join(", ")],
                  ["Industries", supplier.categories.map(categoryName).join(", ")],
                ]}
              />
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Illustrative photos">
              {supplier.gallery.map((image) => (
                <li key={image} className="relative aspect-4/3 overflow-hidden rounded-sm bg-grey-100">
                  <Image src={image} alt="" fill sizes="(min-width: 40rem) 14rem, 50vw" className="object-cover" />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-grey-500">Photos are illustrative stock images, not this company’s premises.</p>
          </ProfileSection>

          <ProfileSection id="products" title="Product catalogue">
            {listingCategories.length > 1 ? (
              <div role="group" aria-label="Catalogue category" className="mb-4 flex flex-wrap gap-2">
                {(["all", ...listingCategories] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={activeCategory === c}
                    onClick={() => setCategory(c)}
                    className={cn(
                      "min-h-10 rounded-sm border px-3 text-sm font-semibold sm:min-h-8",
                      activeCategory === c ? "border-ink bg-ink text-white" : "border-grey-300 bg-white hover:bg-grey-50",
                    )}
                  >
                    {c === "all" ? `All (${listings.length})` : categoryName(c)}
                  </button>
                ))}
              </div>
            ) : null}
            {shownListings.length ? (
              <ul aria-label="Catalogue" className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {shownListings.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-md border border-dashed border-grey-300 p-6 text-center text-grey-500">
                This supplier has no published listings yet.
              </p>
            )}
          </ProfileSection>

          <ProfileSection id="capabilities" title="Production">
            <Facts
              rows={[
                ["Monthly capacity", supplier.monthlyCapacity],
                ["Facility size", supplier.factorySize],
                ["Production lines", supplier.productionLines],
              ]}
            />
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-bold tracking-normal [font-stretch:100%]">Capabilities</h3>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {supplier.capabilities.map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4.5 shrink-0 text-green-700" aria-hidden="true" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold tracking-normal [font-stretch:100%]">Quality steps</h3>
                <ol className="mt-2 flex flex-col gap-2">
                  {supplier.qualityProcess.map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="tabular grid size-6 shrink-0 place-items-center rounded-full bg-green-700 text-xs font-bold text-white">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </ProfileSection>

          <ProfileSection id="export" title="Export">
            <div className="rounded-md border border-grey-200 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">Share of output exported (sample figure)</p>
                <p className="tabular text-xl font-extrabold text-green-800">{supplier.exportShare}%</p>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-grey-100" aria-hidden="true">
                <div className="h-full bg-green-700" style={{ width: `${supplier.exportShare}%` }} />
              </div>
            </div>
            <div className="mt-4">
              <Facts
                rows={[
                  ["Main export markets", supplier.exportMarkets.join(", ")],
                  ["Port of loading", `${supplier.portOfLoading}, Bangladesh`],
                  ["Incoterms", supplier.incoterms.join(", ")],
                  ["Payment terms", supplier.paymentTerms.join(", ")],
                  ["Languages", supplier.languages.join(", ")],
                ]}
              />
            </div>
          </ProfileSection>

          <ProfileSection id="verification" title="Verification">
            <p className="mb-4 max-w-3xl text-grey-600">
              This checklist shows what a live platform would confirm. No check has been performed on this fictional
              company.
            </p>
            <VerificationChecklist status={supplier.status} />
          </ProfileSection>

          <ProfileSection id="inquiry" title="Send inquiry">
            <InquiryForm key={supplier.id} supplier={supplier} products={listings} />
          </ProfileSection>
        </div>

        <aside aria-label="Contact" className="max-lg:hidden">
          <div className="sticky top-16 rounded-md border border-grey-200 p-4">
            <p className="text-xs text-grey-500">Contact person (sample)</p>
            <p className="mt-1 text-md font-bold">{supplier.contact.name}</p>
            <p className="text-sm text-grey-600">{supplier.contact.role}</p>
            <dl className="mt-3 space-y-2 border-t border-grey-100 pt-3 text-sm">
              <div>
                <dt className="text-xs text-grey-500">Usual reply time</dt>
                <dd className="font-semibold">{supplier.responseTime}</dd>
              </div>
              <div>
                <dt className="text-xs text-grey-500">Published products</dt>
                <dd className="tabular font-semibold">{listings.length}</dd>
              </div>
            </dl>
            <a href="#inquiry" className={buttonStyles("secondary", "md", "mt-4 w-full")}>
              Contact supplier
            </a>
          </div>
        </aside>
      </div>

      {related.length ? (
        <section aria-labelledby="related-title" className="container-page mt-12 border-t border-grey-200 pt-6">
          <h2 id="related-title" className="text-xl font-bold">
            Other suppliers in these industries
          </h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {related.map((s) => (
              <li key={s.id}>
                <SupplierCard supplier={s} products={published.filter((p) => p.supplierId === s.id)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
