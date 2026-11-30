import { VerificationBadge } from "@/components/market/status-badge";
import type { VerificationStatus } from "@/data/types";
import { verificationItems } from "@/data/verification";
import { Section } from "./section";


const reasons = [
  {
    title: "Direct from the maker",
    text: "Company profiles show who produces the goods, where, and at what capacity.",
  },
  {
    title: "Terms before you ask",
    text: "Listings state minimum order, indicative FOB price and lead time in the same place every time.",
  },
  {
    title: "One request, several quotes",
    text: "Post a requirement once and compare the replies side by side in the buyer center.",
  },
  {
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
      <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map(({ title, text }) => (
          <li key={title}>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-2 max-w-xs text-base text-grey-500">{text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-14 rounded-lg bg-grey-50 p-5 sm:p-8 lg:mt-20 lg:p-10">
        <h3 className="text-xl font-semibold">How supplier verification would work</h3>
        <p className="mt-2 max-w-3xl text-base text-grey-500">
          The live platform would check suppliers before marking them verified. In this demonstration no company has
          been checked, and every status is illustrative.
        </p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
          <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {verificationItems.map(({ id, title, detail }) => (
              <li key={id}>
                <h4 className="font-semibold">{title}</h4>
                <p className="mt-0.5 text-sm text-grey-500">{detail}</p>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-4">
            {statusMeaning.map((item) => (
              <div key={item.status}>
                <dt>
                  <VerificationBadge status={item.status} />
                </dt>
                <dd className="mt-1.5 text-sm text-grey-500">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}
