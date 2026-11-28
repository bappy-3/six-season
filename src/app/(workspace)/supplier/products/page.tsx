import type { Metadata } from "next";
import { Suspense } from "react";
import { SupplierProducts } from "@/components/supplier/products";

export const metadata: Metadata = { title: "Products" };

export default function SupplierProductsPage() {
  return (
    <Suspense fallback={<p role="status">Loading</p>}>
      <SupplierProducts />
    </Suspense>
  );
}
