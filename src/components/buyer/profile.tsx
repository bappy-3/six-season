"use client";

import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Panel } from "@/components/workspace/ui";
import { categories } from "@/data/categories";
import { destinationCountries } from "@/data/countries";
import type { BuyerProfile, CategorySlug } from "@/data/types";
import { demoActions, useDemoState, useHydrated } from "@/lib/demo-store";
import { useForm } from "@/lib/use-form";
import { all, email, minLength, phone, required } from "@/lib/validation";

const businessTypes = ["Importer and wholesaler", "Retailer", "Brand owner", "Sourcing agent", "Hospitality supplier"];
const volumes = ["Under US$50,000", "US$50,000 – 250,000", "US$250,000 – 1 million", "Over US$1 million"];

export function BuyerProfileView() {
  const { buyer } = useDemoState();
  const hydrated = useHydrated();
  return (
    <>
      <PageHeader title="Company profile" description="Suppliers see these details with your inquiries and requests." />
      {/* Rebuilt after hydration so saved details fill the form. */}
      <ProfileForm key={`${hydrated}`} buyer={buyer} />
    </>
  );
}

function ProfileForm({ buyer }: { buyer: BuyerProfile }) {
  const toast = useToast();
  const { interests, ...text } = buyer;
  const [form, formRef] = useForm(
    { ...text, interests: interests.join("|") },
    {
      company: minLength(2, "Enter your company name."),
      name: required("Enter your name."),
      role: required("Enter your role."),
      email: all(required("Enter your email address."), email),
      phone: all(required("Enter your phone number."), phone),
      country: required("Select your country."),
      city: required("Enter your city."),
    },
  );
  const selected = form.values.interests.split("|").filter(Boolean) as CategorySlug[];

  const submit = form.handleSubmit((values) => {
    demoActions.updateBuyer({ ...values, interests: values.interests.split("|").filter(Boolean) as CategorySlug[] });
    toast({ title: "Profile saved", description: "Stored in this browser only." });
  });

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex max-w-3xl flex-col gap-4">
      <Panel title="Company">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company name" required error={form.errors.company}>
            {(c) => <Input {...c} {...form.bind("company")} />}
          </Field>
          <Field label="Business type">
            {(c) => (
              <Select {...c} {...form.bind("businessType")}>
                {businessTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Country" required error={form.errors.country}>
            {(c) => (
              <Select {...c} {...form.bind("country")}>
                {destinationCountries.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="City" required error={form.errors.city}>
            {(c) => <Input {...c} {...form.bind("city")} />}
          </Field>
          <Field label="Annual purchasing volume" className="sm:col-span-2">
            {(c) => (
              <Select {...c} {...form.bind("annualVolume")}>
                {volumes.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="About your company" className="sm:col-span-2">
            {(c) => <Textarea {...c} {...form.bind("about")} rows={3} />}
          </Field>
        </div>
      </Panel>
      <Panel title="Contact person">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required error={form.errors.name}>
            {(c) => <Input {...c} {...form.bind("name")} />}
          </Field>
          <Field label="Role" required error={form.errors.role}>
            {(c) => <Input {...c} {...form.bind("role")} />}
          </Field>
          <Field label="Email" required error={form.errors.email}>
            {(c) => <Input {...c} {...form.bind("email")} type="email" />}
          </Field>
          <Field label="Phone" required error={form.errors.phone}>
            {(c) => <Input {...c} {...form.bind("phone")} type="tel" />}
          </Field>
        </div>
      </Panel>
      <Panel title="Sourcing interests">
        <fieldset>
          <legend className="sr-only">Sourcing interests</legend>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {categories.map((category) => (
              <Checkbox
                key={category.slug}
                label={category.name}
                checked={selected.includes(category.slug)}
                onChange={(e) =>
                  form.set(
                    "interests",
                    (e.target.checked ? [...selected, category.slug] : selected.filter((s) => s !== category.slug)).join("|"),
                  )
                }
              />
            ))}
          </div>
        </fieldset>
      </Panel>
      <div>
        <Button type="submit" size="lg">
          Save profile
        </Button>
      </div>
    </form>
  );
}
