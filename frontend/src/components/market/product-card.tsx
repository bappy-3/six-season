import { ShieldCheck } from "lucide-react";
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
        className="block truncate py-1 font-medium text-ink underline-offset-4 transition-colors hover:text-green-700 hover:underline sm:py-0.5"
      >
        {supplier.name}
      </Link>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-grey-500">
        <span>{supplier.location}</span>
        {supplier.status === "demo-verified" ? (
          <span className="flex items-center gap-1 font-medium text-green-700">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Verified (demo)
          </span>
        ) : null}
      </p>
    </div>
  );
}

function Price({ product, className }: { product: Product; className?: string }) {
  return (
    <p className={cn("tabular", className)}>
      <span className="text-md font-semibold text-ink sm:text-lg">{formatPriceRange(product)}</span>{" "}
      <span className="text-xs whitespace-nowrap text-grey-500">per {product.unit}, FOB</span>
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
          "grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-3 rounded-lg border border-grey-200 bg-white p-3 transition-[border-color,box-shadow] duration-200 hover:border-grey-300 hover:shadow-soft sm:grid-cols-[13rem_1fr] sm:gap-x-5 xl:grid-cols-[13rem_1fr_15rem]",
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
            <Link href={href} className="hover:text-green-700">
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
    <article className={cn("group relative flex h-full min-w-0 flex-col", className)}>
      <div className="relative">
        <Link
          href={href}
          className="relative block aspect-square overflow-hidden rounded-md bg-grey-100"
          tabIndex={-1}
          aria-hidden="true"
        >
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 90rem) 21rem, (min-width: 64rem) 25vw, (min-width: 40rem) 33vw, 50vw"
            loading={loading}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        <SaveButton productId={product.id} productName={product.name} className="absolute top-2.5 right-2.5" />
      </div>
      <div className="flex flex-1 flex-col pt-3.5">
        <h3 className="line-clamp-2 text-base leading-snug font-medium tracking-[-0.005em] sm:text-md">
          <Link href={href} className="transition-colors hover:text-green-700">
            {product.name}
          </Link>
        </h3>
        <Price product={product} className="mt-1.5" />
        <dl className="mt-1 flex flex-wrap gap-x-4 text-sm">
          <div className="flex gap-1.5">
            <dt className="text-grey-500">MOQ</dt>
            <dd className="tabular font-medium">{formatQuantity(product.moq, product.unit)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-grey-500">Lead time</dt>
            <dd className="tabular font-medium">{formatLeadTime(product.leadTimeDays)}</dd>
          </div>
        </dl>
        <div className="mt-auto pt-3">
          {supplier ? (
            <div>
              <SupplierLine supplier={supplier} />
            </div>
          ) : null}
          <ButtonLink href={quoteHref} variant="secondary" size="sm" className="mt-3 w-full hover:border-accent-500 hover:bg-accent-500 hover:text-white">
            Request quote
            <span className="sr-only"> for {product.name}</span>
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
