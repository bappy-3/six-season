import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminProducts } from "@/components/admin/products";

export const metadata: Metadata = { title: "Product moderation" };

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<p role="status">Loading</p>}>
      <AdminProducts />
    </Suspense>
  );
}
