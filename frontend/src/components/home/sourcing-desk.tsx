"use client";

import { Factory, FileText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { destinationCountries } from "@/data/countries";
import { quantityUnits } from "@/data/units";
import { cn } from "@/lib/cn";

const accounts = [
  { href: "/buyer", icon: FileText, title: "Track your requests", detail: "Quotes and replies in the buyer center" },
  { href: "/supplier/register", icon: Factory, title: "Register as a supplier", detail: "List your factory and products" },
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
    <div className={cn("flex flex-col gap-3 lg:max-xl:grid lg:max-xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]", className)}>
      <form onSubmit={submit} noValidate className="flex-1 rounded-md border border-t-4 border-grey-200 border-t-red-700 bg-white p-4">
        <h2 className="text-lg font-bold">Request a quotation</h2>
        <p className="mt-0.5 text-sm text-grey-600">Say what you need and let suppliers price it.</p>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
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
        <Button type="submit" className="mt-3 w-full">
          Continue request
        </Button>
      </form>

      <ul className="flex flex-col justify-center rounded-md border border-grey-200 bg-white">
        {accounts.map(({ href, icon: Icon, title, detail }) => (
          <li key={href} className="border-b border-grey-100 last:border-0 lg:max-xl:flex-1">
            <Link href={href} className="group flex h-full items-center gap-3 px-4 py-3 hover:bg-grey-50">
              <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-green-50 text-green-700">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold group-hover:text-green-700">{title}</span>
                <span className="block text-xs text-grey-500">{detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
