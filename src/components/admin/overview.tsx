"use client";

import { CircleCheck, FileText, Package, Users } from "lucide-react";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Panel, StatGrid, StatTile } from "@/components/workspace/ui";
import { demoActions, useAllProducts, useAllSuppliers, useDemoState } from "@/lib/demo-store";
import { formatDate } from "@/lib/format";

interface QueueItem {
  key: string;
  kind: string;
  title: string;
  detail: string;
  href: string;
  action: string;
  run: () => void;
}

export function AdminOverview() {
  const { applications, rfqs, inquiries } = useDemoState();
  const products = useAllProducts();
  const suppliers = useAllSuppliers();
  const toast = useToast();

  const pendingApplications = applications.filter((a) => a.status === "pending");
  const underReview = suppliers.filter((s) => s.status === "under-review");
  const pendingProducts = products.filter((p) => p.status === "pending");
  const openRfqs = rfqs.filter((r) => r.status === "open");

  const queue: QueueItem[] = [
    ...pendingApplications.map((a) => ({
      key: a.id,
      kind: "Application",
      title: a.companyName,
      detail: `${a.businessType} in ${a.location}, received ${formatDate(a.submittedAt)}`,
      href: "/admin/suppliers",
      action: "Approve",
      run: () => demoActions.setApplicationStatus(a.id, "approved"),
    })),
    ...underReview.map((s) => ({
      key: s.id,
      kind: "Supplier review",
      title: s.name,
      detail: `${s.type} in ${s.location}`,
      href: "/admin/suppliers?view=suppliers",
      action: "Approve",
      run: () => demoActions.updateSupplier(s.id, { status: "demo-verified" }),
    })),
    ...pendingProducts.map((p) => ({
      key: p.id,
      kind: "Product",
      title: p.name,
      detail: `From ${suppliers.find((s) => s.id === p.supplierId)?.name}`,
      href: "/admin/products",
      action: "Publish",
      run: () => demoActions.updateProduct(p.id, { status: "published" }),
    })),
    ...openRfqs.map((r) => ({
      key: r.id,
      kind: "RFQ",
      title: r.productName,
      detail: `${r.contact.company}, to ${r.destination}`,
      href: "/admin/rfqs",
      action: "Start matching",
      run: () => demoActions.setRfqStatus(r.id, "matching"),
    })),
  ];

  const activity = [
    ...applications.map((a) => ({ key: a.id, at: a.submittedAt, text: `${a.companyName} applied to register`, href: "/admin/suppliers" })),
    ...rfqs.map((r) => ({ key: r.id, at: r.createdAt, text: `${r.contact.company} requested ${r.productName}`, href: "/admin/rfqs" })),
    ...inquiries.map((i) => ({
      key: i.id,
      at: i.createdAt,
      text: `${i.buyer.company} sent an inquiry to ${suppliers.find((s) => s.id === i.supplierId)?.name}`,
      href: "/admin/analytics",
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);

  return (
    <>
      <PageHeader title="Overview" description="What the marketplace team needs to act on.">
        <ButtonLink href="/admin/analytics" variant="outline">
          View analytics
        </ButtonLink>
      </PageHeader>

      <StatGrid>
        <StatTile
          label="Supplier reviews"
          value={pendingApplications.length + underReview.length}
          hint={`${pendingApplications.length} new applications`}
          href="/admin/suppliers"
          icon={Users}
        />
        <StatTile label="Products to review" value={pendingProducts.length} hint="Awaiting publication" href="/admin/products" icon={Package} />
        <StatTile label="Open RFQs" value={openRfqs.length} hint={`${rfqs.length} requests in total`} href="/admin/rfqs" icon={FileText} />
        <StatTile
          label="Published listings"
          value={products.filter((p) => p.status === "published").length}
          hint={`${suppliers.filter((s) => s.status !== "suspended").length} active suppliers`}
          href="/admin/products?status=published"
          icon={CircleCheck}
        />
      </StatGrid>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title="Review queue" flush>
          {queue.length === 0 ? (
            <p className="px-4 py-10 text-center text-grey-500">The queue is clear. Reset demo data to start again.</p>
          ) : (
            <ul aria-label="Review queue">
              {queue.map((item) => (
                <li key={item.key} className="flex flex-wrap items-center gap-3 border-b border-grey-100 px-4 py-3 last:border-0">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="text-xs font-semibold text-grey-500">{item.kind}</p>
                    <Link href={item.href} className="font-bold hover:text-green-700 hover:underline">
                      {item.title}
                    </Link>
                    <p className="text-sm text-grey-500">{item.detail}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      item.run();
                      toast({ title: `${item.action}: done`, description: item.title });
                    }}
                  >
                    {item.action}
                    <span className="sr-only"> {item.title}</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent activity" flush>
          <ol>
            {activity.map((a) => (
              <li key={a.key} className="border-b border-grey-100 last:border-0">
                <Link href={a.href} className="block px-4 py-2.5 hover:bg-grey-50">
                  <span className="block">{a.text}</span>
                  <span className="tabular block text-xs text-grey-500">{formatDate(a.at)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}
