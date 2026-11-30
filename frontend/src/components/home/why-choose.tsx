import { Factory, FileText, ListChecks, ShieldCheck } from "lucide-react";
import { VerificationBadge } from "@/components/market/status-badge";
import type { VerificationStatus } from "@/data/types";
import { Section } from "./section";
import { verificationChecks } from "./verification-checks";

const reasons = [
  {
    icon: Factory,
    title: "Direct from the maker",
    text: "Company profiles show who produces the goods, where, and at what capacity.",
  },
  {
    icon: ListChecks,
    title: "Terms before you ask",
    text: "Listings state minimum order, indicative FOB price and lead time in the same place every time.",
  },
  {
    icon: FileText,
    title: "One request, several quotes",
    text: "Post a requirement once and compare the replies side by side in the buyer center.",
  },
  {
    icon: ShieldCheck,
    title: "Checks before the badge",
    text: "Suppliers would be reviewed before a profile is marked verified.",
  },
];

const statusMeaning: { status: VerificationStatus; text: string }[] = [
  { status: "demo-verified", text: "Shows how a profile would look after all checks pass." },
  { status: "under-review", text: "Documents submitted and waiting for a decision." },
  { status: "unverified", text: "Self-declared information only." },
];

export function WhyChoose() {
  return (
    <Section id="why-title" title="Why choose Made in Six Season?">
      <ul className="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map(({ icon: Icon, title, text }) => (
          <li key={title} className="border-t-2 border-green-700 pt-4">
            <Icon className="size-6 text-red-700" aria-hidden="true" />
            <h3 className="mt-2 text-md font-bold">{title}</h3>
            <p className="mt-1 text-grey-600">{text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-md border border-grey-200 bg-grey-50 p-4 sm:p-6">
        <h3 className="text-lg font-bold">How supplier verification would work</h3>
        <p className="mt-1 max-w-3xl text-grey-600">
          The live platform would check suppliers before marking them verified. In this demonstration no company has
          been checked, and every status is illustrative.
        </p>
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {verificationChecks.map(({ icon: Icon, title, detail }) => (
              <li key={title} className="flex gap-3">
                <Icon className="size-5 shrink-0 text-green-700" aria-hidden="true" />
                <div>
                  <h4 className="font-bold">{title}</h4>
                  <p className="text-sm text-grey-600">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-3 border-t border-grey-200 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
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
