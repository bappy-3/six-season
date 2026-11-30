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
    variant: "primary" as const,
  },
];

/** Company introduction followed by the two ways in. */
export function AudienceCta() {
  return (
    <section aria-labelledby="company-title" className="bg-grey-50 py-12 sm:py-16 lg:py-24">
      <div className="container-page">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
          <h2 id="company-title" className="text-2xl leading-tight font-semibold tracking-[-0.028em] sm:text-3xl">
            Connecting Bangladeshi manufacturers to global markets
          </h2>
          <div>
            <p className="max-w-xl text-md text-grey-500">
              Made in Six Season is a Bangladesh-based trading and sourcing marketplace. It brings products from
              manufacturers and small businesses across the country into one place where international buyers can find
              them.
            </p>
            <p className="mt-4 font-display text-lg font-semibold text-accent-700">Discover. Source. Connect. Export.</p>
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-14 lg:gap-7">
          {panels.map((panel) => (
            <section
              key={panel.id}
              aria-labelledby={panel.id}
              className="flex flex-col overflow-hidden rounded-lg bg-white"
            >
              <div className="relative aspect-5/2 bg-grey-100">
                <Image src={panel.image} alt="" fill sizes="(min-width: 48rem) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <h3 id={panel.id} className="text-xl font-semibold">
                  {panel.title}
                </h3>
                <p className="mt-1.5 text-md text-grey-500">{panel.lead}</p>
                <ul className="mt-5 mb-8 divide-y divide-grey-100">
                  {panel.points.map((point) => (
                    <li key={point} className="py-2.5 text-grey-700">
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
