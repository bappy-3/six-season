import { X } from "lucide-react";

/** An applied filter that can be removed. */
export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="group inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-green-50 pr-2 pl-3 text-sm font-medium text-green-900 transition-colors hover:bg-green-100 sm:min-h-control-sm"
    >
      {label}
      <X className="size-icon-sm text-green-700 group-hover:text-accent-600" aria-hidden="true" />
      <span className="sr-only">Remove filter</span>
    </button>
  );
}
