"use client";

import { Info } from "lucide-react";
import { VerificationBadge } from "@/components/market/status-badge";
import { VerificationChecklist } from "@/components/market/verification-checklist";
import { Button, ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Panel } from "@/components/workspace/ui";
import type { VerificationStatus } from "@/data/types";
import { demoActions } from "@/lib/demo-store";
import { useMySupplier } from "./use-my-supplier";

const explanation: Record<VerificationStatus, string> = {
  "demo-verified": "Your sample profile shows every check as complete. Ask for a re-review to try the approval process.",
  "under-review": "Your sample profile is waiting for a decision. Approve it in the admin demo to complete the process.",
  unverified: "Your sample profile has not been reviewed. Submit it to try the approval process.",
  suspended: "Your sample profile is suspended and hidden from buyers. It can be restored in the admin demo.",
};

export function SupplierVerification() {
  const supplier = useMySupplier();
  const toast = useToast();
  const waiting = supplier.status === "under-review";

  return (
    <>
      <PageHeader title="Verification" description="Where your company stands in the review process." />
      <div className="flex max-w-3xl flex-col gap-4">
        <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>
            Statuses and checks here are illustrative. This demonstration verifies nothing and accepts no documents.
          </p>
        </div>
        <Panel title="Current status">
          <VerificationBadge status={supplier.status} />
          <p className="mt-2 text-grey-700">{explanation[supplier.status]}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {supplier.status === "demo-verified" || supplier.status === "unverified" ? (
              <Button
                variant="secondary"
                onClick={() => {
                  demoActions.updateSupplier(supplier.id, { status: "under-review" });
                  toast({
                    title: "Submitted for review",
                    description: "Your profile is now marked under review.",
                    action: { label: "Open the admin demo", href: "/admin/suppliers" },
                  });
                }}
              >
                {supplier.status === "unverified" ? "Submit for review" : "Request re-review"}
              </Button>
            ) : null}
            {waiting || supplier.status === "suspended" ? (
              <ButtonLink href="/admin/suppliers" variant="secondary">
                Open the admin demo
              </ButtonLink>
            ) : null}
            <ButtonLink href="/supplier/company" variant="outline">
              Update company profile
            </ButtonLink>
          </div>
        </Panel>
        <section aria-label="Checklist">
          <h2 className="mb-2 text-md font-bold">Checklist</h2>
          <div className="rounded-md bg-white">
            <VerificationChecklist status={supplier.status} />
          </div>
        </section>
      </div>
    </>
  );
}
