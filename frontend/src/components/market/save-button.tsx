"use client";

import { Heart } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { demoActions, useDemoState } from "@/lib/demo-store";

export function SaveButton({
  productId,
  productName,
  variant = "icon",
  className,
}: {
  productId: string;
  productName: string;
  variant?: "icon" | "labelled";
  className?: string;
}) {
  const saved = useDemoState().savedIds.includes(productId);
  const toast = useToast();

  function toggle() {
    demoActions.toggleSaved(productId);
    toast(
      saved
        ? { title: "Removed from saved products", description: productName, tone: "info" }
        : {
            title: "Saved",
            description: productName,
            action: { label: "View saved products", href: "/buyer/saved-products" },
          },
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={variant === "icon" ? `Save ${productName}` : undefined}
      title={saved ? "Remove from saved products" : "Save product"}
      className={cn(
        variant === "icon"
          ? "grid size-10 place-items-center rounded-full border border-grey-200 bg-white text-grey-600 transition-colors hover:border-red-700 hover:text-red-700 sm:size-9"
          : "inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-grey-300 bg-white px-4 font-semibold transition-colors hover:border-grey-400 hover:bg-grey-50",
        className,
      )}
    >
      <Heart className={cn("size-4.5", saved && "fill-red-700 text-red-700")} aria-hidden="true" />
      {variant === "labelled" ? (saved ? "Saved" : "Save product") : null}
    </button>
  );
}
