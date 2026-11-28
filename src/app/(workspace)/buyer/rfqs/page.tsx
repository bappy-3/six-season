import type { Metadata } from "next";
import { Suspense } from "react";
import { BuyerRfqs } from "@/components/buyer/rfqs";

export const metadata: Metadata = { title: "RFQs" };

export default function BuyerRfqsPage() {
  return (
    <Suspense fallback={<p role="status">Loading</p>}>
      <BuyerRfqs />
    </Suspense>
  );
}
