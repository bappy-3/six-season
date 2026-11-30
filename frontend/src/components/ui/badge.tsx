import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "green" | "red" | "amber" | "dark";

/* Tinted, without outlines: the tint and the words carry the status. */
const tones: Record<BadgeTone, string> = {
  neutral: "bg-grey-100 text-grey-700",
  green: "bg-green-50 text-green-800",
  red: "bg-danger-50 text-danger-800",
  amber: "bg-amber-50 text-amber-800",
  dark: "bg-ink text-white",
};

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-medium whitespace-nowrap [&_svg]:size-icon-sm [&_svg]:shrink-0",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
