import Link from "next/link";
import { cn } from "@/lib/cn";

const CENTER = 20;
const OUTER = 19;
const INNER = 13.5;
const GAP = 9;

function point(radius: number, degrees: number) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return `${(CENTER + radius * Math.cos(radians)).toFixed(2)} ${(CENTER + radius * Math.sin(radians)).toFixed(2)}`;
}

/** Six ring segments, one for each season, around a solid disc. */
const segments = Array.from({ length: 6 }, (_, i) => {
  const start = i * 60 + GAP / 2;
  const end = (i + 1) * 60 - GAP / 2;
  return `M ${point(OUTER, start)} A ${OUTER} ${OUTER} 0 0 1 ${point(OUTER, end)} L ${point(INNER, end)} A ${INNER} ${INNER} 0 0 0 ${point(INNER, start)} Z`;
});

export function SeasonMark({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-10", className)} aria-hidden="true" focusable="false">
      {segments.map((d) => (
        <path key={d} d={d} className={inverse ? "fill-white" : "fill-green-700"} />
      ))}
      <circle cx={CENTER} cy={CENTER} r="9" className={inverse ? "fill-red-600" : "fill-red-700"} />
    </svg>
  );
}

export function Logo({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      className={cn("flex shrink-0 items-center gap-2.5 rounded-sm", className)}
      aria-label="Made in Six Season, home"
    >
      <SeasonMark inverse={inverse} className="size-9 sm:size-10" />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span
          className={cn(
            "text-[0.625rem] font-semibold tracking-[0.24em] sm:text-[0.6875rem]",
            inverse ? "text-green-200" : "text-green-700",
          )}
        >
          MADE IN
        </span>
        <span
          className={cn(
            "mt-1 text-[1.0625rem] font-extrabold tracking-tight [font-stretch:116%] sm:text-xl",
            inverse ? "text-white" : "text-ink",
          )}
        >
          SIX SEASON
        </span>
      </span>
    </Link>
  );
}
