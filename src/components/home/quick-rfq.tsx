"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { quantityUnits } from "@/data/units";

/* The steps happen in this order, so they are numbered. */
const steps = [
  { title: "Describe what you need", detail: "Product, quantity, destination and delivery date." },
  { title: "Suppliers respond", detail: "Matching suppliers reply with price, lead time and terms." },
  { title: "Compare and sample", detail: "Shortlist offers and ask for samples before ordering." },
  { title: "Agree terms directly", detail: "Confirm Incoterms, payment and inspection with the supplier." },
];

export function QuickRfq() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<string>("piece");
  const [errors, setErrors] = useState<{ name?: string; quantity?: string }>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 3) next.name = "Enter a product name of at least 3 characters.";
    if (quantity && !(Number(quantity) >= 1)) next.quantity = "Enter a quantity of 1 or more.";
    setErrors(next);
    if (next.name || next.quantity) {
      const first = next.name ? "name" : "quantity";
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const params = new URLSearchParams({ name: name.trim(), unit });
    if (quantity) params.set("quantity", quantity);
    router.push(`/rfq?${params}`);
  }

  return (
    <section aria-labelledby="rfq-title" className="bg-green-900 py-10 text-white lg:py-14">
      <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div>
          <h2 id="rfq-title" className="text-xl font-bold sm:text-2xl">
            Tell suppliers what you need
          </h2>
          <p className="mt-1.5 max-w-xl text-green-100">
            One request for quotation reaches the suppliers who make your product. This demonstration keeps your
            request in the browser.
          </p>
          <ol className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="tabular grid size-8 shrink-0 place-items-center rounded-full border border-green-300 font-bold text-green-100">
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
        <form onSubmit={submit} noValidate className="rounded-lg bg-white p-5 text-ink">
          <h3 className="text-lg font-bold">Start a request</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Product you are looking for" required error={errors.name} className="col-span-2">
              {(c) => (
                <Input {...c} name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Laminated jute bags" />
              )}
            </Field>
            <Field label="Quantity" error={errors.quantity}>
              {(c) => (
                <Input
                  {...c}
                  name="quantity"
                  inputMode="numeric"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value.replace(/[^\d]/g, ""))}
                  placeholder="5000"
                />
              )}
            </Field>
            <Field label="Unit">
              {(c) => (
                <Select {...c} value={unit} onChange={(e) => setUnit(e.target.value)}>
                  {quantityUnits.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
          <Button type="submit" size="lg" className="mt-4 w-full">
            Continue request
          </Button>
        </form>
      </div>
    </section>
  );
}
