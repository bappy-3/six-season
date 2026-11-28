"use client";

import { FileText, Inbox, Package, Percent } from "lucide-react";
import { BarList, type BarDatum } from "@/components/charts/bar-list";
import { ColumnChart } from "@/components/charts/column-chart";
import { inquiryStatuses, PageHeader, Panel, StatGrid, StatTile } from "@/components/workspace/ui";
import { monthlyActivity } from "@/data/analytics";
import { categories } from "@/data/categories";
import { supplierLocations, type InquiryStatus } from "@/data/types";
import { useAllProducts, useAllSuppliers, useDemoState } from "@/lib/demo-store";

function tally(values: string[]): BarDatum[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
}

export function AdminAnalytics() {
  const { inquiries, rfqs } = useDemoState();
  const products = useAllProducts();
  const suppliers = useAllSuppliers();
  const published = products.filter((p) => p.status === "published");
  const quoted = rfqs.filter((r) => r.quotes.length > 0).length;
  const quoteRate = rfqs.length ? Math.round((quoted / rfqs.length) * 100) : 0;

  const byCategory = categories
    .map((c) => ({ label: c.name, value: published.filter((p) => p.category === c.slug).length, href: `/products?category=${c.slug}` }))
    .sort((a, b) => b.value - a.value);
  const byLocation = supplierLocations
    .map((l) => ({ label: l, value: suppliers.filter((s) => s.location === l).length, href: `/suppliers?location=${l}` }))
    .sort((a, b) => b.value - a.value);
  const byStatus = (Object.keys(inquiryStatuses) as InquiryStatus[]).map((s) => ({
    label: inquiryStatuses[s].label,
    value: inquiries.filter((i) => i.status === s).length,
  }));
  const topViewed = [...published]
    .sort((a, b) => b.views - a.views)
    .slice(0, 6)
    .map((p) => ({ label: p.name, value: p.views, href: `/products/${p.slug}` }));

  return (
    <>
      <PageHeader title="Analytics" description="Counts from the sample records, plus an invented six-month history. None of it is real activity." />

      <StatGrid>
        <StatTile label="Published listings" value={published.length} hint={`${products.length} including unpublished`} href="/admin/products?status=published" icon={Package} />
        <StatTile label="Inquiries" value={inquiries.length} hint={`${inquiries.filter((i) => i.status === "new").length} not yet answered`} href="/admin" icon={Inbox} />
        <StatTile label="Requests for quotation" value={rfqs.length} hint={`${quoted} with at least one quote`} href="/admin/rfqs" icon={FileText} />
        <StatTile label="RFQs with a quote" value={`${quoteRate}%`} hint="Share of all requests" href="/admin/rfqs" icon={Percent} />
      </StatGrid>

      <h2 className="mt-6 mb-3 text-lg font-bold">Six-month trend (invented sample history)</h2>
      <div className="grid gap-4 lg:grid-cols-3">
        {(
          [
            ["Inquiries per month", "inquiries", "inquiries"],
            ["RFQs per month", "rfqs", "requests"],
            ["Supplier applications per month", "applications", "applications"],
          ] as const
        ).map(([title, key, unit]) => (
          <Panel key={key} title={title}>
            <ColumnChart title={title} unit={unit} data={monthlyActivity.map((m) => ({ label: m.month, value: m[key] }))} />
          </Panel>
        ))}
      </div>

      <h2 className="mt-6 mb-3 text-lg font-bold">Current sample records</h2>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Panel title="Published listings by category">
          <BarList title="Published listings by category" unit="listings" data={byCategory} />
        </Panel>
        <Panel title="Suppliers by city">
          <BarList title="Suppliers by city" unit="suppliers" data={byLocation} />
        </Panel>
        <Panel title="Inquiries by status">
          <BarList title="Inquiries by status" unit="inquiries" data={byStatus} />
        </Panel>
        <Panel title="RFQs by destination">
          <BarList title="RFQs by destination" unit="requests" data={tally(rfqs.map((r) => r.destination))} />
        </Panel>
        <Panel title="Most viewed listings (sample views)" className="md:col-span-2">
          <BarList title="Most viewed listings" unit="views" data={topViewed} />
        </Panel>
      </div>
    </>
  );
}
