"use client";

import { CircleCheck, FileUp, ShieldAlert, WandSparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { categories, categoryName } from "@/data/categories";
import { exportRegions } from "@/data/countries";
import { supplierLocations, supplierTypes, type CategorySlug } from "@/data/types";
import { demoActions } from "@/lib/demo-store";
import { useForm } from "@/lib/use-form";
import { all, email, minLength, optional, phone, required, wholeNumber, type Validator } from "@/lib/validation";
import { ReviewGroup, Wizard, type WizardStep } from "./wizard";

const steps: WizardStep[] = [
  { title: "Business information", description: "The legal basics of your company." },
  { title: "Company details", description: "Size, background and the person buyers will deal with." },
  { title: "Product categories", description: "What you make or trade." },
  { title: "Export capabilities", description: "Capacity, markets and trade terms." },
  { title: "Verification information", description: "References a live platform would check." },
  { title: "Review and submit", description: "Confirm your answers before submitting." },
];

const employeeRanges = ["1–10", "10–50", "50–200", "200–500", "500–1,000", "1,000+"];
const experienceOptions = ["Not exporting yet", "Less than 2 years", "2–5 years", "More than 5 years"];
const incotermOptions = ["EXW", "FCA", "FOB", "CFR", "CIF"];
const paymentOptions = ["T/T", "L/C at sight", "Usance L/C"];
const documents = [
  { key: "docLicence", label: "Trade licence copy" },
  { key: "docExport", label: "Export registration copy" },
  { key: "docPhoto", label: "Factory or office photo" },
] as const;

/* Multiple choices are stored as one string joined with "|". */
const split = (value: string) => (value ? value.split("|") : []);

const initial = {
  companyName: "",
  businessType: "",
  established: "",
  location: "",
  address: "",
  website: "",
  employees: "",
  facilitySize: "",
  about: "",
  contactName: "",
  contactRole: "",
  email: "",
  phone: "",
  categories: "",
  mainProducts: "",
  typicalMoq: "",
  experience: "",
  markets: "",
  capacity: "",
  leadTime: "",
  port: "",
  incoterms: "",
  payments: "",
  licenceNumber: "",
  taxNumber: "",
  exportNumber: "",
  docLicence: "",
  docExport: "",
  docPhoto: "",
  declaration: "",
};
type Values = typeof initial;

const sample: Values = {
  companyName: "Nodi Handloom Works (Sample)",
  businessType: "Manufacturer",
  established: "2016",
  location: "Narayanganj",
  address: "Plot 00, Sample Industrial Road, Rupganj, Narayanganj",
  website: "https://example.com",
  employees: "50–200",
  facilitySize: "2,400 sq m",
  about:
    "A fictional weaving unit used to demonstrate registration. It produces cotton and jute-blend fabric and finished bags.",
  contactName: "Sample Contact",
  contactRole: "Export manager",
  email: "export@example.com",
  phone: "+880 1000 000000",
  categories: "jute-handicrafts|apparel-textiles",
  mainProducts: "Jute tote bags, handloom cotton fabric",
  typicalMoq: "1000",
  experience: "2–5 years",
  markets: "European Union|Japan",
  capacity: "40,000 pieces per month",
  leadTime: "35–45 days",
  port: "Chattogram",
  incoterms: "FOB|CIF",
  payments: "T/T|L/C at sight",
  licenceNumber: "SAMPLE-TL-0000",
  taxNumber: "SAMPLE-BIN-0000",
  exportNumber: "SAMPLE-ERC-0000",
  docLicence: "sample-trade-licence.pdf",
  docExport: "",
  docPhoto: "sample-factory.jpg",
  declaration: "",
};

const year: Validator = (value) => {
  const n = Number(value);
  return /^\d{4}$/.test(value) && n >= 1900 && n <= new Date().getFullYear()
    ? undefined
    : "Enter a four-digit year between 1900 and this year.";
};

const url: Validator = (value) =>
  /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value.trim()) ? undefined : "Enter a web address such as www.company.com.";

const fieldsByStep: (keyof Values)[][] = [
  ["companyName", "businessType", "established", "location", "address", "website"],
  ["employees", "about", "contactName", "contactRole", "email", "phone"],
  ["categories", "mainProducts", "typicalMoq"],
  ["experience", "markets", "capacity", "leadTime", "port", "incoterms", "payments"],
  ["licenceNumber", "taxNumber"],
  ["declaration"],
];

function ChoiceGroup({
  legend,
  name,
  options,
  value,
  error,
  onChange,
  columns = "sm:grid-cols-2",
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  error?: string;
  onChange: (value: string) => void;
  columns?: string;
}) {
  const selected = split(value);
  const errorId = `${name}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-semibold text-grey-700">
        {legend}
        <span className="ml-0.5 text-red-700" aria-hidden="true">
          *
        </span>
      </legend>
      <div className={`mt-1 grid gap-x-4 ${columns}`}>
        {options.map((option, i) => (
          <Checkbox
            key={option.value}
            // The first box carries the field name so validation can focus it.
            name={i === 0 ? name : undefined}
            label={option.label}
            checked={selected.includes(option.value)}
            aria-invalid={error ? true : undefined}
            onChange={(e) =>
              onChange(
                (e.target.checked ? [...selected, option.value] : selected.filter((x) => x !== option.value)).join("|"),
              )
            }
          />
        ))}
      </div>
      {error ? (
        <p id={errorId} className="mt-1 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/** Pretends to attach a file. Only its name is kept; nothing is read or uploaded. */
function DocumentPicker({ label, value, onChange }: { label: string; value: string; onChange: (name: string) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-grey-300 p-3">
      <div className="min-w-0">
        <p className="font-semibold">{label}</p>
        <p className="truncate text-sm text-grey-500">{value || "No file chosen. Optional in this demonstration."}</p>
      </div>
      {value ? (
        <Button variant="outline" size="sm" onClick={() => onChange("")}>
          <X className="size-4" aria-hidden="true" />
          Remove<span className="sr-only"> {label}</span>
        </Button>
      ) : (
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border border-grey-300 bg-white px-3 text-sm font-semibold focus-within:outline-2 focus-within:outline-green-600 hover:bg-grey-50 sm:min-h-8">
          <FileUp className="size-4" aria-hidden="true" />
          Choose file<span className="sr-only"> for {label}</span>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="sr-only"
            onChange={(e) => onChange(e.target.files?.[0]?.name ?? "")}
          />
        </label>
      )}
    </div>
  );
}

export function RegistrationWizard() {
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [reference, setReference] = useState<string>();
  const confirmation = useRef<HTMLDivElement>(null);

  const [form, formRef] = useForm<Values>(initial, {
    companyName: minLength(3, "Enter the registered company name."),
    businessType: required("Select a business type."),
    established: all(required("Enter the year the company started."), year),
    location: required("Select the nearest city."),
    address: minLength(10, "Enter the factory or office address."),
    website: optional(url),
    employees: required("Select a team size."),
    about: minLength(50, "Describe your company in at least 50 characters."),
    contactName: required("Enter a contact name."),
    contactRole: required("Enter the contact’s role."),
    email: all(required("Enter a business email."), email),
    phone: all(required("Enter a phone number."), phone),
    categories: required("Choose at least one category."),
    mainProducts: minLength(3, "List your main products."),
    typicalMoq: optional(wholeNumber("Enter a whole number of 1 or more.")),
    experience: required("Select your export experience."),
    markets: required("Choose at least one market you serve or want to serve."),
    capacity: required("Enter your monthly capacity."),
    leadTime: required("Enter your usual lead time."),
    port: required("Select a port or airport."),
    incoterms: required("Choose at least one Incoterm."),
    payments: required("Choose at least one payment term."),
    licenceNumber: minLength(4, "Enter a licence reference. Use a sample value."),
    taxNumber: minLength(4, "Enter a tax reference. Use a sample value."),
    declaration: required("Confirm the declaration to submit."),
  });
  const v = form.values;

  useEffect(() => {
    if (reference) confirmation.current?.focus();
  }, [reference]);

  function goTo(next: number) {
    setStep(next);
    setFurthest((f) => Math.max(f, next));
  }

  function next() {
    if (!form.validate(fieldsByStep[step])) return;
    if (step < steps.length - 1) return goTo(step + 1);

    const broken = fieldsByStep.findIndex((keys) => keys.some((key) => form.check(key)));
    if (broken >= 0) return setStep(broken);

    const id = demoActions.addApplication({
      companyName: v.companyName.trim(),
      contactName: v.contactName.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      location: v.location,
      businessType: v.businessType,
      categories: split(v.categories) as CategorySlug[],
      exportMarkets: split(v.markets),
    });
    setReference(id);
    window.scrollTo({ top: 0 });
  }

  function fillSample() {
    form.reset({ ...sample });
  }

  if (reference) {
    return (
      <div ref={confirmation} tabIndex={-1} className="mx-auto max-w-2xl rounded-lg border border-grey-200 p-6 outline-none sm:p-8">
        <CircleCheck className="size-12 text-green-700" aria-hidden="true" />
        <h2 className="mt-3 text-2xl font-extrabold">Application recorded</h2>
        <p className="mt-2 text-grey-700">
          Reference <strong className="tabular">{reference}</strong> for {v.companyName}. This is a demonstration:
          nothing was submitted, no account was created and no document left your device.
        </p>
        <h3 className="mt-6 font-bold tracking-normal [font-stretch:100%]">What a live platform would do next</h3>
        <ol className="mt-2 flex flex-col gap-2">
          {["Check the business and export documents", "Arrange a site or video visit", "Publish the profile once approved"].map(
            (item, i) => (
              <li key={item} className="flex items-center gap-3">
                <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-green-700 text-sm font-bold text-white">
                  {i + 1}
                </span>
                {item}
              </li>
            ),
          )}
        </ol>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href="/admin/suppliers" variant="secondary">
            Review it in the admin demo
          </ButtonLink>
          <ButtonLink href="/supplier" variant="outline">
            Tour the supplier center
          </ButtonLink>
          <ButtonLink href="/" variant="ghost">
            Back to homepage
          </ButtonLink>
        </div>
      </div>
    );
  }

  const aside = (
    <div className="flex gap-2.5 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
      <ShieldAlert className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
      <p>Demonstration only. Use sample values and do not enter real registration numbers or documents.</p>
    </div>
  );

  const grid = "grid gap-4 sm:grid-cols-2";

  return (
    <Wizard
      steps={steps}
      current={step}
      furthest={furthest}
      onSelect={setStep}
      onBack={() => setStep(step - 1)}
      onNext={next}
      submitLabel="Submit application"
      formRef={formRef}
      aside={aside}
      action={
        step < 5 ? (
          <Button variant="outline" size="sm" onClick={fillSample}>
            <WandSparkles className="size-4" aria-hidden="true" />
            Fill all with sample data
          </Button>
        ) : null
      }
    >
      {step === 0 ? (
        <div className={grid}>
          <Field label="Registered company name" required error={form.errors.companyName} className="sm:col-span-2">
            {(c) => <Input {...c} {...form.bind("companyName")} autoComplete="organization" />}
          </Field>
          <Field label="Business type" required error={form.errors.businessType}>
            {(c) => (
              <Select {...c} {...form.bind("businessType")}>
                <option value="">Select a type</option>
                {supplierTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Year established" required error={form.errors.established}>
            {(c) => <Input {...c} {...form.bind("established")} inputMode="numeric" maxLength={4} placeholder="2012" />}
          </Field>
          <Field label="City" required error={form.errors.location}>
            {(c) => (
              <Select {...c} {...form.bind("location")}>
                <option value="">Select a city</option>
                {supplierLocations.map((l) => (
                  <option key={l}>{l}</option>
                ))}
                <option>Other</option>
              </Select>
            )}
          </Field>
          <Field label="Website" optional error={form.errors.website}>
            {(c) => <Input {...c} {...form.bind("website")} inputMode="url" placeholder="www.company.com" />}
          </Field>
          <Field label="Factory or office address" required error={form.errors.address} className="sm:col-span-2">
            {(c) => <Textarea {...c} {...form.bind("address")} rows={2} />}
          </Field>
        </div>
      ) : null}

      {step === 1 ? (
        <div className={grid}>
          <Field label="Team size" required error={form.errors.employees}>
            {(c) => (
              <Select {...c} {...form.bind("employees")}>
                <option value="">Select a range</option>
                {employeeRanges.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Facility size" optional>
            {(c) => <Input {...c} {...form.bind("facilitySize")} placeholder="3,000 sq m" />}
          </Field>
          <Field label="About your company" required error={form.errors.about} className="sm:col-span-2" hint={`${v.about.trim().length} characters, at least 50.`}>
            {(c) => <Textarea {...c} {...form.bind("about")} rows={5} />}
          </Field>
          <Field label="Contact name" required error={form.errors.contactName}>
            {(c) => <Input {...c} {...form.bind("contactName")} autoComplete="name" />}
          </Field>
          <Field label="Contact role" required error={form.errors.contactRole}>
            {(c) => <Input {...c} {...form.bind("contactRole")} autoComplete="organization-title" />}
          </Field>
          <Field label="Business email" required error={form.errors.email}>
            {(c) => <Input {...c} {...form.bind("email")} type="email" autoComplete="email" />}
          </Field>
          <Field label="Phone" required error={form.errors.phone}>
            {(c) => <Input {...c} {...form.bind("phone")} type="tel" autoComplete="tel" placeholder="+880 1700 000000" />}
          </Field>
        </div>
      ) : null}

      {step === 2 ? (
        <div className={grid}>
          <div className="sm:col-span-2">
            <ChoiceGroup
              legend="Categories you supply"
              name="categories"
              options={categories.map((c) => ({ value: c.slug, label: c.name }))}
              value={v.categories}
              error={form.errors.categories}
              onChange={(value) => form.set("categories", value)}
            />
          </div>
          <Field label="Main products" required error={form.errors.mainProducts} className="sm:col-span-2" hint="Separate products with commas.">
            {(c) => <Textarea {...c} {...form.bind("mainProducts")} rows={3} />}
          </Field>
          <Field label="Typical minimum order quantity" optional error={form.errors.typicalMoq}>
            {(c) => <Input {...c} {...form.bind("typicalMoq")} inputMode="numeric" placeholder="1000" />}
          </Field>
        </div>
      ) : null}

      {step === 3 ? (
        <div className={grid}>
          <Field label="Export experience" required error={form.errors.experience}>
            {(c) => (
              <Select {...c} {...form.bind("experience")}>
                <option value="">Select experience</option>
                {experienceOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Monthly capacity" required error={form.errors.capacity}>
            {(c) => <Input {...c} {...form.bind("capacity")} placeholder="50,000 pieces" />}
          </Field>
          <Field label="Usual lead time" required error={form.errors.leadTime}>
            {(c) => <Input {...c} {...form.bind("leadTime")} placeholder="35–45 days" />}
          </Field>
          <Field label="Port or airport of loading" required error={form.errors.port}>
            {(c) => (
              <Select {...c} {...form.bind("port")}>
                <option value="">Select</option>
                <option>Chattogram</option>
                <option>Mongla</option>
                <option>Dhaka airport</option>
              </Select>
            )}
          </Field>
          <div className="sm:col-span-2">
            <ChoiceGroup
              legend="Export markets (current or target)"
              name="markets"
              options={exportRegions.map((r) => ({ value: r, label: r }))}
              value={v.markets}
              error={form.errors.markets}
              onChange={(value) => form.set("markets", value)}
              columns="grid-cols-2 sm:grid-cols-3"
            />
          </div>
          <ChoiceGroup
            legend="Incoterms offered"
            name="incoterms"
            options={incotermOptions.map((o) => ({ value: o, label: o }))}
            value={v.incoterms}
            error={form.errors.incoterms}
            onChange={(value) => form.set("incoterms", value)}
            columns="grid-cols-2"
          />
          <ChoiceGroup
            legend="Payment terms accepted"
            name="payments"
            options={paymentOptions.map((o) => ({ value: o, label: o }))}
            value={v.payments}
            error={form.errors.payments}
            onChange={(value) => form.set("payments", value)}
            columns="grid-cols-1"
          />
        </div>
      ) : null}

      {step === 4 ? (
        <div className={grid}>
          <Field label="Trade licence number" required error={form.errors.licenceNumber} hint="Use a sample value.">
            {(c) => <Input {...c} {...form.bind("licenceNumber")} autoComplete="off" />}
          </Field>
          <Field label="Business identification number" required error={form.errors.taxNumber} hint="Use a sample value.">
            {(c) => <Input {...c} {...form.bind("taxNumber")} autoComplete="off" />}
          </Field>
          <Field label="Export registration number" optional className="sm:col-span-2">
            {(c) => <Input {...c} {...form.bind("exportNumber")} autoComplete="off" />}
          </Field>
          <div className="flex flex-col gap-2 sm:col-span-2">
            {documents.map((d) => (
              <DocumentPicker key={d.key} label={d.label} value={v[d.key]} onChange={(name) => form.set(d.key, name)} />
            ))}
            <p className="text-xs text-grey-500">Files are not read or uploaded. Only the file name is shown on the next step.</p>
          </div>
        </div>
      ) : null}

      {step === 5 ? (
        <div className="flex flex-col gap-4">
          <ReviewGroup
            title="Business information"
            onEdit={() => setStep(0)}
            rows={[
              ["Company name", v.companyName],
              ["Business type", v.businessType],
              ["Established", v.established],
              ["City", v.location],
              ["Address", v.address],
              ["Website", v.website],
            ]}
          />
          <ReviewGroup
            title="Company details"
            onEdit={() => setStep(1)}
            rows={[
              ["Team size", v.employees],
              ["Facility size", v.facilitySize],
              ["About", v.about],
              ["Contact", [v.contactName, v.contactRole].filter(Boolean).join(", ")],
              ["Email", v.email],
              ["Phone", v.phone],
            ]}
          />
          <ReviewGroup
            title="Product categories"
            onEdit={() => setStep(2)}
            rows={[
              ["Categories", split(v.categories).map((c) => categoryName(c as CategorySlug)).join(", ")],
              ["Main products", v.mainProducts],
              ["Typical minimum order", v.typicalMoq],
            ]}
          />
          <ReviewGroup
            title="Export capabilities"
            onEdit={() => setStep(3)}
            rows={[
              ["Experience", v.experience],
              ["Markets", split(v.markets).join(", ")],
              ["Monthly capacity", v.capacity],
              ["Lead time", v.leadTime],
              ["Port of loading", v.port],
              ["Incoterms", split(v.incoterms).join(", ")],
              ["Payment terms", split(v.payments).join(", ")],
            ]}
          />
          <ReviewGroup
            title="Verification information"
            onEdit={() => setStep(4)}
            rows={[
              ["Trade licence", v.licenceNumber],
              ["Business identification", v.taxNumber],
              ["Export registration", v.exportNumber],
              ["Files named", documents.map((d) => v[d.key]).filter(Boolean).join(", ")],
            ]}
          />
          <div>
            <Checkbox
              name="declaration"
              label="I confirm these are sample details and understand that nothing will be submitted or verified."
              checked={v.declaration === "yes"}
              aria-invalid={form.errors.declaration ? true : undefined}
              onChange={(e) => form.set("declaration", e.target.checked ? "yes" : "")}
            />
            {form.errors.declaration ? (
              <p role="alert" className="mt-1 text-sm font-medium text-red-700">
                {form.errors.declaration}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </Wizard>
  );
}
