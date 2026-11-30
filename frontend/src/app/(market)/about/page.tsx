import type { Metadata } from "next";
import Image from "next/image";
import { Section } from "@/components/home/section";
import { verificationChecks } from "@/components/home/verification-checks";
import { WhyBangladesh } from "@/components/home/why-bangladesh";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { img } from "@/data/categories";
import { photoCredits } from "@/data/photo-credits";

export const metadata: Metadata = {
  title: "About",
  description: "What Made in Six Season is, who it serves and what is simulated in this demonstration.",
};

const audiences = [
  {
    title: "For international buyers",
    text: "A single place to discover Bangladeshi suppliers, compare minimum order quantities and indicative prices, and request quotations.",
  },
  {
    title: "For Bangladeshi manufacturers",
    text: "A structured company profile and product catalogue that answers the questions export buyers ask first.",
  },
  {
    title: "For the marketplace team",
    text: "Tools to review supplier applications, moderate listings and route requests for quotation.",
  },
];

const demoScope = [
  ["Browsing, search and filters", "Working, on sample data"],
  ["Saved products, inquiries and requests", "Saved in this browser only"],
  ["Supplier registration and listings", "Simulated; nothing is submitted"],
  ["Supplier verification", "Illustrative statuses; no checks performed"],
  ["Accounts, payments and messaging", "Not part of this demonstration"],
] as const;

export default function AboutPage() {
  return (
    <>
      <div className="border-b border-grey-200 bg-grey-50">
        <div className="container-page grid gap-8 py-8 lg:grid-cols-2 lg:items-center lg:py-12">
          <div>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">From Bangladesh to the world</h1>
            <p className="mt-4 max-w-xl text-md text-grey-600">
              Made in Six Season is a sourcing and export marketplace concept that connects Bangladeshi manufacturers
              with international buyers. The name refers to Bangladesh&rsquo;s six seasons.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/products" size="lg">
                Browse products
              </ButtonLink>
              <ButtonLink href="/supplier/register" variant="outline" size="lg">
                Register as a supplier
              </ButtonLink>
            </div>
          </div>
          <div className="relative aspect-3/2 overflow-hidden rounded-lg bg-grey-100">
            <Image
              src={img("scene-port-2")}
              alt="Container terminal seen from above"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 64rem) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <Section id="audiences-title" title="Who the platform serves">
        <ul className="grid gap-6 md:grid-cols-3">
          {audiences.map((a) => (
            <li key={a.title} className="border-t-2 border-green-700 pt-4">
              <h3 className="text-lg font-bold">{a.title}</h3>
              <p className="mt-1.5 text-grey-600">{a.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <WhyBangladesh />

      <Section id="checks-title" title="Planned supplier checks" description="Described to show the intended process. None has been carried out for the sample companies." tone="mist">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {verificationChecks.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="rounded-md border border-grey-200 bg-white p-4">
              <Icon className="size-6 text-green-700" aria-hidden="true" />
              <h3 className="mt-3 font-bold tracking-normal [font-stretch:100%]">{title}</h3>
              <p className="mt-0.5 text-sm text-grey-600">{detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="scope-title" title="What this demonstration does">
        <dl className="max-w-3xl divide-y divide-grey-200 border-y border-grey-200">
          {demoScope.map(([feature, state]) => (
            <div key={feature} className="grid gap-1 py-3 sm:grid-cols-2 sm:gap-6">
              <dt className="font-semibold">{feature}</dt>
              <dd className="text-grey-600">{state}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        id="photo-credits"
        title="Photo credits"
        description="Photographs of Bangladesh from Wikimedia Commons, cropped and resized. They illustrate places and do not show the sample companies."
        tone="mist"
      >
        <ul className="max-w-3xl divide-y divide-grey-200 border-y border-grey-200 text-sm">
          {photoCredits.map((credit) => (
            <li key={credit.file} className="py-2">
              <a href={credit.source} className="font-semibold underline underline-offset-2 hover:text-green-700">
                {credit.title}
              </a>{" "}
              by {credit.author},{" "}
              {credit.licenceUrl ? (
                <a href={credit.licenceUrl} className="underline underline-offset-2 hover:text-green-700">
                  {credit.licence}
                </a>
              ) : (
                credit.licence
              )}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
