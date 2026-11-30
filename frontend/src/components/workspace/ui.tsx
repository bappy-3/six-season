import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { ApplicationStatus, InquiryStatus, ProductStatus, RfqStatus } from "@/data/types";
import { cn } from "@/lib/cn";

export { PageHeader } from "@/components/ui/page-header";

export function Panel({
  title,
  action,
  flush,
  className,
  children,
}: {
  title: string;
  action?: { label: string; href: string };
  /** Removes inner padding, for lists and tables. */
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className={cn("surface min-w-0 overflow-hidden", className)}>
      <div className="flex items-baseline justify-between gap-3 px-5 pt-5 pb-3">
        <h2 className="type-title">{title}</h2>
        {action ? (
          <Link
            href={action.href}
            className="py-1 text-sm font-semibold whitespace-nowrap text-green-800 underline decoration-green-200 decoration-2 underline-offset-6 transition-colors hover:decoration-accent-500"
          >
            {action.label}
          </Link>
        ) : null}
      </div>
      <div className={flush ? "pb-1" : "px-5 pb-5"}>{children}</div>
    </section>
  );
}

export function StatTile({ label, value, hint, href }: { label: string; value: number | string; hint?: string; href: string }) {
  return (
    <Link href={href} className="surface group flex h-full min-w-0 flex-col p-5 transition-colors hover:bg-green-50">
      <span className="text-sm font-medium text-grey-600 group-hover:text-green-900">{label}</span>
      <span className="tabular mt-2 font-display text-3xl font-semibold tracking-tight">{value}</span>
      {hint ? <span className="mt-1 text-xs text-grey-500">{hint}</span> : null}
    </Link>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{children}</div>;
}

export const inquiryStatuses: Record<InquiryStatus, { label: string; tone: BadgeTone }> = {
  new: { label: "New", tone: "red" },
  "in-discussion": { label: "In discussion", tone: "amber" },
  quoted: { label: "Quoted", tone: "green" },
  closed: { label: "Closed", tone: "neutral" },
};

export const rfqStatuses: Record<RfqStatus, { label: string; tone: BadgeTone }> = {
  open: { label: "Open", tone: "red" },
  matching: { label: "Matching suppliers", tone: "amber" },
  quoted: { label: "Quotes received", tone: "green" },
  closed: { label: "Closed", tone: "neutral" },
};

export const productStatuses: Record<ProductStatus, { label: string; tone: BadgeTone }> = {
  published: { label: "Published", tone: "green" },
  pending: { label: "Awaiting review", tone: "amber" },
  draft: { label: "Draft", tone: "neutral" },
  rejected: { label: "Rejected", tone: "red" },
};

export const applicationStatuses: Record<ApplicationStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Awaiting review", tone: "amber" },
  approved: { label: "Approved", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
};

export function StatusBadge({ status }: { status: { label: string; tone: BadgeTone } }) {
  return <Badge tone={status.tone}>{status.label}</Badge>;
}

/** A row of choices that filters a list. The chosen one carries the current-place rule. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="scrollbar-none flex max-w-full gap-5 overflow-x-auto border-b border-line">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex min-h-control-md shrink-0 items-center gap-1.5 border-b-2 text-base font-medium whitespace-nowrap transition-colors",
            value === o.value ? "border-accent-500 text-ink" : "border-transparent text-grey-500 hover:border-line-strong hover:text-ink",
          )}
        >
          {o.label}
          {o.count !== undefined ? (
            <span className="tabular rounded-xs bg-grey-100 px-1.5 text-xs text-grey-700">{o.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
