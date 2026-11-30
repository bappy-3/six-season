import { AudienceCta } from "@/components/home/audience-cta";
import { Destinations } from "@/components/home/destinations";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Hero } from "@/components/home/hero";
import { IndustryFloors } from "@/components/home/industry-floors";
import { RfqSteps } from "@/components/home/rfq-steps";
import { SupplierShowcase } from "@/components/home/supplier-showcase";
import { WhyChoose } from "@/components/home/why-choose";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <IndustryFloors />
      <SupplierShowcase />
      <RfqSteps />
      <Destinations />
      <WhyChoose />
      <AudienceCta />
    </>
  );
}
