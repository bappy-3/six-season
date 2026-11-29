import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminSuppliers } from "@/components/admin/suppliers";

export const metadata: Metadata = { title: "Suppliers" };

export default function AdminSuppliersPage() {
  return (
    <Suspense fallback={<p role="status">Loading</p>}>
      <AdminSuppliers />
    </Suspense>
  );
}
