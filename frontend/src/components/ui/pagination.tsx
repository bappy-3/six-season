import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

const cell =
  "grid h-control-md min-w-11 place-items-center rounded-sm px-3 font-semibold transition-colors sm:h-control-sm sm:min-w-9";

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
  const arrow = cn(cell, "text-grey-700 hover:bg-grey-100 disabled:cursor-not-allowed disabled:opacity-40");
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" className={arrow} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft className="size-4" aria-hidden="true" />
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
            n === page ? "bg-accent-500 text-white" : "text-grey-700 hover:bg-grey-100",
          )}
        >
          {n}
        </button>
      ))}
      <button type="button" className={arrow} disabled={page === pageCount} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
