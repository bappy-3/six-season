import { Ban, Clock, ShieldCheck, ShieldQuestion, type LucideIcon } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { VerificationStatus } from "@/data/types";

export const verificationLabels: Record<VerificationStatus, string> = {
  "demo-verified": "Verified (demo)",
  "under-review": "Under review",
  unverified: "Not verified",
  suspended: "Suspended",
};

const config: Record<VerificationStatus, { tone: BadgeTone; icon: LucideIcon }> = {
  "demo-verified": { tone: "green", icon: ShieldCheck },
  "under-review": { tone: "amber", icon: Clock },
  unverified: { tone: "neutral", icon: ShieldQuestion },
  suspended: { tone: "red", icon: Ban },
};

export function VerificationBadge({ status, className }: { status: VerificationStatus; className?: string }) {
  const { tone, icon: Icon } = config[status];
  return (
    <Badge
      tone={tone}
      className={className}
      title={status === "demo-verified" ? "Illustrative status. No real verification has been carried out." : undefined}
    >
      <Icon aria-hidden="true" />
      {verificationLabels[status]}
    </Badge>
  );
}
