"use client";

import { CircleCheck, Factory, WandSparkles } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { categories, categoryName, getCategory } from "@/data/categories";
import { destinationCountries } from "@/data/countries";
import type { BuyerProfile, CategorySlug, Product, Supplier } from "@/data/types";
import { quantityUnits } from "@/data/units";
import { demoActions, useDemoState, useHydrated, usePublicProducts, usePublicSuppliers } from "@/lib/demo-store";
import { daysFromToday } from "@/lib/dates";
import { formatDate, formatNumber, formatPrice, formatQuantity } from "@/lib/format";
import { useForm } from "@/lib/use-form";
import { all, email, minLength, optional, phone, positiveDecimal, required, toNumber, wholeNumber } from "@/lib/validation";
import { ReviewGroup, Wizard, type WizardStep } from "./wizard";

const steps: WizardStep[] = [
  { title: "Product", description: "What should suppliers quote for?" },
  { title: "Quantity and delivery", description: "How much, where to and by when." },
  { title: "Contact", description: "Who suppliers should reply to." },
  { title: "Review", description: "Check the details before you send the request." },
];

const MIN_LEAD_DAYS = 7;

function deliveryDate(value: string): string | undefined {
  if (!value) return "Choose the date you need the goods.";
  return value >= daysFromToday(MIN_LEAD_DAYS) ? undefined : "Choose a date at least 7 days from today.";
}

export function RfqFlow() {
  const hydrated = useHydrated();
  const params = useSearchParams();
  const { buyer } = useDemoState();
  const products = usePublicProducts();
  const suppliers = usePublicSuppliers();
  const product = products.find((p) => p.slug === params.get("product"));
  const preferred = suppliers.find((s) => s.slug === (params.get("supplier") ?? ""));

  // A new key rebuilds the form when the starting values change.
  return (
    <RfqForm
      key={`${hydrated}-${params.toString()}`}
      buyer={buyer}
      product={product}
      preferred={preferred}
      suppliers={suppliers}
      initialName={params.get("name") ?? ""}
      initialQuantity={params.get("quantity") ?? ""}
      initialUnit={params.get("unit") ?? ""}
      initialDestination={params.get("destination") ?? ""}
    />
  );
}

interface RfqFormProps {
  buyer: BuyerProfile;
  product?: Product;
  preferred?: Supplier;
  suppliers: Supplier[];
  initialName: string;
  initialQuantity: string;
  initialUnit: string;
  initialDestination: string;
}

function RfqForm({
  buyer,
  product,
  preferred,
  suppliers,
  initialName,
  initialQuantity,
  initialUnit,
  initialDestination,
}: RfqFormProps) {
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [sentId, setSentId] = useState<string>();
  const confirmation = useRef<HTMLDivElement>(null);

  const unit = (quantityUnits as readonly string[]).includes(initialUnit) ? initialUnit : (product?.unit ?? "piece");
  const [form, formRef] = useForm(
    {
      productName: product?.name ?? initialName.slice(0, 120),
      category: (product?.category ?? preferred?.categories[0] ?? "") as string,
      specifications: "",
      customization: "",
      quantity: product ? String(product.moq) : initialQuantity.replace(/\D/g, ""),
      unit,
      destination: (destinationCountries as readonly string[]).includes(initialDestination)
        ? initialDestination
        : buyer.country,
      targetPrice: "",
      deliveryDate: "",
      name: buyer.name,
      company: buyer.company,
      email: buyer.email,
      phone: buyer.phone,
    },
    {
      productName: minLength(3, "Enter a product name of at least 3 characters."),
      category: required("Choose the closest category."),
      specifications: minLength(20, "Describe size, material and finish in at least 20 characters."),
      quantity: all(required("Enter the quantity you need."), wholeNumber("Enter a whole number of 1 or more.")),
      destination: required("Select the destination country."),
      targetPrice: optional(positiveDecimal("Enter a price such as 2.50.")),
      deliveryDate,
      name: required("Enter your name."),
      company: required("Enter your company name."),
      email: all(required("Enter your email address."), email),
      phone: optional(phone),
    },
  );
  const v = form.values;

  const fieldsByStep: (keyof typeof v)[][] = [
    ["productName", "category", "specifications"],
    ["quantity", "destination", "targetPrice", "deliveryDate"],
    ["name", "company", "email", "phone"],
    [],
  ];

  const matching = v.category ? suppliers.filter((s) => s.categories.includes(v.category as CategorySlug)) : [];

  useEffect(() => {
    if (sentId) confirmation.current?.focus();
  }, [sentId]);

  function goTo(next: number) {
    setStep(next);
    setFurthest((f) => Math.max(f, next));
  }

  function next() {
    if (!form.validate(fieldsByStep[step])) return;
    if (step < steps.length - 1) return goTo(step + 1);

    // Earlier answers may have been edited since their step was checked.
    const broken = fieldsByStep.findIndex((keys) => keys.some((key) => form.check(key)));
    if (broken >= 0) return setStep(broken);

    const id = demoActions.addRfq({
      productName: v.productName.trim(),
      category: getCategory(v.category)!.slug,
      specifications: v.specifications.trim(),
      customization: v.customization.trim(),
      quantity: toNumber(v.quantity),
      unit: v.unit,
      destination: v.destination,
      targetPrice: v.targetPrice ? Number(v.targetPrice) : undefined,
      deliveryDate: v.deliveryDate,
      contact: {
        name: v.name.trim(),
        company: v.company.trim(),
        email: v.email.trim(),
        phone: v.phone.trim() || undefined,
      },
    });
    setSentId(id);
    window.scrollTo({ top: 0 });
  }

  function fillSample() {
    form.reset({
      ...v,
      productName: v.productName || "Laminated jute shopping bags",
      category: v.category || "jute-handicrafts",
      specifications: "Natural jute 300 gsm, 40 × 35 × 15 cm, padded cotton handles, inner lamination.",
      customization: "Two-colour logo on one side and a printed hang tag.",
      quantity: v.quantity || "5000",
      destination: v.destination || "Netherlands",
      targetPrice: v.targetPrice || "1.60",
      deliveryDate: daysFromToday(90),
    });
  }

  if (sentId) {
    return (
      <div ref={confirmation} tabIndex={-1} className="mx-auto max-w-2xl rounded-lg border border-grey-200 p-6 outline-none sm:p-8">
        <CircleCheck className="size-12 text-green-700" aria-hidden="true" />
        <h2 className="mt-3 text-2xl font-bold">Request recorded</h2>
        <p className="mt-2 text-grey-700">
          Your reference is <strong className="tabular">{sentId}</strong>. This is a demonstration: no supplier has
          received the request. It is saved in this browser so you can follow it in the buyer center and manage it in the
          admin demo.
        </p>
        <dl className="mt-5 divide-y divide-grey-100 border-y border-grey-200">
          {[
            ["Product", v.productName],
            ["Quantity", formatQuantity(toNumber(v.quantity), v.unit)],
            ["Destination", v.destination],
            ["Needed by", formatDate(v.deliveryDate)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-grey-500">{label}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href={`/buyer/rfqs?id=${sentId}`} variant="secondary">
            View in buyer center
          </ButtonLink>
          <Button
            variant="outline"
            onClick={() => {
              form.reset();
              setStep(0);
              setFurthest(0);
              setSentId(undefined);
            }}
          >
            Post another request
          </Button>
          <ButtonLink href="/products" variant="ghost">
            Continue browsing
          </ButtonLink>
        </div>
      </div>
    );
  }

  const aside = (
    <div className="rounded-md border border-grey-200 bg-grey-50 p-4">
      <h2 className="flex items-center gap-2 font-bold tracking-normal">
        <Factory className="size-4.5 text-green-700" aria-hidden="true" />
        Matching suppliers
      </h2>
      {v.category ? (
        <>
          <p className="mt-1 text-sm text-grey-600" aria-live="polite">
            {matching.length} sample {matching.length === 1 ? "supplier works" : "suppliers work"} in{" "}
            {categoryName(v.category as CategorySlug)}.
          </p>
          <ul className="mt-2 flex flex-col">
            {matching.slice(0, 4).map((s) => (
              <li key={s.id}>
                <Link href={`/suppliers/${s.slug}`} className="block py-1 text-sm font-semibold text-green-700 hover:underline">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1 text-sm text-grey-600">Choose a category to see who could quote.</p>
      )}
    </div>
  );

  return (
    <>
      {preferred ? (
        <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-2.5 text-green-900">
          You started this request from <strong>{preferred.name}</strong>’s profile.
        </p>
      ) : null}
      <Wizard
        steps={steps}
        current={step}
        furthest={furthest}
        onSelect={setStep}
        onBack={() => setStep(step - 1)}
        onNext={next}
        submitLabel="Send request"
        submitVariant="accent"
        formRef={formRef}
        aside={aside}
        action={
          step < 3 ? (
            <Button variant="outline" size="sm" onClick={fillSample}>
              <WandSparkles className="size-4" aria-hidden="true" />
              Fill sample details
            </Button>
          ) : null
        }
      >
        {step === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" required error={form.errors.productName}>
              {(c) => <Input {...c} {...form.bind("productName")} placeholder="Laminated jute bags" />}
            </Field>
            <Field label="Category" required error={form.errors.category}>
              {(c) => (
                <Select {...c} {...form.bind("category")}>
                  <option value="">Select a category</option>
                  {categories.map((x) => (
                    <option key={x.slug} value={x.slug}>
                      {x.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Specifications" required error={form.errors.specifications} className="sm:col-span-2">
              {(c) => (
                <Textarea {...c} {...form.bind("specifications")} rows={5} placeholder="Material, dimensions, weight, finish, quality requirements and certificates you need." />
              )}
            </Field>
            <Field label="Customisation" optional className="sm:col-span-2" hint="Logos, colours, labels and packaging.">
              {(c) => <Textarea {...c} {...form.bind("customization")} rows={3} />}
            </Field>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Required quantity" required error={form.errors.quantity}>
              {(c) => <Input {...c} {...form.bind("quantity")} inputMode="numeric" placeholder="5000" />}
            </Field>
            <Field label="Unit">
              {(c) => (
                <Select {...c} {...form.bind("unit")}>
                  {quantityUnits.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Destination country" required error={form.errors.destination}>
              {(c) => (
                <Select {...c} {...form.bind("destination")}>
                  <option value="">Select a country</option>
                  {destinationCountries.map((country) => (
                    <option key={country}>{country}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Target price per unit (US$)" optional error={form.errors.targetPrice}>
              {(c) => <Input {...c} {...form.bind("targetPrice")} inputMode="decimal" placeholder="1.60" />}
            </Field>
            <Field label="Required delivery date" required error={form.errors.deliveryDate} hint="At least 7 days from today.">
              {(c) => <Input {...c} {...form.bind("deliveryDate")} type="date" min={daysFromToday(MIN_LEAD_DAYS)} />}
            </Field>
            {product ? (
              <p className="self-end text-sm text-grey-500">
                The listing’s minimum order is {formatQuantity(product.moq, product.unit)}.
              </p>
            ) : null}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" required error={form.errors.name}>
              {(c) => <Input {...c} {...form.bind("name")} autoComplete="name" />}
            </Field>
            <Field label="Company" required error={form.errors.company}>
              {(c) => <Input {...c} {...form.bind("company")} autoComplete="organization" />}
            </Field>
            <Field label="Business email" required error={form.errors.email}>
              {(c) => <Input {...c} {...form.bind("email")} type="email" autoComplete="email" />}
            </Field>
            <Field label="Phone" optional error={form.errors.phone}>
              {(c) => <Input {...c} {...form.bind("phone")} type="tel" autoComplete="tel" />}
            </Field>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="flex flex-col gap-4">
            <ReviewGroup
              title="Product"
              onEdit={() => setStep(0)}
              rows={[
                ["Product name", v.productName],
                ["Category", v.category ? categoryName(v.category as CategorySlug) : ""],
                ["Specifications", v.specifications],
                ["Customisation", v.customization],
              ]}
            />
            <ReviewGroup
              title="Quantity and delivery"
              onEdit={() => setStep(1)}
              rows={[
                ["Quantity", v.quantity ? `${formatNumber(toNumber(v.quantity))} (${v.unit})` : ""],
                ["Destination", v.destination],
                ["Target price", v.targetPrice ? `${formatPrice(Number(v.targetPrice))} per ${v.unit}` : ""],
                ["Needed by", v.deliveryDate ? formatDate(v.deliveryDate) : ""],
              ]}
            />
            <ReviewGroup
              title="Contact"
              onEdit={() => setStep(2)}
              rows={[
                ["Name", v.name],
                ["Company", v.company],
                ["Email", v.email],
                ["Phone", v.phone],
              ]}
            />
            <p className="text-sm text-grey-500">Demonstration form. Sending saves the request in this browser only.</p>
          </div>
        ) : null}
      </Wizard>
    </>
  );
}
