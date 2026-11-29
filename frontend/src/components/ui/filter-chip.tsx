import { X } from "lucide-react";

/** An applied filter that can be removed. */
export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-green-200 bg-green-50 pr-2 pl-3 text-sm font-semibold text-green-900 hover:border-green-700 sm:min-h-8"
    >
      {label}
      <X className="size-3.5" aria-hidden="true" />
      <span className="sr-only">Remove filter</span>
    </button>
  );
}
