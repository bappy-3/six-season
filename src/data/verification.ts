import type { VerificationStatus } from "./types";

export type CheckState = "complete" | "pending" | "not-submitted";

export interface VerificationItem {
  id: string;
  title: string;
  detail: string;
}

/** The checks a live platform would run. Their states here are illustrative only. */
export const verificationItems: VerificationItem[] = [
  { id: "registration", title: "Business registration", detail: "Trade licence, company registration and tax identification." },
  { id: "site", title: "Production site", detail: "Factory address, photographs and a site or video visit." },
  { id: "export", title: "Export documents", detail: "Export registration and any compliance reports the supplier claims." },
  { id: "product", title: "Product evidence", detail: "Samples and test reports matched to the listed products." },
];

export const checkStateLabels: Record<CheckState, string> = {
  complete: "Complete (demo)",
  pending: "Awaiting review",
  "not-submitted": "Not submitted",
};

/** The checklist a sample profile shows for its overall status. */
export function checkStates(status: VerificationStatus): CheckState[] {
  if (status === "demo-verified") return ["complete", "complete", "complete", "complete"];
  if (status === "under-review") return ["complete", "complete", "pending", "pending"];
  if (status === "suspended") return ["complete", "pending", "pending", "pending"];
  return ["pending", "not-submitted", "not-submitted", "not-submitted"];
}
