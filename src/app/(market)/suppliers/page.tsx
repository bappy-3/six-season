import type { Metadata } from "next";
import { Suspense } from "react";
import { SupplierDirectory } from "@/components/suppliers/supplier-directory";
import { PageSkeleton } from "@/components/ui/page-skeleton";

export const metadata: Metadata = {
  title: "Suppliers",
  description: "Find sample Bangladeshi manufacturers and trading companies by industry, city and capability.",
};

export default function SuppliersPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading suppliers" />}>
      <SupplierDirectory />
    </Suspense>
  );
}
