import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SupplierProfile } from "@/components/suppliers/supplier-profile";
import { suppliers } from "@/data/suppliers";

export const dynamicParams = false;

export function generateStaticParams() {
  return suppliers.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/suppliers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const supplier = suppliers.find((s) => s.slug === slug);
  return supplier
    ? { title: supplier.name, description: `${supplier.tagline} Fictional sample supplier profile.` }
    : {};
}

export default async function SupplierPage({ params }: PageProps<"/suppliers/[slug]">) {
  const { slug } = await params;
  if (!suppliers.some((s) => s.slug === slug)) notFound();
  return <SupplierProfile key={slug} slug={slug} />;
}
