import type { Metadata } from "next";
import { Suspense } from "react";
import { RfqFlow } from "@/components/forms/rfq-flow";
import { PageHeader } from "@/components/ui/page-header";
import { PageSkeleton } from "@/components/ui/page-skeleton";

export const metadata: Metadata = {
  title: "Request for quotation",
  description: "Describe what you need and request quotations from sample Bangladeshi suppliers.",
};

export default function RfqPage() {
  return (
    <div className="container-page py-6 pb-16 lg:py-8 lg:pb-20">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Request for quotation" }]}
        title="Request for quotation"
        description="Tell suppliers what you need once, then compare their price, lead time and terms."
      />
      <Suspense fallback={<PageSkeleton label="Loading request form" />}>
        <RfqFlow />
      </Suspense>
    </div>
  );
}
