import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductListing } from "@/components/products/product-listing";
import { PageSkeleton } from "@/components/ui/page-skeleton";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse sample products from Bangladeshi suppliers by category, location and minimum order quantity.",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading products" />}>
      <ProductListing />
    </Suspense>
  );
}
