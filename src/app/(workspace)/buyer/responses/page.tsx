import type { Metadata } from "next";
import { BuyerResponses } from "@/components/buyer/responses";

export const metadata: Metadata = { title: "Supplier responses" };

export default function BuyerResponsesPage() {
  return <BuyerResponses />;
}
