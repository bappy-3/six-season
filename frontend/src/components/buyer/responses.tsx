"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, Segmented } from "@/components/workspace/ui";
import { useAllSuppliers, useDemoState } from "@/lib/demo-store";
import { formatDate } from "@/lib/format";
import { supplierResponses, type SupplierResponse } from "@/lib/responses";

export function ResponseList({ responses }: { responses: SupplierResponse[] }) {
  if (responses.length === 0) return <p className="px-5 py-10 text-center text-grey-500">No responses yet.</p>;
  return (
    <ul aria-label="Supplier responses">
      {responses.map((r) => (
        <li key={r.key} className="border-b border-line last:border-0">
          <Link href={r.href} className="block px-5 py-4 transition-colors hover:bg-canvas">
            <span className="flex flex-wrap items-center justify-between gap-x-3">
              <span className="font-semibold">{r.supplierName}</span>
              <span className="tabular text-xs text-grey-500">{formatDate(r.receivedAt)}</span>
            </span>
            <span className="mt-1 flex min-w-0 items-center gap-2">
              <Badge tone={r.kind === "quote" ? "green" : "neutral"}>{r.kind === "quote" ? "Quote" : "Reply"}</Badge>
              <span className="truncate text-sm font-medium text-grey-700">{r.subject}</span>
            </span>
            <span className="mt-1.5 line-clamp-2 text-sm text-grey-500">{r.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type Kind = "all" | SupplierResponse["kind"];

export function BuyerResponses() {
  const { inquiries, rfqs } = useDemoState();
  const suppliers = useAllSuppliers();
  const [kind, setKind] = useState<Kind>("all");
  const responses = supplierResponses(inquiries, rfqs, suppliers);
  const shown = kind === "all" ? responses : responses.filter((r) => r.kind === kind);

  return (
    <>
      <PageHeader title="Supplier responses" description="Replies to your inquiries and quotes on your requests, newest first." />
      {responses.length === 0 ? (
        <EmptyState title="No responses yet" description="Send an inquiry or post a request to hear from suppliers.">
          <ButtonLink href="/rfq" variant="accent">Post an RFQ</ButtonLink>
        </EmptyState>
      ) : (
        <>
          <div className="mb-5">
            <Segmented<Kind>
              label="Filter by response type"
              value={kind}
              onChange={setKind}
              options={[
                { value: "all", label: "All", count: responses.length },
                { value: "message", label: "Replies", count: responses.filter((r) => r.kind === "message").length },
                { value: "quote", label: "Quotes", count: responses.filter((r) => r.kind === "quote").length },
              ]}
            />
          </div>
          <div className="surface overflow-hidden">
            <ResponseList responses={shown} />
          </div>
        </>
      )}
    </>
  );
}
