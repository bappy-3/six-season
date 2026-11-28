"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { VerificationBadge, verificationLabels } from "@/components/market/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/workspace/data-table";
import { applicationStatuses, PageHeader, Segmented, StatusBadge } from "@/components/workspace/ui";
import { categoryName } from "@/data/categories";
import type { Supplier, SupplierApplication, VerificationStatus } from "@/data/types";
import { demoActions, useAllProducts, useAllSuppliers, useDemoState } from "@/lib/demo-store";
import { formatDate } from "@/lib/format";
import { matchesQuery } from "@/lib/search";

type View = "applications" | "suppliers";
type Filter = VerificationStatus | "all";

export function AdminSuppliers() {
  const { applications } = useDemoState();
  const suppliers = useAllSuppliers();
  const products = useAllProducts();
  const toast = useToast();
  const requested = useSearchParams().get("view") === "suppliers" ? "suppliers" : "applications";
  const [view, setView] = useState<View>(requested);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<string>();
  const [suspending, setSuspending] = useState<Supplier>();

  const application = applications.find((a) => a.id === opened);
  const shown = suppliers
    .filter((s) => filter === "all" || s.status === filter)
    .filter((s) => !query || matchesQuery(query, s.name, s.location, s.type));

  function decide(a: SupplierApplication, status: "approved" | "rejected") {
    demoActions.setApplicationStatus(a.id, status);
    toast({ title: status === "approved" ? "Application approved" : "Application rejected", description: a.companyName });
    setOpened(undefined);
  }

  function setStatus(supplier: Supplier, status: VerificationStatus, title: string) {
    demoActions.updateSupplier(supplier.id, { status });
    toast({
      title,
      description: supplier.name,
      action: status === "suspended" ? undefined : { label: "View profile", href: `/suppliers/${supplier.slug}` },
    });
  }

  return (
    <>
      <PageHeader title="Suppliers" description="Review applications and manage supplier statuses. All decisions are illustrative." />

      <div className="mb-3">
        <Segmented<View>
          label="Supplier view"
          value={view}
          onChange={setView}
          options={[
            { value: "applications", label: "Applications", count: applications.filter((a) => a.status === "pending").length },
            { value: "suppliers", label: "Supplier profiles", count: suppliers.length },
          ]}
        />
      </div>

      {view === "applications" ? (
        <div className="overflow-hidden rounded-md border border-grey-200 bg-white">
          <DataTable
            caption="Supplier applications"
            rows={applications}
            rowKey={(a) => a.id}
            empty="No applications. New registrations appear here."
            columns={[
              {
                header: "Company",
                primary: true,
                cell: (a) => (
                  <>
                    <span className="font-semibold">{a.companyName}</span>
                    <span className="tabular block text-sm text-grey-500">
                      {a.id}, {a.businessType}
                    </span>
                  </>
                ),
              },
              { header: "City", cell: (a) => a.location },
              { header: "Received", cell: (a) => <span className="tabular whitespace-nowrap">{formatDate(a.submittedAt)}</span> },
              { header: "Status", cell: (a) => <StatusBadge status={applicationStatuses[a.status]} /> },
              {
                header: "Actions",
                align: "right",
                cell: (a) => (
                  <span className="inline-flex flex-wrap justify-end gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => setOpened(a.id)}>
                      Review<span className="sr-only"> {a.companyName}</span>
                    </Button>
                    {a.status === "pending" ? (
                      <>
                        <Button variant="secondary" size="sm" onClick={() => decide(a, "approved")}>
                          Approve<span className="sr-only"> {a.companyName}</span>
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => decide(a, "rejected")}>
                          Reject<span className="sr-only"> {a.companyName}</span>
                        </Button>
                      </>
                    ) : null}
                  </span>
                ),
              },
            ]}
          />
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <Segmented<Filter>
              label="Filter by status"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All", count: suppliers.length },
                ...(Object.keys(verificationLabels) as VerificationStatus[]).map((s) => ({
                  value: s,
                  label: verificationLabels[s],
                  count: suppliers.filter((x) => x.status === s).length,
                })),
              ]}
            />
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey-500" aria-hidden="true" />
              <Input type="search" aria-label="Search suppliers" placeholder="Search suppliers" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
            </div>
          </div>
          <div className="overflow-hidden rounded-md border border-grey-200 bg-white">
            <DataTable
              caption="Supplier profiles"
              rows={shown}
              rowKey={(s) => s.id}
              empty="No suppliers match."
              columns={[
                {
                  header: "Supplier",
                  primary: true,
                  cell: (s) => (
                    <>
                      <Link href={`/suppliers/${s.slug}`} className="font-semibold hover:text-green-700 hover:underline">
                        {s.name}
                      </Link>
                      <span className="block text-sm text-grey-500">
                        {s.type}, {s.location}
                      </span>
                    </>
                  ),
                },
                { header: "Listings", cell: (s) => <span className="tabular">{products.filter((p) => p.supplierId === s.id).length}</span> },
                { header: "Status", cell: (s) => <VerificationBadge status={s.status} /> },
                {
                  header: "Actions",
                  align: "right",
                  cell: (s) => (
                    <span className="inline-flex flex-wrap justify-end gap-1.5">
                      {s.status === "suspended" ? (
                        <Button variant="outline" size="sm" onClick={() => setStatus(s, "under-review", "Supplier restored for review")}>
                          Restore<span className="sr-only"> {s.name}</span>
                        </Button>
                      ) : (
                        <>
                          {s.status !== "demo-verified" ? (
                            <Button variant="secondary" size="sm" onClick={() => setStatus(s, "demo-verified", "Supplier approved (demo)")}>
                              Approve<span className="sr-only"> {s.name}</span>
                            </Button>
                          ) : null}
                          <Button variant="danger" size="sm" onClick={() => setSuspending(s)}>
                            Suspend<span className="sr-only"> {s.name}</span>
                          </Button>
                        </>
                      )}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        </>
      )}

      {application ? (
        <Dialog
          open
          onClose={() => setOpened(undefined)}
          title={application.companyName}
          description={`Application ${application.id}`}
          footer={
            application.status === "pending" ? (
              <>
                <Button variant="danger" onClick={() => decide(application, "rejected")}>
                  Reject application
                </Button>
                <Button variant="secondary" onClick={() => decide(application, "approved")}>
                  Approve application
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setOpened(undefined)}>
                Close
              </Button>
            )
          }
        >
          <dl className="divide-y divide-grey-100">
            {[
              ["Business type", application.businessType],
              ["City", application.location],
              ["Contact", application.contactName],
              ["Email", application.email],
              ["Phone", application.phone],
              ["Categories", application.categories.map(categoryName).join(", ")],
              ["Export markets", application.exportMarkets.join(", ")],
              ["Received", formatDate(application.submittedAt)],
              ["Status", applicationStatuses[application.status].label],
            ].map(([label, value]) => (
              <div key={label} className="grid gap-x-4 py-2 sm:grid-cols-[10rem_1fr]">
                <dt className="text-grey-500">{label}</dt>
                <dd className="min-w-0 break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-grey-500">
            Approving records the decision only. A live platform would then create the public profile.
          </p>
        </Dialog>
      ) : null}

      <Dialog
        open={Boolean(suspending)}
        onClose={() => setSuspending(undefined)}
        title="Suspend this supplier?"
        footer={
          <>
            <Button variant="outline" onClick={() => setSuspending(undefined)}>
              Keep active
            </Button>
            <Button
              onClick={() => {
                if (suspending) setStatus(suspending, "suspended", "Supplier suspended");
                setSuspending(undefined);
              }}
            >
              Suspend supplier
            </Button>
          </>
        }
      >
        <p className="text-grey-700">
          {suspending?.name} and its products will be hidden from buyers until you restore the profile.
        </p>
      </Dialog>
    </>
  );
}
