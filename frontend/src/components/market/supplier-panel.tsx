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
    <section aria-label="Supplier" className={cn("rounded-lg bg-canvas p-5", className)}>
      <div className="flex items-start gap-3">
        <SupplierMonogram name={supplier.name} />
        <div className="min-w-0">
          <h2 className="type-title">
            <Link href={href} className="hover:text-green-700">
              {supplier.name}
            </Link>
          </h2>
          <p className="text-sm text-grey-500">{supplier.location}, Bangladesh</p>
        </div>
      </div>
      <VerificationBadge status={supplier.status} className="mt-3" />
      <dl className="mt-4 divide-y divide-line border-t border-line text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2">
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
