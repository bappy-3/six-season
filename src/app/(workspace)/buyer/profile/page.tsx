import type { Metadata } from "next";
import { BuyerProfileView } from "@/components/buyer/profile";

export const metadata: Metadata = { title: "Company profile" };

export default function BuyerProfilePage() {
  return <BuyerProfileView />;
}
