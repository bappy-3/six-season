import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import type { Product, Supplier } from "@/data/types";
import { cn } from "@/lib/cn";
import { VerificationBadge } from "./status-badge";
import { SupplierMonogram } from "./supplier-monogram";

interface SupplierCardProps {
  supplier: Supplier;
  /** Published listings from this supplier, used for thumbnails. */
  products?: Product[];
  layout?: "card" | "row";
  /** Set for cards visible on first paint so their images load eagerly. */
  eager?: boolean;
  className?: string;
}

export function SupplierCard({ supplier, products = [], layout = "card", eager, className }: SupplierCardProps) {
  const href = `/suppliers/${supplier.slug}`;
  const row = layout === "row";
  const facts = [
    ["Established", String(supplier.established)],
    ["Team size", supplier.employees],
    ["Export share", `${supplier.exportShare}%`],
    ["Replies", supplier.responseTime],
  ] as const;

  return (
    <article
      className={cn(
        "flex h-full min-w-0 flex-col rounded-md border border-grey-200 bg-white transition-[border-color,box-shadow] hover:border-grey-400 hover:shadow-lift",
        row && "xl:grid xl:grid-cols-[1fr_22rem]",
        className,
      )}
    >
      <div className="flex flex-col p-4">
        <header className="flex items-start gap-3">
          <SupplierMonogram name={supplier.name} />
          <div className="min-w-0 flex-1">
            <h3 className="text-md leading-snug font-bold">
              <Link href={href} className="hover:text-green-700">
                {supplier.name}
              </Link>
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-grey-500">
              <span>{supplier.type}</span>
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {supplier.location}
              </span>
            </p>
            <VerificationBadge status={supplier.status} className="mt-1.5" />
          </div>
        </header>
        {row ? <p className="mt-3 max-w-2xl text-grey-600">{supplier.tagline}</p> : null}
        <p className="mt-3 text-sm">
          <span className="text-grey-500">Main products: </span>
          <span className="font-medium">{supplier.mainProducts.join(", ")}</span>
        </p>
        <dl
          className={cn(
            "mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-grey-100 pt-3 text-sm",
            row && "sm:grid-cols-4",
          )}
        >
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-grey-500">{label}</dt>
              <dd className="tabular font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div
        className={cn(
          "mt-auto flex flex-col gap-3 p-4 pt-0",
          row && "xl:mt-0 xl:justify-between xl:border-l xl:border-grey-100 xl:pt-4",
        )}
      >
        {products.length > 0 ? (
          <ul className="grid w-full max-w-sm grid-cols-3 gap-2">
            {products.slice(0, 3).map((product) => (
              <li key={product.id}>
                <Link
                  href={`/products/${product.slug}`}
                  className="relative block aspect-square overflow-hidden rounded-sm bg-grey-100"
                  title={product.name}
                >
                  <Image
                    src={product.images[0] ?? ""}
                    alt={product.name}
                    fill
                    sizes="(min-width: 40rem) 8rem, 30vw"
                    loading={eager ? "eager" : "lazy"}
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          <ButtonLink href={href} variant="secondary" size="sm">
            View profile
          </ButtonLink>
          <ButtonLink href={`${href}#inquiry`} variant="outline" size="sm">
            Send inquiry
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
