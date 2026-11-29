import type { Metadata } from "next";
import { SupplierVerification } from "@/components/supplier/verification";

export const metadata: Metadata = { title: "Verification" };

export default function SupplierVerificationPage() {
  return <SupplierVerification />;
}
