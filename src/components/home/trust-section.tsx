import { Building2, ClipboardCheck, FileBadge, MapPinned } from "lucide-react";
import { VerificationBadge } from "@/components/market/status-badge";
import type { VerificationStatus } from "@/data/types";
import { Section } from "./section";

export const verificationChecks = [
  { icon: Building2, title: "Business registration", text: "Trade licence, company registration and tax identification." },
  { icon: MapPinned, title: "Production site", text: "Factory address, photographs and a site or video visit." },
  { icon: FileBadge, title: "Export documents", text: "Export registration and any compliance reports the supplier claims." },
  { icon: ClipboardCheck, title: "Product evidence", text: "Samples and test reports matched to the listed products." },
];

const statusMeaning: { status: VerificationStatus; text: string }[] = [
  { status: "demo-verified", text: "Shows how a profile would look after all checks pass." },
  { status: "under-review", text: "Documents submitted and waiting for a decision." },
  { status: "unverified", text: "Self-declared information only." },
];

export function TrustSection() {
  return (
    <Section
      id="trust-title"
      title="How supplier verification would work"
      description="The live platform would check suppliers before marking them verified. In this demonstration no company has been checked, and every status is illustrative."
      tone="mist"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ul className="grid gap-px overflow-hidden rounded-md border border-grey-200 bg-grey-200 sm:grid-cols-2">
          {verificationChecks.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3 bg-white p-4 sm:p-5">
              <Icon className="size-6 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h3 className="font-bold tracking-normal [font-stretch:100%]">{title}</h3>
                <p className="mt-0.5 text-sm text-grey-600">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="rounded-md border border-grey-200 bg-white p-4 sm:p-5">
          <h3 className="font-bold tracking-normal [font-stretch:100%]">What the badges mean</h3>
          <dl className="mt-3 flex flex-col gap-3">
            {statusMeaning.map((item) => (
              <div key={item.status}>
                <dt>
                  <VerificationBadge status={item.status} />
                </dt>
                <dd className="mt-1 text-sm text-grey-600">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}
