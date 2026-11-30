import { Check } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { img } from "@/data/categories";

const panels = [
  {
    id: "supplier-cta",
    title: "Manufacturers and exporters",
    lead: "Present your factory to international buyers.",
    points: ["Company profile with capacity and export markets", "Product listings with MOQ and lead time", "Buyer inquiries in one place"],
    primary: { label: "Register your company", href: "/supplier/register" },
    secondary: { label: "Open supplier center", href: "/supplier" },
    image: img("scene-loom"),
    tick: "text-green-700",
    variant: "secondary" as const,
  },
  {
    id: "buyer-cta",
    title: "Importers and sourcing teams",
    lead: "Shortlist suppliers and keep every quotation together.",
    points: ["Save products and compare terms", "Send inquiries and follow replies", "Post requests and review supplier quotes"],
    primary: { label: "Open buyer center", href: "/buyer" },
    secondary: { label: "Post an inquiry", href: "/rfq" },
    image: img("scene-port-3"),
    tick: "text-red-700",
    variant: "primary" as const,
  },
];

/** Company introduction followed by the two ways in. */
export function AudienceCta() {
  return (
    <section aria-labelledby="company-title" className="border-t border-grey-200 bg-grey-50 py-10 lg:py-14">
      <div className="container-page">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
          <h2 id="company-title" className="text-2xl leading-tight font-extrabold sm:text-3xl">
            Connecting Bangladeshi manufacturers to global markets
          </h2>
          <div>
            <p className="max-w-xl text-md text-grey-600">
              Made in Six Season is a Bangladesh-based trading and sourcing marketplace. It brings products from
              manufacturers and small businesses across the country into one place where international buyers can find
              them.
            </p>
            <p className="mt-2 text-md font-bold">Discover. Source. Connect. Export.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {panels.map((panel) => (
            <section
              key={panel.id}
              aria-labelledby={panel.id}
              className="flex flex-col overflow-hidden rounded-md border border-grey-200 bg-white"
            >
              <div className="relative aspect-3/1 bg-grey-100">
                <Image src={panel.image} alt="" fill sizes="(min-width: 48rem) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 id={panel.id} className="text-xl font-bold">
                  {panel.title}
                </h3>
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
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
