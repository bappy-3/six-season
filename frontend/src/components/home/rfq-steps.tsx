import { ButtonLink } from "@/components/ui/button";

/* The steps happen in this order, so they are numbered. */
const steps = [
  { title: "Describe what you need", detail: "Product, quantity, destination and delivery date." },
  { title: "Suppliers respond", detail: "Matching suppliers reply with price, lead time and terms." },
  { title: "Compare and sample", detail: "Shortlist offers and ask for samples before ordering." },
  { title: "Agree terms directly", detail: "Confirm Incoterms, payment and inspection with the supplier." },
];

export function RfqSteps() {
  return (
    <section aria-labelledby="rfq-title" data-surface="dark" className="bg-green-900 py-10 text-white lg:py-12">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="rfq-title" className="text-xl font-bold sm:text-2xl">
              Tell suppliers what you need
            </h2>
            <p className="mt-1.5 max-w-xl text-green-100">
              One request for quotation reaches the suppliers who make your product. This demonstration keeps your
              request in the browser.
            </p>
          </div>
          <ButtonLink href="/rfq" size="lg" variant="inverse" className="max-sm:w-full">
            Post a request for quotation
          </ButtonLink>
        </div>
        <ol className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-3 border-t border-white/25 pt-4">
              <span className="tabular grid size-8 shrink-0 place-items-center rounded-full bg-white font-bold text-green-900">
                {i + 1}
              </span>
              <div>
                <h3 className="font-bold tracking-normal [font-stretch:100%]">{step.title}</h3>
                <p className="text-sm text-green-100">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
