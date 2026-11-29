import type { Metadata } from "next";
import { Suspense } from "react";
import { InquiryWorkspace } from "@/components/workspace/inquiry-workspace";
import { PageHeader } from "@/components/workspace/ui";

export const metadata: Metadata = { title: "Buyer inquiries" };

export default function SupplierInquiriesPage() {
  return (
    <>
      <PageHeader title="Buyer inquiries" description="Reply to buyers and track each conversation." />
      <Suspense fallback={<p role="status">Loading</p>}>
        <InquiryWorkspace side="supplier" />
      </Suspense>
    </>
  );
}
