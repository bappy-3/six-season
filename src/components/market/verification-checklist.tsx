import { CircleCheck, CircleDashed, Clock } from "lucide-react";
import type { VerificationStatus } from "@/data/types";
import { checkStateLabels, checkStates, verificationItems, type CheckState } from "@/data/verification";
import { cn } from "@/lib/cn";

const icons: Record<CheckState, { icon: typeof Clock; className: string }> = {
  complete: { icon: CircleCheck, className: "text-green-700" },
  pending: { icon: Clock, className: "text-amber-700" },
  "not-submitted": { icon: CircleDashed, className: "text-grey-400" },
};

export function VerificationChecklist({ status }: { status: VerificationStatus }) {
  const states = checkStates(status);
  return (
    <ul className="divide-y divide-grey-200 rounded-md border border-grey-200">
      {verificationItems.map((item, i) => {
        const state = states[i] ?? "not-submitted";
        const { icon: Icon, className } = icons[state];
        return (
          <li key={item.id} className="flex flex-wrap items-start gap-3 p-3 sm:flex-nowrap sm:p-4">
            <Icon className={cn("mt-0.5 size-5 shrink-0", className)} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-grey-600">{item.detail}</p>
            </div>
            <p className="text-sm font-semibold text-grey-700 max-sm:basis-full max-sm:pl-8">{checkStateLabels[state]}</p>
          </li>
        );
      })}
    </ul>
  );
}
