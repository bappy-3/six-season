import { MapPin, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import type { Product, Supplier } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatLeadTime, formatPriceRange, formatQuantity } from "@/lib/format";
import { SaveButton } from "./save-button";

export type ProductCardLayout = "grid" | "list";

interface ProductCardProps {
  product: Product;
  supplier?: Supplier;
  layout?: ProductCardLayout;
  /** Set for cards visible on first paint so their image loads eagerly. */
  eager?: boolean;
  className?: string;
}

function SupplierLine({ supplier }: { supplier: Supplier }) {
  return (
    <div className="min-w-0 text-sm">
      <Link
        href={`/suppliers/${supplier.slug}`}
        className="block truncate py-1 font-medium text-grey-700 hover:text-green-700 hover:underline sm:py-0.5"
      >
        {supplier.name}
      </Link>
      <p className="flex flex-wrap items-center gap-x-3 text-xs text-grey-500">
        <span className="flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden="true" />
          {supplier.location}
        </span>
        {supplier.status === "demo-verified" ? (
          <span className="flex items-center gap-1 font-semibold text-green-700">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Verified (demo)
          </span>
        ) : null}
      </p>
    </div>
  );
}

function Price({ product, stacked, className }: { product: Product; stacked?: boolean; className?: string }) {
  return (
    <p className={cn("tabular", className)}>
      <span className="text-md font-bold text-red-700 sm:text-lg">{formatPriceRange(product)}</span>{" "}
      <span className={cn("text-xs whitespace-nowrap text-grey-500", stacked && "block")}>per {product.unit}, FOB</span>
    </p>
  );
}

export function ProductCard({ product, supplier, layout = "grid", eager, className }: ProductCardProps) {
  const href = `/products/${product.slug}`;
  const image = product.images[0] ?? "";
  const quoteHref = `/rfq?product=${product.slug}`;
  const loading = eager ? "eager" : "lazy";

  if (layout === "list") {
    return (
      <article
        className={cn(
          "grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-3 rounded-md border border-grey-200 bg-white p-3 transition-colors hover:border-grey-400 sm:grid-cols-[13rem_1fr] sm:gap-x-5 xl:grid-cols-[13rem_1fr_15rem]",
          className,
        )}
      >
        <div className="relative self-start">
          <Link
            href={href}
            className="relative block aspect-square overflow-hidden rounded-sm bg-grey-100 sm:aspect-4/3"
            tabIndex={-1}
            aria-hidden="true"
          >
            <Image src={image} alt="" fill sizes="(min-width: 40rem) 13rem, 6.5rem" loading={loading} className="object-cover" />
          </Link>
          <SaveButton productId={product.id} productName={product.name} className="absolute top-1.5 right-1.5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-md font-bold sm:text-lg">
            <Link href={href} className="hover:text-red-700">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-grey-600 max-sm:hidden">{product.summary}</p>
          <Price product={product} className="mt-2" />
          <dl className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-1.5">
              <dt className="text-grey-500">Min. order</dt>
              <dd className="tabular font-semibold">{formatQuantity(product.moq, product.unit)}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-grey-500">Lead time</dt>
              <dd className="tabular font-semibold">{formatLeadTime(product.leadTimeDays)}</dd>
            </div>
          </dl>
        </div>
        <div className="col-span-full flex flex-wrap items-end justify-between gap-3 border-t border-grey-100 pt-3 xl:col-span-1 xl:flex-col xl:flex-nowrap xl:items-stretch xl:border-t-0 xl:border-l xl:pt-0 xl:pl-5">
          {supplier ? <SupplierLine supplier={supplier} /> : <span />}
          <div className="flex gap-2 xl:flex-col">
            <ButtonLink href={quoteHref} size="sm">
              Request quote
            </ButtonLink>
            <ButtonLink href={href} variant="outline" size="sm">
              View details
            </ButtonLink>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group relative flex h-full min-w-0 flex-col overflow-hidden rounded-md border border-grey-200 bg-white transition-[border-color,box-shadow] hover:border-grey-400 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative">
        <Link href={href} className="relative block aspect-4/3 overflow-hidden bg-grey-100" tabIndex={-1} aria-hidden="true">
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 80rem) 19rem, (min-width: 64rem) 25vw, (min-width: 40rem) 33vw, 50vw"
            loading={loading}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <SaveButton productId={product.id} productName={product.name} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col p-2.5 sm:p-3">
        <h3 className="line-clamp-2 min-h-[2.75em] text-base leading-snug font-semibold tracking-normal [font-stretch:100%]">
          <Link href={href} className="hover:text-red-700">
            {product.name}
          </Link>
        </h3>
        <Price product={product} stacked className="mt-1.5" />
        <dl className="mt-2 space-y-0.5 border-t border-grey-100 pt-2 text-sm">
          <div className="flex flex-wrap justify-between gap-x-2">
            <dt className="text-grey-500">Min. order</dt>
            <dd className="tabular font-semibold">{formatQuantity(product.moq, product.unit)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-2">
            <dt className="text-grey-500">Lead time</dt>
            <dd className="tabular font-semibold">{formatLeadTime(product.leadTimeDays)}</dd>
          </div>
        </dl>
        <div className="mt-auto pt-2.5">
          {supplier ? (
            <div className="border-t border-grey-100 pt-1.5">
              <SupplierLine supplier={supplier} />
            </div>
          ) : null}
          <ButtonLink
            href={quoteHref}
            variant="outline"
            size="sm"
            className="mt-2.5 w-full hover:border-red-700 hover:bg-red-700 hover:text-white"
          >
            Request quote
            <span className="sr-only"> for {product.name}</span>
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
