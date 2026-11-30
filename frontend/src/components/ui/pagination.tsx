import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

const cell =
  "grid h-11 min-w-11 place-items-center rounded-sm border px-3 font-semibold transition-colors sm:h-10 sm:min-w-10";

export function Pagination({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  const arrow = cn(cell, "border-grey-300 bg-white hover:bg-grey-50 disabled:cursor-not-allowed disabled:opacity-40");
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" className={arrow} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft className="size-4.5" aria-hidden="true" />
      </button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? "page" : undefined}
          aria-label={`Page ${n}`}
          className={cn(
            cell,
            "tabular",
            n === page ? "border-accent-500 bg-accent-500 text-white" : "border-grey-300 bg-white hover:bg-grey-50",
          )}
        >
          {n}
        </button>
      ))}
      <button type="button" className={arrow} disabled={page === pageCount} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight className="size-4.5" aria-hidden="true" />
      </button>
    </nav>
  );
}
