"use client";

import { CircleCheck, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { destinationCountries } from "@/data/countries";
import type { BuyerProfile, Product, Supplier } from "@/data/types";
import { demoActions, useDemoState, useHydrated } from "@/lib/demo-store";
import { formatNumber, pluralUnit } from "@/lib/format";
import { useForm } from "@/lib/use-form";
import { all, email, minLength, optional, required, toNumber, wholeNumber } from "@/lib/validation";

interface InquiryFormProps {
  supplier: Supplier;
  /** The listing the buyer is asking about, when the form is on a product page. */
  product?: Product;
  /** Listings to choose from when the form is on a supplier profile. */
  products?: Product[];
}

export function InquiryForm(props: InquiryFormProps) {
  const { buyer } = useDemoState();
  const hydrated = useHydrated();
  // Remount once stored details are available so the form is prefilled from them.
  return <InquiryFields key={hydrated ? "client" : "server"} buyer={buyer} {...props} />;
}

function InquiryFields({ supplier, product, products = [], buyer }: InquiryFormProps & { buyer: BuyerProfile }) {
  const [sentId, setSentId] = useState<string>();
  const confirmation = useRef<HTMLDivElement>(null);

  const [form, formRef] = useForm(
    {
      productId: product?.id ?? "",
      quantity: product ? String(product.moq) : "",
      message: "",
      name: buyer.name,
      company: buyer.company,
      email: buyer.email,
      country: buyer.country,
    },
    {
      quantity: product
        ? all(
            required("Enter the quantity you need."),
            wholeNumber("Enter a whole number of 1 or more."),
          )
        : optional(wholeNumber("Enter a whole number of 1 or more.")),
      message: minLength(20, "Describe what you need in at least 20 characters."),
      name: required("Enter your name."),
      company: required("Enter your company name."),
      email: all(required("Enter your email address."), email),
      country: required("Select your country."),
    },
  );

  useEffect(() => {
    if (sentId) confirmation.current?.focus();
  }, [sentId]);

  const chosen = product ?? products.find((p) => p.id === form.values.productId);
  const unit = chosen?.unit;
  const quantity = toNumber(form.values.quantity);
  const belowMoq = chosen && quantity > 0 && quantity < chosen.moq;

  const submit = form.handleSubmit((values) => {
    const id = demoActions.addInquiry({
      supplierId: supplier.id,
      productId: chosen?.id,
      subject: chosen ? `Inquiry about ${chosen.name}` : `General inquiry to ${supplier.name}`,
      quantity: values.quantity ? toNumber(values.quantity) : undefined,
      unit: values.quantity ? unit : undefined,
      buyer: {
        name: values.name.trim(),
        company: values.company.trim(),
        email: values.email.trim(),
        country: values.country,
      },
      message: values.message.trim(),
    });
    setSentId(id);
  });

  if (sentId) {
    return (
      <div
        ref={confirmation}
        tabIndex={-1}
        className="rounded-md border border-green-200 bg-green-50 p-5 outline-none"
        role="status"
      >
        <CircleCheck className="size-8 text-green-700" aria-hidden="true" />
        <h3 className="mt-2 text-lg font-bold">Inquiry recorded</h3>
        <p className="mt-1 text-grey-700">
          Reference <strong className="tabular">{sentId}</strong>. This is a demonstration, so nothing was sent to{" "}
          {supplier.name}. The inquiry is saved in this browser and appears in the buyer and supplier centers.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <ButtonLink href={`/buyer/inquiries?id=${sentId}`} variant="secondary">
            View my inquiries
          </ButtonLink>
          <Button
            variant="outline"
            onClick={() => {
              form.reset({ ...form.values, message: "" });
              setSentId(undefined);
            }}
          >
            Write another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {!product && products.length > 0 ? (
        <Field label="Product" optional className="sm:col-span-2">
          {(c) => (
            <Select {...c} {...form.bind("productId")}>
              <option value="">General inquiry</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : null}
      <Field
        label={unit ? `Quantity (${pluralUnit(unit, 2)})` : "Quantity"}
        required={Boolean(product)}
        optional={!product}
        error={form.errors.quantity}
        hint={
          belowMoq
            ? `Below the minimum order of ${formatNumber(chosen.moq)}. The supplier may decline or price it differently.`
            : chosen
              ? `Minimum order: ${formatNumber(chosen.moq)} ${pluralUnit(chosen.unit, chosen.moq)}`
              : undefined
        }
      >
        {(c) => <Input {...c} {...form.bind("quantity")} inputMode="numeric" />}
      </Field>
      <Field label="Your country" required error={form.errors.country}>
        {(c) => (
          <Select {...c} {...form.bind("country")}>
            <option value="">Select a country</option>
            {destinationCountries.map((country) => (
              <option key={country}>{country}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Message to the supplier" required error={form.errors.message} className="sm:col-span-2">
        {(c) => (
          <Textarea
            {...c}
            {...form.bind("message")}
            rows={5}
            placeholder="Specifications, customisation, delivery date, Incoterm and any documents you need."
          />
        )}
      </Field>
      <Field label="Your name" required error={form.errors.name}>
        {(c) => <Input {...c} {...form.bind("name")} autoComplete="name" />}
      </Field>
      <Field label="Company" required error={form.errors.company}>
        {(c) => <Input {...c} {...form.bind("company")} autoComplete="organization" />}
      </Field>
      <Field label="Business email" required error={form.errors.email} className="sm:col-span-2">
        {(c) => <Input {...c} {...form.bind("email")} type="email" autoComplete="email" />}
      </Field>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
        <Button type="submit" size="lg" className="max-sm:w-full">
          <Send className="size-4.5" aria-hidden="true" />
          Send inquiry
        </Button>
        <p className="text-xs text-grey-500">Demonstration form. Nothing is sent to any company.</p>
      </div>
    </form>
  );
}
