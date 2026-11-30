"use client";

import { FileText, PackageSearch, Send } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo, SeasonMark } from "@/components/brand/logo";
import { ProductCard } from "@/components/market/product-card";
import { VerificationBadge } from "@/components/market/status-badge";
import { SupplierCard } from "@/components/market/supplier-card";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Checkbox, Field, Input, Radio, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";

const swatches = [
  { name: "Forest green", hex: "#075B46", className: "bg-green-700", use: "Brand and primary actions" },
  { name: "Deep green", hex: "#063B30", className: "bg-green-900", use: "Dark bands and footer" },
  { name: "Flag red", hex: "#D62839", className: "bg-accent-500", use: "Quotation action, current place, counts" },
  { name: "Charcoal", hex: "#17251F", className: "bg-ink", use: "Text" },
  { name: "Warm white", hex: "#F8F8F5", className: "bg-grey-50 border border-grey-200", use: "Page background" },
  { name: "Jute amber", hex: "#855709", className: "bg-amber-700", use: "Review notices" },
];

const typeScale = [
  { token: "type-display", className: "type-display", sample: "From Bangladesh to the world" },
  { token: "type-section", className: "type-section", sample: "Featured products" },
  { token: "type-page", className: "type-page", sample: "Requests for quotation" },
  { token: "type-heading", className: "type-heading", sample: "Company overview" },
  { token: "type-subheading", className: "type-subheading", sample: "Materials and customisation" },
  { token: "type-title", className: "type-title", sample: "Jute Shopping Bags" },
  { token: "type-lead", className: "type-lead", sample: "Compare terms and ask suppliers to quote." },
  { token: "body / 14", className: "text-base", sample: "Natural jute totes with cotton-wrapped handles." },
  { token: "meta / 12", className: "text-xs text-grey-500", sample: "Posted 27 Nov 2026" },
];

const buttonVariants: ButtonVariant[] = ["primary", "accent", "secondary", "outline", "ghost", "danger"];
const spacing = [1, 2, 3, 4, 6, 8, 12, 16];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-grey-200 py-8">
      <h2 className="type-heading">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function Showcase() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const toast = useToast();
  const products = usePublicProducts();
  const suppliers = usePublicSuppliers();
  const supplierOf = (id: string) => suppliers.find((s) => s.id === id);
  const first = products[0];

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Design system" }]} />
      <h1 className="mt-3 type-page">Design system</h1>
      <p className="mt-2 max-w-2xl text-grey-600">
        The shared tokens and components used across the marketplace and the buyer, supplier and admin workspaces.
      </p>

      <Section title="Brand">
        <div className="flex flex-wrap items-center gap-6">
          <Logo />
          <div className="rounded-md bg-green-900 p-4">
            <Logo inverse />
          </div>
          <SeasonMark className="size-20" />
        </div>
      </Section>

      <Section title="Colour">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {swatches.map((s) => (
            <li key={s.name}>
              <span className={`block h-16 rounded-md ${s.className}`} />
              <p className="mt-2 font-semibold">{s.name}</p>
              <p className="tabular text-xs text-grey-500">{s.hex}</p>
              <p className="text-xs text-grey-500">{s.use}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Typography">
        <ul className="flex flex-col gap-3">
          {typeScale.map((t) => (
            <li key={t.token} className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-baseline">
              <span className="tabular text-xs text-grey-500">{t.token}</span>
              <span className={t.className}>{t.sample}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Spacing">
        <ul className="flex flex-wrap items-end gap-5">
          {spacing.map((step) => (
            <li key={step} className="flex flex-col items-center gap-2">
              <span className="block bg-green-700" style={{ width: step * 4, height: step * 4 }} />
              <span className="tabular text-xs text-grey-500">{step * 4} px</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-col gap-4">
          {(["lg", "md", "sm"] as const).map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-3">
              {buttonVariants.map((variant) => (
                <Button key={variant} variant={variant} size={size}>
                  {variant === "danger" ? "Reject listing" : variant === "accent" ? "Request quote" : variant === "primary" ? "Save changes" : "View profile"}
                </Button>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled>Unavailable</Button>
            <Button
              variant="secondary"
              onClick={() => toast({ title: "Sample notification", description: "Actions confirm what happened." })}
            >
              <Send className="size-4" aria-hidden="true" />
              Show notification
            </Button>
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              <FileText className="size-4" aria-hidden="true" />
              Open dialog
            </Button>
          </div>
        </div>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Dialog"
          description="Closes with Escape, the close button or the backdrop."
          footer={<Button onClick={() => setDialogOpen(false)}>Done</Button>}
        >
          <p className="text-grey-700">Dialogs are used for short tasks that should not lose the page behind them.</p>
        </Dialog>
      </Section>

      <Section title="Inputs">
        <form className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
          <Field label="Product name" required>
            {(c) => <Input {...c} placeholder="Laminated jute bags" />}
          </Field>
          <Field label="Destination country">
            {(c) => (
              <Select {...c} defaultValue="">
                <option value="" disabled>
                  Select a country
                </option>
                <option>Netherlands</option>
                <option>Japan</option>
              </Select>
            )}
          </Field>
          <Field label="Quantity" error="Enter a quantity of 1 or more.">
            {(c) => <Input {...c} inputMode="numeric" defaultValue="0" />}
          </Field>
          <Field label="Target price" optional hint="Per unit, in US dollars.">
            {(c) => <Input {...c} inputMode="decimal" />}
          </Field>
          <Field label="Specifications" className="sm:col-span-2">
            {(c) => <Textarea {...c} placeholder="Material, size, weight, finish" />}
          </Field>
          <fieldset>
            <legend className="text-sm font-semibold text-grey-700">Supplier type</legend>
            <Checkbox label="Manufacturer" defaultChecked count={9} />
            <Checkbox label="Trading company" count={2} />
          </fieldset>
          <fieldset>
            <legend className="text-sm font-semibold text-grey-700">Incoterm</legend>
            <Radio name="incoterm" label="FOB" defaultChecked />
            <Radio name="incoterm" label="CIF" />
          </fieldset>
        </form>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <VerificationBadge status="demo-verified" />
          <VerificationBadge status="under-review" />
          <VerificationBadge status="unverified" />
          <VerificationBadge status="suspended" />
          <Badge tone="red">New</Badge>
          <Badge tone="dark">Sample data</Badge>
        </div>
      </Section>

      <Section title="Product cards">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {products
            .filter((p) => p.featured)
            .slice(0, 4)
            .map((p) => (
              <li key={p.id}>
                <ProductCard product={p} supplier={supplierOf(p.supplierId)} />
              </li>
            ))}
        </ul>
        {first ? <ProductCard product={first} supplier={supplierOf(first.supplierId)} layout="list" className="mt-4" /> : null}
      </Section>

      <Section title="Supplier cards">
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {suppliers.slice(0, 3).map((s) => (
            <li key={s.id}>
              <SupplierCard supplier={s} products={products.filter((p) => p.supplierId === s.id)} />
            </li>
          ))}
        </ul>
        {suppliers[7] ? (
          <SupplierCard
            supplier={suppliers[7]}
            products={products.filter((p) => p.supplierId === suppliers[7]!.id)}
            layout="row"
            className="mt-4"
          />
        ) : null}
      </Section>

      <Section title="Empty state">
        <EmptyState
          icon={PackageSearch}
          title="No products match these filters"
          description="Remove a filter or widen the minimum order quantity to see more listings."
        >
          <Button variant="outline">Clear all filters</Button>
        </EmptyState>
      </Section>
    </div>
  );
}
