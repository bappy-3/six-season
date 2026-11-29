import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const panels = [
  {
    id: "supplier-cta",
    title: "Manufacturers and exporters",
    lead: "Present your factory to international buyers.",
    points: ["Company profile with capacity and export markets", "Product listings with MOQ and lead time", "Buyer inquiries in one place"],
    primary: { label: "Register your company", href: "/supplier/register" },
    secondary: { label: "Open supplier center", href: "/supplier" },
    accent: "border-t-green-700",
    tick: "text-green-700",
    variant: "secondary" as const,
  },
  {
    id: "buyer-cta",
    title: "Importers and sourcing teams",
    lead: "Shortlist suppliers and keep every quotation together.",
    points: ["Save products and compare terms", "Send inquiries and follow replies", "Post requests and review supplier quotes"],
    primary: { label: "Open buyer center", href: "/buyer" },
    secondary: { label: "Browse products", href: "/products" },
    accent: "border-t-red-700",
    tick: "text-red-700",
    variant: "primary" as const,
  },
];

export function AudienceCta() {
  return (
    <div className="container-page grid gap-4 py-10 md:grid-cols-2 lg:py-14">
      {panels.map((panel) => (
        <section
          key={panel.id}
          aria-labelledby={panel.id}
          className={`flex flex-col rounded-md border border-t-4 border-grey-200 p-5 sm:p-7 ${panel.accent}`}
        >
          <h2 id={panel.id} className="text-xl font-bold">
            {panel.title}
          </h2>
          <p className="mt-1 text-md text-grey-600">{panel.lead}</p>
          <ul className="mt-4 mb-6 flex flex-col gap-2">
            {panel.points.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <Check className={`mt-0.5 size-4.5 shrink-0 ${panel.tick}`} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-2">
            <ButtonLink href={panel.primary.href} variant={panel.variant}>
              {panel.primary.label}
            </ButtonLink>
            <ButtonLink href={panel.secondary.href} variant="outline">
              {panel.secondary.label}
            </ButtonLink>
          </div>
        </section>
      ))}
    </div>
  );
}
