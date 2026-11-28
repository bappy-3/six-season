import type { Metadata } from "next";
import { SupplierCompany } from "@/components/supplier/company";

export const metadata: Metadata = { title: "Company profile" };

export default function SupplierCompanyPage() {
  return <SupplierCompany />;
}
