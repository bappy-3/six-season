import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "inverse";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-sm border font-semibold whitespace-nowrap transition-[color,background-color,border-color,translate] duration-200 select-none active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0";

const variants: Record<ButtonVariant, string> = {
  primary: "border-green-700 bg-green-700 text-white hover:border-green-900 hover:bg-green-900",
  secondary: "border-green-100 bg-green-50 text-green-800 hover:border-green-200 hover:bg-green-100",
  outline: "border-grey-300 bg-white text-ink hover:border-grey-400 hover:bg-grey-50",
  ghost: "border-transparent bg-transparent text-grey-700 hover:bg-grey-100 hover:text-ink",
  danger: "border-red-200 bg-white text-red-700 hover:border-red-700 hover:bg-red-50",
  inverse: "border-white bg-white text-green-900 hover:bg-green-50",
};

/* Small buttons grow to a 40px touch target on narrow screens. */
const sizes: Record<ButtonSize, string> = {
  sm: "min-h-10 px-3 text-sm sm:min-h-9",
  md: "min-h-11 px-4 text-base",
  lg: "min-h-12 px-6 text-base",
};

export function buttonStyles(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonStyles(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonStyles(variant, size, className)} {...props} />;
}
