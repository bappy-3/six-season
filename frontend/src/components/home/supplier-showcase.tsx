"use client";

import { SupplierCard } from "@/components/market/supplier-card";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";
import { Section } from "./section";

const showcased = ["sup-01", "sup-03", "sup-08"];

export function SupplierShowcase() {
  const products = usePublicProducts();
  const suppliers = usePublicSuppliers();
  const chosen = showcased.flatMap((id) => suppliers.find((s) => s.id === id) ?? []);
  // If a showcased supplier has been suspended in the admin demo, fill the gap.
  const fill = suppliers.filter((s) => s.status === "demo-verified" && !showcased.includes(s.id));
  const shown = [...chosen, ...fill].slice(0, 3);

  return (
    <Section
      id="suppliers-title"
      title="Meet the suppliers"
      description="Company profiles show production capacity, export markets and quality steps. These companies are fictional examples."
      link={{ label: "View all suppliers", href: "/suppliers" }}
      tone="mist"
    >
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((supplier) => (
          <li key={supplier.id} className="md:last:odd:col-span-2 lg:last:odd:col-span-1">
            <SupplierCard supplier={supplier} products={products.filter((p) => p.supplierId === supplier.id)} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
