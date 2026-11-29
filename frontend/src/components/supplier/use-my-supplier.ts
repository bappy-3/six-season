"use client";

import { demoSupplierId } from "@/data/activity";
import type { Supplier } from "@/data/types";
import { useAllSuppliers } from "@/lib/demo-store";

/** The company whose workspace the supplier center shows. */
export function useMySupplier(): Supplier {
  return useAllSuppliers().find((s) => s.id === demoSupplierId)!;
}
