import type { Metadata } from "next";
import { Suspense } from "react";
import { RfqFlow } from "@/components/forms/rfq-flow";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageSkeleton } from "@/components/ui/page-skeleton";

export const metadata: Metadata = {
  title: "Request for quotation",
  description: "Describe what you need and request quotations from sample Bangladeshi suppliers.",
};

export default function RfqPage() {
  return (
    <div className="container-page py-5 lg:py-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Request for quotation" }]} />
      <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Request for quotation</h1>
      <p className="mt-1 mb-6 max-w-2xl text-grey-600">
        Tell suppliers what you need once, then compare their price, lead time and terms.
      </p>
      <Suspense fallback={<PageSkeleton label="Loading request form" />}>
        <RfqFlow />
      </Suspense>
    </div>
  );
}
