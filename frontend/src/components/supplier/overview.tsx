"use client";

import { Eye, Inbox, Package, Target } from "lucide-react";
import Link from "next/link";
import { BarList } from "@/components/charts/bar-list";
import { VerificationBadge } from "@/components/market/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { DataTable } from "@/components/workspace/data-table";
import { inquiryStatuses, PageHeader, Panel, StatGrid, StatTile, StatusBadge } from "@/components/workspace/ui";
import { useAllProducts, useDemoState } from "@/lib/demo-store";
import { formatDate, formatQuantity } from "@/lib/format";
import { leadsFor } from "@/lib/leads";
import { useMySupplier } from "./use-my-supplier";

export function SupplierOverview() {
  const supplier = useMySupplier();
  const products = useAllProducts().filter((p) => p.supplierId === supplier.id);
  const { inquiries, rfqs } = useDemoState();

  const mine = inquiries
    .filter((i) => i.supplierId === supplier.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const leads = leadsFor(supplier, rfqs);
  const unquoted = leads.filter((r) => !r.quotes.some((q) => q.supplierId === supplier.id));
  const published = products.filter((p) => p.status === "published");
  const views = products.reduce((sum, p) => sum + p.views, 0);

  return (
    <>
      <PageHeader title="Overview" description={`Listings, buyer interest and leads for ${supplier.name}.`}>
        <ButtonLink href="/supplier/products?new=1">Add product</ButtonLink>
        <ButtonLink href={`/suppliers/${supplier.slug}`} variant="outline">
          View public profile
        </ButtonLink>
      </PageHeader>

      <StatGrid>
        <StatTile
          label="Published listings"
          value={published.length}
          hint={`${products.length - published.length} not yet public`}
          href="/supplier/products"
          icon={Package}
        />
        <StatTile
          label="New inquiries"
          value={mine.filter((i) => i.status === "new").length}
          hint={`${mine.length} in total`}
          href="/supplier/inquiries"
          icon={Inbox}
        />
        <StatTile label="Leads to quote" value={unquoted.length} hint={`${leads.length} matching ${leads.length === 1 ? "request" : "requests"}`} href="/supplier/leads" icon={Target} />
        <StatTile label="Listing views" value={views.toLocaleString("en-US")} hint="Sample figure" href="/supplier/products" icon={Eye} />
      </StatGrid>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Recent buyer inquiries" action={{ label: "All inquiries", href: "/supplier/inquiries" }} flush>
            <DataTable
              caption="Recent buyer inquiries"
              rows={mine.slice(0, 5)}
              rowKey={(i) => i.id}
              empty="No inquiries yet."
              columns={[
                {
                  header: "Inquiry",
                  primary: true,
                  cell: (i) => (
                    <>
                      <Link href={`/supplier/inquiries?id=${i.id}`} className="font-semibold hover:text-green-700 hover:underline">
                        {i.subject}
                      </Link>
                      <span className="block text-sm text-grey-500">
                        {i.buyer.company}, {i.buyer.country}
                      </span>
                    </>
                  ),
                },
                { header: "Received", cell: (i) => <span className="tabular whitespace-nowrap">{formatDate(i.createdAt)}</span> },
                { header: "Status", cell: (i) => <StatusBadge status={inquiryStatuses[i.status]} /> },
              ]}
            />
          </Panel>
          <Panel title="Leads waiting for your quote" action={{ label: "All leads", href: "/supplier/leads" }} flush>
            <DataTable
              caption="Leads waiting for your quote"
              rows={unquoted.slice(0, 4)}
              rowKey={(r) => r.id}
              empty="You have quoted every matching request."
              columns={[
                {
                  header: "Request",
                  primary: true,
                  cell: (r) => (
                    <Link href="/supplier/leads" className="font-semibold hover:text-green-700 hover:underline">
                      {r.productName}
                    </Link>
                  ),
                },
                { header: "Quantity", cell: (r) => <span className="tabular">{formatQuantity(r.quantity, r.unit)}</span> },
                { header: "Destination", cell: (r) => r.destination },
              ]}
            />
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Verification" action={{ label: "Details", href: "/supplier/verification" }}>
            <VerificationBadge status={supplier.status} />
            <p className="mt-2 text-sm text-grey-600">Illustrative status. No real checks have been carried out.</p>
          </Panel>
          <Panel title="Views by listing (sample)">
            <BarList
              title="Sample views by listing"
              unit="views"
              data={[...products]
                .sort((a, b) => b.views - a.views)
                .slice(0, 6)
                .map((p) => ({ label: p.name, value: p.views, href: `/products/${p.slug}` }))}
            />
          </Panel>
        </div>
      </div>
    </>
  );
}
