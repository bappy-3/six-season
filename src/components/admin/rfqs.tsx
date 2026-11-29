"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/workspace/data-table";
import { PageHeader, rfqStatuses, Segmented, StatusBadge } from "@/components/workspace/ui";
import { categoryName } from "@/data/categories";
import type { Rfq, RfqStatus } from "@/data/types";
import { demoActions, useAllSuppliers, useDemoState } from "@/lib/demo-store";
import { formatDate, formatPrice, formatQuantity } from "@/lib/format";

type Filter = RfqStatus | "all";
const statusKeys = Object.keys(rfqStatuses) as RfqStatus[];

export function AdminRfqs() {
  const { rfqs } = useDemoState();
  const suppliers = useAllSuppliers();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [opened, setOpened] = useState<string>();

  const sorted = [...rfqs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const shown = sorted.filter((r) => filter === "all" || r.status === filter);
  const rfq = rfqs.find((r) => r.id === opened);

  function setStatus(target: Rfq, status: RfqStatus) {
    demoActions.setRfqStatus(target.id, status);
    toast({ title: `${target.id} set to ${rfqStatuses[status].label.toLowerCase()}` });
  }

  const statusSelect = (r: Rfq, label: string) => (
    <Select aria-label={label} value={r.status} onChange={(e) => setStatus(r, e.target.value as RfqStatus)} className="w-48">
      {statusKeys.map((s) => (
        <option key={s} value={s}>
          {rfqStatuses[s].label}
        </option>
      ))}
    </Select>
  );

  return (
    <>
      <PageHeader title="RFQ management" description="Follow requests for quotation and move them through the process." />
      <div className="mb-3">
        <Segmented<Filter>
          label="Filter by status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: rfqs.length },
            ...statusKeys.map((s) => ({ value: s, label: rfqStatuses[s].label, count: rfqs.filter((r) => r.status === s).length })),
          ]}
        />
      </div>
      <div className="overflow-hidden rounded-md border border-grey-200 bg-white">
        <DataTable
          caption="Requests for quotation"
          rows={shown}
          rowKey={(r) => r.id}
          empty="No requests with this status."
          columns={[
            {
              header: "Request",
              primary: true,
              cell: (r) => (
                <>
                  <button
                    type="button"
                    onClick={() => setOpened(r.id)}
                    className="rounded-xs text-left font-semibold hover:text-green-700 hover:underline"
                  >
                    {r.productName}
                  </button>
                  <span className="tabular block text-sm text-grey-500">
                    {r.id}, {r.contact.company}
                  </span>
                </>
              ),
            },
            {
              header: "Quantity",
              cell: (r) => (
                <span className="tabular whitespace-nowrap">
                  {formatQuantity(r.quantity, r.unit)}
                  <span className="block text-sm text-grey-500">to {r.destination}</span>
                </span>
              ),
            },
            { header: "Quotes", cell: (r) => <span className="tabular">{r.quotes.length}</span> },
            { header: "Status", cell: (r) => statusSelect(r, `Status of ${r.id}`) },
            {
              header: "Details",
              align: "right",
              cell: (r) => (
                <Button variant="outline" size="sm" onClick={() => setOpened(r.id)}>
                  Open<span className="sr-only"> {r.id}</span>
                </Button>
              ),
            },
          ]}
        />
      </div>

      {rfq ? (
        <Dialog open onClose={() => setOpened(undefined)} title={rfq.productName} description={`${rfq.id}, posted ${formatDate(rfq.createdAt)}`} placement="right">
          <StatusBadge status={rfqStatuses[rfq.status]} />
          <p className="mt-3">{rfq.specifications}</p>
          <dl className="mt-3 divide-y divide-grey-100 border-y border-grey-200">
            {[
              ["Category", categoryName(rfq.category)],
              ["Quantity", formatQuantity(rfq.quantity, rfq.unit)],
              ["Destination", rfq.destination],
              ["Needed by", formatDate(rfq.deliveryDate)],
              ["Target price", rfq.targetPrice ? formatPrice(rfq.targetPrice) : "Not given"],
              ["Customisation", rfq.customization || "None"],
              ["Buyer", `${rfq.contact.name}, ${rfq.contact.company}`],
              ["Email", rfq.contact.email],
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2">
                <dt className="text-grey-500">{label}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-4 font-bold tracking-normal [font-stretch:100%]">Quotes ({rfq.quotes.length})</h3>
          {rfq.quotes.length ? (
            <ul className="mt-1">
              {rfq.quotes.map((q) => (
                <li key={q.supplierId} className="flex justify-between gap-3 border-b border-grey-100 py-2">
                  <span>{suppliers.find((s) => s.id === q.supplierId)?.name}</span>
                  <span className="tabular shrink-0 font-semibold">
                    {formatPrice(q.unitPrice)}, {q.leadTimeDays} days
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-grey-500">No quotes yet.</p>
          )}
          <h3 className="mt-4 font-bold tracking-normal [font-stretch:100%]">Matching suppliers</h3>
          <ul className="mt-1">
            {suppliers
              .filter((s) => s.status !== "suspended" && s.categories.includes(rfq.category))
              .map((s) => (
                <li key={s.id}>
                  <Link href={`/suppliers/${s.slug}`} className="block py-1 font-semibold text-green-700 hover:underline">
                    {s.name}
                  </Link>
                </li>
              ))}
          </ul>
          <div className="mt-4 border-t border-grey-200 pt-3">
            <p className="mb-1 text-sm font-semibold text-grey-700">Change status</p>
            {statusSelect(rfq, "Request status")}
          </div>
        </Dialog>
      ) : null}
    </>
  );
}
