"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { destinationCountries } from "@/data/countries";
import { quantityUnits } from "@/data/units";
import { cn } from "@/lib/cn";

const accounts = [
  { href: "/buyer", title: "Track your requests", detail: "Quotes and replies in the buyer center" },
  { href: "/supplier/register", title: "Register as a supplier", detail: "List your factory and products" },
];

/** Quick request for quotation beside the hero, with the two account entry points. */
export function SourcingDesk({ className }: { className?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<string>("piece");
  const [destination, setDestination] = useState("");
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
    if (destination) params.set("destination", destination);
    router.push(`/rfq?${params}`);
  }

  return (
    <div className={cn("flex min-w-0 flex-col gap-3 lg:max-xl:grid lg:max-xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]", className)}>
      <form onSubmit={submit} noValidate className="rounded-lg bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Request a quotation</h2>
        <p className="mt-1 text-sm text-grey-500">Say what you need and let suppliers price it.</p>
        <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3.5">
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
          <Field label="Destination country" className="col-span-2">
            {(c) => (
              <Select {...c} value={destination} onChange={(e) => setDestination(e.target.value)}>
                <option value="">Choose later</option>
                {destinationCountries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Button type="submit" variant="accent" size="lg" className="mt-5 w-full">
          Continue request
        </Button>
      </form>

      <ul className="flex flex-col justify-end lg:max-xl:justify-center xl:mt-auto">
        {accounts.map(({ href, title, detail }) => (
          <li key={href} className="border-t border-grey-200 first:border-t-0">
            <Link
              href={href}
              className="group flex min-h-16 items-center gap-3 rounded-sm px-5 py-2 transition-colors hover:bg-white sm:px-6"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold group-hover:text-green-700">{title}</span>
                <span className="block text-xs text-grey-500">{detail}</span>
              </span>
              <ChevronRight
                className="size-4 shrink-0 text-grey-400 transition-[translate,color] group-hover:translate-x-0.5 group-hover:text-accent-600"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
