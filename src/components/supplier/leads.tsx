"use client";

import { CircleCheck, Target } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Segmented } from "@/components/workspace/ui";
import { categoryName } from "@/data/categories";
import type { Quote, Rfq, Supplier } from "@/data/types";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { formatDate, formatPrice, formatQuantity } from "@/lib/format";
import { leadsFor } from "@/lib/leads";
import { useForm } from "@/lib/use-form";
import { all, minLength, positiveDecimal, required, toNumber, wholeNumber } from "@/lib/validation";
import { useMySupplier } from "./use-my-supplier";

type Filter = "all" | "open" | "quoted";

export function SupplierLeads() {
  const supplier = useMySupplier();
  const { rfqs } = useDemoState();
  const [filter, setFilter] = useState<Filter>("all");
  const [quoting, setQuoting] = useState<string>();

  const leads = leadsFor(supplier, rfqs).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const quoteOf = (r: Rfq) => r.quotes.find((q) => q.supplierId === supplier.id);
  const shown = leads.filter((r) => filter === "all" || (filter === "quoted") === Boolean(quoteOf(r)));
  const target = leads.find((r) => r.id === quoting);

  return (
    <>
      <PageHeader title="Leads" description="Open requests for quotation in your industries." />
      {leads.length === 0 ? (
        <EmptyState icon={Target} title="No matching requests" description="Requests in your industries will appear here.">
          <ButtonLink href="/supplier/company">Review your company profile</ButtonLink>
        </EmptyState>
      ) : (
        <>
          <div className="mb-3">
            <Segmented<Filter>
              label="Filter leads"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All", count: leads.length },
                { value: "open", label: "To quote", count: leads.filter((r) => !quoteOf(r)).length },
                { value: "quoted", label: "Quoted", count: leads.filter((r) => quoteOf(r)).length },
              ]}
            />
          </div>
          {shown.length === 0 ? (
            <p className="rounded-md border border-dashed border-grey-300 bg-white p-8 text-center text-grey-500">
              Nothing in this group.
            </p>
          ) : (
            <ul aria-label="Leads" className="flex flex-col gap-3">
              {shown.map((rfq) => {
                const mine = quoteOf(rfq);
                return (
                  <li key={rfq.id}>
                    <article aria-label={rfq.productName} className="rounded-md border border-grey-200 bg-white p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 basis-72">
                          <h2 className="text-lg font-bold">{rfq.productName}</h2>
                          <p className="tabular text-sm text-grey-500">
                            {rfq.id}, {categoryName(rfq.category)}, posted {formatDate(rfq.createdAt)}
                          </p>
                          <p className="mt-2 max-w-2xl">{rfq.specifications}</p>
                        </div>
                        {mine ? (
                          <Badge tone="green">
                            <CircleCheck aria-hidden="true" />
                            Quoted
                          </Badge>
                        ) : (
                          <Badge tone="amber">Awaiting your quote</Badge>
                        )}
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-grey-100 pt-3 sm:grid-cols-4">
                        {[
                          ["Quantity", formatQuantity(rfq.quantity, rfq.unit)],
                          ["Destination", rfq.destination],
                          ["Needed by", formatDate(rfq.deliveryDate)],
                          ["Target price", rfq.targetPrice ? formatPrice(rfq.targetPrice) : "Not given"],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt className="text-xs text-grey-500">{label}</dt>
                            <dd className="tabular font-semibold">{value}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-grey-600">
                          {mine
                            ? `Your quote: ${formatPrice(mine.unitPrice)} per ${rfq.unit}, ${mine.leadTimeDays} days.`
                            : `Buyer: ${rfq.contact.company}`}
                        </p>
                        <Button variant={mine ? "outline" : "secondary"} onClick={() => setQuoting(rfq.id)}>
                          {mine ? "Revise quote" : "Send quotation"}
                          <span className="sr-only"> for {rfq.productName}</span>
                        </Button>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
      {target ? (
        <QuoteDialog key={target.id} rfq={target} supplier={supplier} existing={quoteOf(target)} onClose={() => setQuoting(undefined)} />
      ) : null}
    </>
  );
}

function QuoteDialog({
  rfq,
  supplier,
  existing,
  onClose,
}: {
  rfq: Rfq;
  supplier: Supplier;
  existing?: Quote;
  onClose: () => void;
}) {
  const toast = useToast();
  const [form, formRef] = useForm(
    {
      price: existing ? String(existing.unitPrice) : "",
      days: existing ? String(existing.leadTimeDays) : "",
      note: existing?.note ?? "",
    },
    {
      price: all(required("Enter your unit price."), positiveDecimal("Enter a price such as 1.45.")),
      days: all(required("Enter your lead time."), wholeNumber("Enter a number of days.")),
      note: minLength(10, "Say what the price includes, in at least 10 characters."),
    },
  );
  const submit = form.handleSubmit((values) => {
    demoActions.addQuote(rfq.id, {
      supplierId: supplier.id,
      unitPrice: Number(values.price),
      leadTimeDays: toNumber(values.days),
      note: values.note.trim(),
    });
    toast({
      title: existing ? "Quote revised" : "Quote recorded",
      description: `${rfq.id}. Saved in this browser only.`,
      action: rfq.mine ? { label: "See it as the buyer", href: `/buyer/rfqs?id=${rfq.id}` } : undefined,
    });
    onClose();
  });

  return (
    <Dialog open onClose={onClose} title="Send quotation" description={`${rfq.productName}, ${formatQuantity(rfq.quantity, rfq.unit)}`}>
      <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label={`Unit price per ${rfq.unit} (US$)`} required error={form.errors.price}>
          {(c) => <Input {...c} {...form.bind("price")} inputMode="decimal" />}
        </Field>
        <Field label="Lead time (days)" required error={form.errors.days}>
          {(c) => <Input {...c} {...form.bind("days")} inputMode="numeric" />}
        </Field>
        <Field label="What the price includes" required error={form.errors.note} className="sm:col-span-2">
          {(c) => <Textarea {...c} {...form.bind("note")} rows={3} placeholder="Material, finish, packing and Incoterm." />}
        </Field>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="secondary">
            {existing ? "Save quote" : "Record quote"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
