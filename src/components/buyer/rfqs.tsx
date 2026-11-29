"use client";

import { ChevronDown, FileText } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/workspace/data-table";
import { PageHeader, rfqStatuses, Segmented, StatusBadge } from "@/components/workspace/ui";
import { categoryName } from "@/data/categories";
import type { Rfq, RfqStatus, Supplier } from "@/data/types";
import { cn } from "@/lib/cn";
import { demoActions, useAllSuppliers, useDemoState } from "@/lib/demo-store";
import { formatDate, formatPrice, formatQuantity } from "@/lib/format";

type Filter = RfqStatus | "all";

export function BuyerRfqs() {
  const { rfqs } = useDemoState();
  const suppliers = useAllSuppliers();
  const requested = useSearchParams().get("id") ?? undefined;
  const [filter, setFilter] = useState<Filter>("all");
  /* undefined: follow the address; null: everything collapsed. */
  const [expanded, setExpanded] = useState<string | null>();

  const mine = rfqs.filter((r) => r.mine).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const shown = filter === "all" ? mine : mine.filter((r) => r.status === filter);
  const open = expanded === undefined ? (requested ?? shown[0]?.id) : expanded;

  return (
    <>
      <PageHeader title="Requests for quotation" description="Compare the quotes suppliers have sent for each request.">
        <ButtonLink href="/rfq">Post an RFQ</ButtonLink>
      </PageHeader>

      {mine.length === 0 ? (
        <EmptyState icon={FileText} title="No requests yet" description="Post a request and suppliers can quote on it.">
          <ButtonLink href="/rfq">Post an RFQ</ButtonLink>
        </EmptyState>
      ) : (
        <>
          <div className="mb-3">
            <Segmented<Filter>
              label="Filter by status"
              value={filter}
              onChange={(value) => {
                setFilter(value);
                setExpanded(undefined);
              }}
              options={[
                { value: "all", label: "All", count: mine.length },
                ...(Object.keys(rfqStatuses) as RfqStatus[]).map((s) => ({
                  value: s,
                  label: rfqStatuses[s].label,
                  count: mine.filter((r) => r.status === s).length,
                })),
              ]}
            />
          </div>
          {shown.length === 0 ? (
            <p className="rounded-md border border-dashed border-grey-300 bg-white p-8 text-center text-grey-500">
              No requests with this status.
            </p>
          ) : (
            <ul aria-label="Your requests" className="flex flex-col gap-3">
              {shown.map((rfq) => (
                <li key={rfq.id}>
                  <RfqRow
                    rfq={rfq}
                    suppliers={suppliers}
                    open={open === rfq.id}
                    onToggle={() => setExpanded(open === rfq.id ? null : rfq.id)}
                    onStatusChange={() => {
                      setFilter("all");
                      setExpanded(rfq.id);
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

function RfqRow({
  rfq,
  suppliers,
  open,
  onToggle,
  onStatusChange,
}: {
  rfq: Rfq;
  suppliers: Supplier[];
  open: boolean;
  onToggle: () => void;
  onStatusChange: () => void;
}) {
  const toast = useToast();
  const panelId = `${rfq.id}-details`;
  const closed = rfq.status === "closed";
  const best = rfq.quotes.length ? Math.min(...rfq.quotes.map((q) => q.unitPrice)) : undefined;
  const details: [string, string][] = [
    ["Category", categoryName(rfq.category)],
    ["Quantity", formatQuantity(rfq.quantity, rfq.unit)],
    ["Destination", rfq.destination],
    ["Needed by", formatDate(rfq.deliveryDate)],
    ["Target price", rfq.targetPrice ? `${formatPrice(rfq.targetPrice)} per ${rfq.unit}` : "Not given"],
    ["Customisation", rfq.customization || "None"],
  ];

  function setStatus(status: RfqStatus) {
    onStatusChange();
    demoActions.setRfqStatus(rfq.id, status);
    toast({ title: status === "closed" ? "Request closed" : "Request reopened", description: rfq.id });
  }

  return (
    <article aria-label={rfq.productName} className="rounded-md border border-grey-200 bg-white">
      <h2 className="tracking-normal [font-stretch:100%]">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 p-4 text-left hover:bg-grey-25"
        >
          <span className="min-w-0 flex-1 basis-60">
            <span className="block text-md font-bold">{rfq.productName}</span>
            <span className="tabular block text-sm font-normal text-grey-500">
              {rfq.id}, posted {formatDate(rfq.createdAt)}
            </span>
          </span>
          <span className="tabular text-sm font-semibold text-grey-600">
            {rfq.quotes.length} {rfq.quotes.length === 1 ? "quote" : "quotes"}
          </span>
          <StatusBadge status={rfqStatuses[rfq.status]} />
          <ChevronDown className={cn("size-5 shrink-0 text-grey-500 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      </h2>
      <div id={panelId} hidden={!open} className="border-t border-grey-200">
        <div className="p-4">
          <p className="max-w-3xl">{rfq.specifications}</p>
          <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-grey-500">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="border-t border-grey-200">
          <h3 className="px-4 pt-3 pb-1 font-bold tracking-normal [font-stretch:100%]">Quotes</h3>
          <DataTable
            caption={`Quotes for ${rfq.productName}`}
            rows={rfq.quotes}
            rowKey={(q) => q.supplierId}
            empty={closed ? "This request closed without quotes." : "Waiting for suppliers to respond. In this demo, quotes can be sent from the supplier center."}
            columns={[
              {
                header: "Supplier",
                primary: true,
                cell: (q) => {
                  const supplier = suppliers.find((s) => s.id === q.supplierId);
                  return (
                    <>
                      <Link href={`/suppliers/${supplier?.slug}`} className="font-semibold hover:text-green-700 hover:underline">
                        {supplier?.name}
                      </Link>
                      <span className="block max-w-md text-sm text-grey-500">{q.note}</span>
                    </>
                  );
                },
              },
              {
                header: "Unit price",
                cell: (q) => (
                  <span className="tabular font-semibold whitespace-nowrap">
                    {formatPrice(q.unitPrice)}
                    {q.unitPrice === best && rfq.quotes.length > 1 ? (
                      <span className="ml-2 text-xs font-semibold text-green-700">Lowest</span>
                    ) : null}
                  </span>
                ),
              },
              {
                header: "Order value",
                cell: (q) => <span className="tabular">{formatPrice(q.unitPrice * rfq.quantity)}</span>,
              },
              { header: "Lead time", cell: (q) => <span className="tabular whitespace-nowrap">{q.leadTimeDays} days</span> },
              {
                header: "Reply",
                align: "right",
                cell: (q) => {
                  const supplier = suppliers.find((s) => s.id === q.supplierId);
                  return (
                    <ButtonLink href={`/suppliers/${supplier?.slug}#inquiry`} variant="outline" size="sm">
                      Contact
                    </ButtonLink>
                  );
                },
              },
            ]}
          />
        </div>
        <div className="flex justify-end border-t border-grey-200 px-4 py-3">
          <Button variant="outline" size="sm" onClick={() => setStatus(closed ? (rfq.quotes.length ? "quoted" : "open") : "closed")}>
            {closed ? "Reopen request" : "Close request"}
          </Button>
        </div>
      </div>
    </article>
  );
}
