import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "green" | "red" | "amber" | "dark";

const tones: Record<BadgeTone, string> = {
  neutral: "border-grey-200 bg-grey-50 text-grey-600",
  green: "border-green-200 bg-green-50 text-green-800",
  red: "border-danger-200 bg-danger-50 text-danger-800",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  dark: "border-ink bg-ink text-white",
};

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
