import { MapPin } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import type { Supplier } from "@/data/types";
import { cn } from "@/lib/cn";
import { VerificationBadge } from "./status-badge";
import { SupplierMonogram } from "./supplier-monogram";

/** Compact supplier summary shown beside a product. */
export function SupplierPanel({ supplier, className }: { supplier: Supplier; className?: string }) {
  const href = `/suppliers/${supplier.slug}`;
  const facts = [
    ["Business type", supplier.type],
    ["Established", String(supplier.established)],
    ["Team size", supplier.employees],
    ["Export share", `${supplier.exportShare}%`],
    ["Replies", supplier.responseTime],
  ] as const;

  return (
    <section aria-label="Supplier" className={cn("rounded-md border border-grey-200 bg-white p-4", className)}>
      <div className="flex items-start gap-3">
        <SupplierMonogram name={supplier.name} />
        <div className="min-w-0">
          <h2 className="text-md leading-snug font-bold">
            <Link href={href} className="hover:text-green-700">
              {supplier.name}
            </Link>
          </h2>
          <p className="flex items-center gap-1 text-sm text-grey-500">
            <MapPin className="size-3.5" aria-hidden="true" />
            {supplier.location}, Bangladesh
          </p>
        </div>
      </div>
      <VerificationBadge status={supplier.status} className="mt-3" />
      <dl className="mt-3 divide-y divide-grey-100 border-t border-grey-100 text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-1.5">
            <dt className="text-grey-500">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 grid gap-2">
        <ButtonLink href={href} variant="secondary">
          View company profile
        </ButtonLink>
      </div>
      <p className="mt-2 text-xs text-grey-500">Fictional sample company.</p>
    </section>
  );
}
