import type { Metadata } from "next";
import { AdminRfqs } from "@/components/admin/rfqs";

export const metadata: Metadata = { title: "RFQ management" };

export default function AdminRfqsPage() {
  return <AdminRfqs />;
}
