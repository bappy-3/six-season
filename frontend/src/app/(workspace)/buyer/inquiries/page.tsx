import type { Metadata } from "next";
import { Suspense } from "react";
import { InquiryWorkspace } from "@/components/workspace/inquiry-workspace";
import { PageHeader } from "@/components/workspace/ui";

export const metadata: Metadata = { title: "Inquiries" };

export default function BuyerInquiriesPage() {
  return (
    <>
      <PageHeader title="Inquiries" description="Your conversations with suppliers." />
      <Suspense fallback={<p role="status">Loading</p>}>
        <InquiryWorkspace side="buyer" />
      </Suspense>
    </>
  );
}
