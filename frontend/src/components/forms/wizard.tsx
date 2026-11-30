"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export interface WizardStep {
  title: string;
  description: string;
}

function Stepper({
  steps,
  current,
  furthest,
  onSelect,
}: {
  steps: WizardStep[];
  current: number;
  furthest: number;
  onSelect: (step: number) => void;
}) {
  return (
    <nav aria-label="Progress">
      {/* Compact progress for narrow screens. */}
      <div className="lg:hidden">
        <p className="text-sm font-semibold text-grey-600">
          Step {current + 1} of {steps.length}
        </p>
        <div className="mt-1.5 flex gap-1" aria-hidden="true">
          {steps.map((step, i) => (
            <span key={step.title} className={cn("h-1.5 flex-1 rounded-full", i <= current ? "bg-green-700" : "bg-grey-200")} />
          ))}
        </div>
      </div>
      <ol className="max-lg:hidden">
        {steps.map((step, i) => {
          const active = i === current;
          const done = i < furthest && !active;
          const reachable = i <= furthest;
          return (
            <li key={step.title} className="relative pb-5 last:pb-0">
              {i < steps.length - 1 ? (
                <span
                  className={cn("absolute top-8 bottom-0 left-4 w-px", i < furthest ? "bg-green-700" : "bg-grey-200")}
                  aria-hidden="true"
                />
              ) : null}
              <button
                type="button"
                onClick={() => onSelect(i)}
                disabled={!reachable}
                aria-current={active ? "step" : undefined}
                className="flex w-full items-center gap-3 rounded-sm text-left disabled:cursor-not-allowed"
              >
                <span
                  className={cn(
                    "tabular grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold",
                    active && "border-green-700 bg-green-700 text-white",
                    done && "border-green-700 bg-green-700 text-white",
                    !active && !done && "border-grey-300 bg-white text-grey-500",
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden="true" /> : i + 1}
                </span>
                <span className={cn("font-semibold", active ? "text-ink" : "text-grey-600")}>
                  {step.title}
                  {done ? <span className="sr-only"> (completed)</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface WizardProps {
  steps: WizardStep[];
  current: number;
  furthest: number;
  onSelect: (step: number) => void;
  onBack: () => void;
  onNext: () => void;
  submitLabel: string;
  /** Style of the final button. */
  submitVariant?: ButtonVariant;
  formRef: React.Ref<HTMLFormElement>;
  /** Extra content under the progress list. */
  aside?: ReactNode;
  /** Action shown beside the step heading, such as filling in sample values. */
  action?: ReactNode;
  children: ReactNode;
}

/** Layout and navigation for a multi-step form. Validation belongs to the caller's onNext. */
export function Wizard({
  steps,
  current,
  furthest,
  onSelect,
  onBack,
  onNext,
  submitLabel,
  submitVariant = "primary",
  formRef,
  aside,
  action,
  children,
}: WizardProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(current);
  const step = steps[current]!;
  const last = current === steps.length - 1;

  useEffect(() => {
    // Move focus and view to the new step, but not on first render.
    if (previous.current === current) return;
    previous.current = current;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [current]);

  return (
    <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
      <div className="min-w-0">
        <div className="lg:sticky lg:top-4">
          <Stepper steps={steps} current={current} furthest={furthest} onSelect={onSelect} />
          {aside ? <div className="mt-6 max-lg:hidden">{aside}</div> : null}
        </div>
      </div>
      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onNext();
        }}
        className="min-w-0 rounded-lg border border-grey-200 bg-white"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-grey-200 px-4 py-4 sm:px-6">
          <div>
            <h2 ref={heading} tabIndex={-1} className="scroll-mt-4 text-xl font-bold outline-none">
              {step.title}
            </h2>
            <p className="mt-0.5 text-grey-600">{step.description}</p>
          </div>
          {action}
        </div>
        <div className="px-4 py-5 sm:px-6">{children}</div>
        <div className="flex items-center justify-between gap-3 border-t border-grey-200 bg-grey-25 px-4 py-3 sm:px-6">
          <Button variant="outline" size="lg" onClick={onBack} disabled={current === 0}>
            Back
          </Button>
          <Button type="submit" size="lg" variant={last ? submitVariant : "primary"}>
            {last ? submitLabel : "Continue"}
          </Button>
        </div>
      </form>
    </div>
  );
}

/** A titled summary block on a review step. */
export function ReviewGroup({
  title,
  onEdit,
  rows,
}: {
  title: string;
  onEdit: () => void;
  rows: [string, string][];
}) {
  return (
    <section aria-label={title} className="rounded-md border border-grey-200">
      <div className="flex items-center justify-between gap-3 border-b border-grey-200 bg-grey-50 px-3 py-1.5">
        <h3 className="font-bold tracking-normal">{title}</h3>
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Edit<span className="sr-only"> {title.toLowerCase()}</span>
        </Button>
      </div>
      <dl className="divide-y divide-grey-100">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-x-4 px-3 py-2 sm:grid-cols-[12rem_1fr]">
            <dt className="text-grey-500">{label}</dt>
            <dd className="min-w-0 break-words whitespace-pre-line">{value || "Not provided"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
