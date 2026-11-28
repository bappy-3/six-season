import type { Metadata } from "next";
import { ProductDetail } from "@/components/products/product-detail";
import { products } from "@/data/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  // Listings created in the supplier center exist only in the visitor's browser.
  if (!product) return { title: "Product listing" };
  return { title: product.name, description: product.summary };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  return <ProductDetail key={slug} slug={slug} />;
}
