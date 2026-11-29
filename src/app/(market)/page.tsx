import { AudienceCta } from "@/components/home/audience-cta";
import { CategoryDirectory } from "@/components/home/category-directory";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Hero } from "@/components/home/hero";
import { QuickRfq } from "@/components/home/quick-rfq";
import { SupplierShowcase } from "@/components/home/supplier-showcase";
import { TrustSection } from "@/components/home/trust-section";
import { WhyBangladesh } from "@/components/home/why-bangladesh";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <QuickRfq />
      <SupplierShowcase />
      <CategoryDirectory />
      <WhyBangladesh />
      <TrustSection />
      <AudienceCta />
    </>
  );
}
