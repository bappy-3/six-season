import type { Metadata } from "next";
import { SupplierLeads } from "@/components/supplier/leads";

export const metadata: Metadata = { title: "Leads" };

export default function SupplierLeadsPage() {
  return <SupplierLeads />;
}
