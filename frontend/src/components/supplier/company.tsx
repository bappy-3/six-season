"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Panel } from "@/components/workspace/ui";
import { exportRegions } from "@/data/countries";
import type { Supplier } from "@/data/types";
import { demoActions, useHydrated } from "@/lib/demo-store";
import { useForm } from "@/lib/use-form";
import { minLength, required } from "@/lib/validation";
import { useMySupplier } from "./use-my-supplier";

const responseTimes = ["Within 6 hours", "Within 12 hours", "Within 24 hours", "Within 48 hours"];
const teamSizes = ["1–10", "10–50", "50–200", "200–500", "500–1,000", "1,000+"];

export function SupplierCompany() {
  const supplier = useMySupplier();
  const hydrated = useHydrated();
  return (
    <>
      <PageHeader title="Company profile" description="What buyers read on your public profile.">
        <ButtonLink href={`/suppliers/${supplier.slug}`} variant="outline">
          View public profile
        </ButtonLink>
      </PageHeader>
      <CompanyForm key={`${hydrated}`} supplier={supplier} />
    </>
  );
}

const lines = (text: string) => text.split("\n").map((x) => x.trim()).filter(Boolean);

function CompanyForm({ supplier }: { supplier: Supplier }) {
  const toast = useToast();
  const [form, formRef] = useForm(
    {
      tagline: supplier.tagline,
      about: supplier.about,
      employees: supplier.employees,
      monthlyCapacity: supplier.monthlyCapacity,
      factorySize: supplier.factorySize,
      productionLines: supplier.productionLines,
      mainProducts: supplier.mainProducts.join("\n"),
      capabilities: supplier.capabilities.join("\n"),
      exportMarkets: supplier.exportMarkets.join("|"),
      responseTime: supplier.responseTime,
      contactName: supplier.contact.name,
      contactRole: supplier.contact.role,
    },
    {
      tagline: minLength(10, "Write a headline of at least 10 characters."),
      about: minLength(50, "Describe the company in at least 50 characters."),
      monthlyCapacity: required("Enter your monthly capacity."),
      factorySize: required("Enter the facility size."),
      productionLines: required("Describe your production lines."),
      mainProducts: required("List at least one product."),
      capabilities: required("List at least one capability."),
      exportMarkets: required("Choose at least one market."),
      contactName: required("Enter a contact name."),
      contactRole: required("Enter the contact’s role."),
    },
  );
  const markets = form.values.exportMarkets.split("|").filter(Boolean);

  const submit = form.handleSubmit((v) => {
    demoActions.updateSupplier(supplier.id, {
      tagline: v.tagline.trim(),
      about: v.about.trim(),
      employees: v.employees,
      monthlyCapacity: v.monthlyCapacity.trim(),
      factorySize: v.factorySize.trim(),
      productionLines: v.productionLines.trim(),
      mainProducts: lines(v.mainProducts),
      capabilities: lines(v.capabilities),
      exportMarkets: v.exportMarkets.split("|").filter(Boolean),
      responseTime: v.responseTime,
      contact: { name: v.contactName.trim(), role: v.contactRole.trim() },
    });
    toast({
      title: "Company profile saved",
      description: "The public profile now shows these details.",
      action: { label: "View profile", href: `/suppliers/${supplier.slug}` },
    });
  });

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex max-w-3xl flex-col gap-4">
      <Panel title="Introduction">
        <div className="grid gap-4">
          <Field label="Headline" required error={form.errors.tagline}>
            {(c) => <Input {...c} {...form.bind("tagline")} />}
          </Field>
          <Field label="About the company" required error={form.errors.about}>
            {(c) => <Textarea {...c} {...form.bind("about")} rows={5} />}
          </Field>
        </div>
      </Panel>
      <Panel title="Production">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Monthly capacity" required error={form.errors.monthlyCapacity}>
            {(c) => <Input {...c} {...form.bind("monthlyCapacity")} />}
          </Field>
          <Field label="Facility size" required error={form.errors.factorySize}>
            {(c) => <Input {...c} {...form.bind("factorySize")} />}
          </Field>
          <Field label="Production lines" required error={form.errors.productionLines}>
            {(c) => <Input {...c} {...form.bind("productionLines")} />}
          </Field>
          <Field label="Team size">
            {(c) => (
              <Select {...c} {...form.bind("employees")}>
                {teamSizes.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Main products" required error={form.errors.mainProducts} hint="One per line.">
            {(c) => <Textarea {...c} {...form.bind("mainProducts")} rows={4} />}
          </Field>
          <Field label="Capabilities" required error={form.errors.capabilities} hint="One per line.">
            {(c) => <Textarea {...c} {...form.bind("capabilities")} rows={4} />}
          </Field>
        </div>
      </Panel>
      <Panel title="Export and contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-semibold text-grey-700">Export markets</legend>
            <div className="mt-1 grid grid-cols-2 gap-x-4 sm:grid-cols-3">
              {exportRegions.map((region, i) => (
                <Checkbox
                  key={region}
                  name={i === 0 ? "exportMarkets" : undefined}
                  label={region}
                  checked={markets.includes(region)}
                  onChange={(e) =>
                    form.set(
                      "exportMarkets",
                      (e.target.checked ? [...markets, region] : markets.filter((m) => m !== region)).join("|"),
                    )
                  }
                />
              ))}
            </div>
            {form.errors.exportMarkets ? (
              <p className="text-sm font-medium text-red-700">{form.errors.exportMarkets}</p>
            ) : null}
          </fieldset>
          <Field label="Usual reply time" className="sm:col-span-2">
            {(c) => (
              <Select {...c} {...form.bind("responseTime")}>
                {responseTimes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Contact name" required error={form.errors.contactName}>
            {(c) => <Input {...c} {...form.bind("contactName")} />}
          </Field>
          <Field label="Contact role" required error={form.errors.contactRole}>
            {(c) => <Input {...c} {...form.bind("contactRole")} />}
          </Field>
        </div>
      </Panel>
      <div>
        <Button type="submit" size="lg" variant="secondary">
          Save profile
        </Button>
      </div>
    </form>
  );
}
