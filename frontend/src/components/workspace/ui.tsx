import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { ApplicationStatus, InquiryStatus, ProductStatus, RfqStatus } from "@/data/types";
import { cn } from "@/lib/cn";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  /** Actions for the page. */
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-grey-600">{description}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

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
    <section aria-label={title} className={cn("min-w-0 rounded-md border border-grey-200 bg-white", className)}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-grey-200 px-4 py-2">
        <h2 className="text-md font-bold">{title}</h2>
        {action ? (
          <Link href={action.href} className="py-1 text-sm font-semibold whitespace-nowrap text-green-700 hover:underline">
            {action.label}
          </Link>
        ) : null}
      </div>
      <div className={flush ? undefined : "p-4"}>{children}</div>
    </section>
  );
}

export function StatTile({
  label,
  value,
  hint,
  href,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  hint?: string;
  href: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full min-w-0 flex-col rounded-md border border-grey-200 bg-white p-4 transition-colors hover:border-green-700"
    >
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold text-grey-600">{label}</span>
        <Icon className="size-5 shrink-0 text-grey-400 group-hover:text-green-700" aria-hidden="true" />
      </span>
      <span className="tabular mt-2 text-2xl font-extrabold [font-stretch:112%] sm:text-3xl">{value}</span>
      {hint ? <span className="mt-1 text-sm text-grey-500">{hint}</span> : null}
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

/** A segmented control for filtering a list by status. */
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
    <div role="group" aria-label={label} className="scrollbar-none flex max-w-full gap-1 overflow-x-auto">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex min-h-10 shrink-0 items-center gap-1.5 rounded-sm border px-3 text-sm font-semibold sm:min-h-8",
            value === o.value ? "border-ink bg-ink text-white" : "border-grey-300 bg-white hover:bg-grey-50",
          )}
        >
          {o.label}
          {o.count !== undefined ? <span className="tabular opacity-70">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
