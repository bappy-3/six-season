import type { Metadata } from "next";
import { SavedProducts } from "@/components/buyer/saved-products";

export const metadata: Metadata = { title: "Saved products" };

export default function BuyerSavedProductsPage() {
  return <SavedProducts />;
}
