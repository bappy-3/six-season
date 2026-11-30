"use client";

import Image from "next/image";
import Link from "next/link";
import { VerificationBadge } from "@/components/market/status-badge";
import { SupplierMonogram } from "@/components/market/supplier-monogram";
import { ButtonLink } from "@/components/ui/button";
import type { Supplier } from "@/data/types";
import { usePublicSuppliers } from "@/lib/demo-store";
import { Section } from "./section";

const showcased = ["sup-01", "sup-03", "sup-08", "sup-06"];

function ShowcaseCard({ supplier }: { supplier: Supplier }) {
  const href = `/suppliers/${supplier.slug}`;
  const facts = [
    ["Established", String(supplier.established)],
    ["Team", supplier.employees],
    ["Export share", `${supplier.exportShare}%`],
  ] as const;

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-md border border-grey-200 bg-white transition-[border-color,box-shadow] hover:border-grey-400 hover:shadow-lift">
      <div className="relative aspect-16/9 bg-grey-100">
        <Image
          src={supplier.cover}
          alt=""
          fill
          sizes="(min-width: 80rem) 19rem, (min-width: 40rem) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3">
          <SupplierMonogram name={supplier.name} className="relative -mt-10 size-14 border-2 border-white" />
          <VerificationBadge status={supplier.status} className="ml-auto" />
        </div>
        <h3 className="mt-2 text-md leading-snug font-bold">
          <Link href={href} className="hover:text-green-700">
            {supplier.name}
          </Link>
        </h3>
        <p className="text-sm text-grey-500">
          {supplier.type} in {supplier.location}
        </p>
        <p className="mt-2 text-sm">{supplier.mainProducts.slice(0, 3).join(", ")}</p>
        <div className="mt-auto pt-3">
          <dl className="grid grid-cols-3 gap-2 border-t border-grey-100 pt-3 text-sm">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-grey-500">{label}</dt>
                <dd className="tabular font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <ButtonLink href={href} variant="secondary" size="sm">
              View profile
            </ButtonLink>
            <ButtonLink href={`${href}#inquiry`} variant="outline" size="sm">
              Contact
              <span className="sr-only"> {supplier.name}</span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </article>
  );
}

export function SupplierShowcase() {
  const suppliers = usePublicSuppliers();
  // A supplier that loses its verified status in the admin demo gives up its place.
  const verified = suppliers.filter((s) => s.status === "demo-verified");
  const chosen = showcased.flatMap((id) => verified.find((s) => s.id === id) ?? []);
  const shown = [...chosen, ...verified.filter((s) => !showcased.includes(s.id))].slice(0, 4);

  return (
    <Section
      id="suppliers-title"
      title="Verified suppliers"
      description="Profiles show capacity, export share and quality steps. These companies are fictional and the verified status is illustrative."
      link={{ label: "View all suppliers", href: "/suppliers" }}
    >
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((supplier) => (
          <li key={supplier.id}>
            <ShowcaseCard supplier={supplier} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
