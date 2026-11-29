"use client";

import { FileText, Heart, MessageSquare, Reply } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { DataTable } from "@/components/workspace/data-table";
import { inquiryStatuses, PageHeader, Panel, rfqStatuses, StatGrid, StatTile, StatusBadge } from "@/components/workspace/ui";
import { useAllSuppliers, useDemoState, usePublicProducts } from "@/lib/demo-store";
import { formatDate, formatPriceRange, formatQuantity } from "@/lib/format";
import { supplierResponses } from "@/lib/responses";
import { ResponseList } from "./responses";

export function BuyerOverview() {
  const { buyer, savedIds, inquiries, rfqs } = useDemoState();
  const products = usePublicProducts();
  const suppliers = useAllSuppliers();

  const saved = savedIds.flatMap((id) => products.find((p) => p.id === id) ?? []);
  const myInquiries = inquiries.filter((i) => i.mine).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const myRfqs = rfqs.filter((r) => r.mine);
  const responses = supplierResponses(inquiries, rfqs, suppliers);
  const quotes = myRfqs.reduce((sum, r) => sum + r.quotes.length, 0);

  return (
    <>
      <PageHeader title={`Welcome, ${buyer.name.split(" ")[0]}`} description={`Sourcing activity for ${buyer.company}.`}>
        <ButtonLink href="/rfq">Post an RFQ</ButtonLink>
        <ButtonLink href="/products" variant="outline">
          Browse products
        </ButtonLink>
      </PageHeader>

      <StatGrid>
        <StatTile label="Saved products" value={saved.length} hint="On your shortlist" href="/buyer/saved-products" icon={Heart} />
        <StatTile
          label="Open inquiries"
          value={myInquiries.filter((i) => i.status !== "closed").length}
          hint={`${myInquiries.length} in total`}
          href="/buyer/inquiries"
          icon={MessageSquare}
        />
        <StatTile
          label="Active RFQs"
          value={myRfqs.filter((r) => r.status !== "closed").length}
          hint={`${quotes} ${quotes === 1 ? "quote" : "quotes"} received`}
          href="/buyer/rfqs"
          icon={FileText}
        />
        <StatTile label="Supplier responses" value={responses.length} hint="Messages and quotes" href="/buyer/responses" icon={Reply} />
      </StatGrid>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Recent inquiries" action={{ label: "All inquiries", href: "/buyer/inquiries" }} flush>
            <DataTable
              caption="Recent inquiries"
              rows={myInquiries.slice(0, 4)}
              rowKey={(i) => i.id}
              empty="You have not sent any inquiries yet."
              columns={[
                {
                  header: "Inquiry",
                  primary: true,
                  cell: (i) => (
                    <>
                      <Link href={`/buyer/inquiries?id=${i.id}`} className="font-semibold hover:text-green-700 hover:underline">
                        {i.subject}
                      </Link>
                      <span className="block text-sm text-grey-500">
                        {suppliers.find((s) => s.id === i.supplierId)?.name}
                      </span>
                    </>
                  ),
                },
                { header: "Sent", cell: (i) => <span className="tabular whitespace-nowrap">{formatDate(i.createdAt)}</span> },
                { header: "Status", cell: (i) => <StatusBadge status={inquiryStatuses[i.status]} /> },
              ]}
            />
          </Panel>

          <Panel title="Your requests for quotation" action={{ label: "All RFQs", href: "/buyer/rfqs" }} flush>
            <DataTable
              caption="Your requests for quotation"
              rows={myRfqs.slice(0, 4)}
              rowKey={(r) => r.id}
              empty="You have not posted a request yet."
              columns={[
                {
                  header: "Request",
                  primary: true,
                  cell: (r) => (
                    <>
                      <Link href={`/buyer/rfqs?id=${r.id}`} className="font-semibold hover:text-green-700 hover:underline">
                        {r.productName}
                      </Link>
                      <span className="tabular block text-sm text-grey-500">
                        {formatQuantity(r.quantity, r.unit)} to {r.destination}
                      </span>
                    </>
                  ),
                },
                { header: "Quotes", cell: (r) => <span className="tabular">{r.quotes.length}</span> },
                { header: "Status", cell: (r) => <StatusBadge status={rfqStatuses[r.status]} /> },
              ]}
            />
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Latest supplier responses" action={{ label: "All responses", href: "/buyer/responses" }} flush>
            <ResponseList responses={responses.slice(0, 4)} />
          </Panel>
          <Panel title="Shortlist" action={{ label: "Saved products", href: "/buyer/saved-products" }}>
            {saved.length ? (
              <ul className="flex flex-col gap-3">
                {saved.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link href={`/products/${p.slug}`} className="group flex items-center gap-3">
                      <Image src={p.images[0] ?? ""} alt="" width={64} height={48} className="h-12 w-16 rounded-xs object-cover" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold group-hover:text-green-700">{p.name}</span>
                        <span className="tabular block text-sm text-grey-500">{formatPriceRange(p)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-grey-500">Save products while browsing to build a shortlist.</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
