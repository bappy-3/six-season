import { cn } from "@/lib/cn";

/** A typographic stand-in for a company logo. */
export function SupplierMonogram({
  name,
  inverse,
  className,
}: {
  name: string;
  /** White tile for dark surfaces. */
  inverse?: boolean;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  const tone = inverse ? "bg-white text-green-900" : "bg-green-800 text-white";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-sm text-md font-semibold tracking-wide",
        tone,
        className,
      )}
    >
      {initials}
    </span>
  );
}
