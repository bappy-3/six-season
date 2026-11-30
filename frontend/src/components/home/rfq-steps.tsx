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
    <section aria-labelledby="rfq-title" data-surface="dark" className="bg-green-900 py-12 text-white sm:py-16 lg:py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="rfq-title" className="text-2xl font-semibold tracking-[-0.026em] sm:text-3xl">
              Tell suppliers what you need
            </h2>
            <p className="mt-3 max-w-xl text-md text-green-100">
              One request for quotation reaches the suppliers who make your product. This demonstration keeps your
              request in the browser.
            </p>
          </div>
          <ButtonLink href="/rfq" size="lg" variant="inverse" className="max-sm:w-full">
            Post a request for quotation
          </ButtonLink>
        </div>
        <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-white/20 pt-6">
              <span className="tabular grid size-10 place-items-center rounded-full border border-accent-300 font-display text-md font-semibold text-accent-100">
                {i + 1}
              </span>
              <div>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-base text-green-200">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
