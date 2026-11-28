import { cn } from "@/lib/cn";

/** A typographic stand-in for a company logo. */
export function SupplierMonogram({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  const tone = name.charCodeAt(0) % 2 === 0 ? "bg-green-800" : "bg-red-800";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-sm text-md font-bold tracking-wide text-white [font-stretch:112%]",
        tone,
        className,
      )}
    >
      {initials}
    </span>
  );
}
