"use client";

import { ChevronDown, CircleAlert } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export const controlStyles =
  "w-full rounded-sm border border-grey-300 bg-white px-3.5 text-base text-ink transition-[border-color,background-color] duration-200 placeholder:text-grey-500 hover:border-grey-400 focus:border-green-700 focus:outline-3 focus:outline-offset-0 focus:outline-green-700/15 disabled:cursor-not-allowed disabled:bg-grey-50 disabled:text-grey-500 aria-invalid:border-danger-700 aria-invalid:focus:outline-danger-700/30";

export interface FieldControlProps {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": boolean | undefined;
  "aria-required": boolean | undefined;
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
}

/** Label, hint and error wiring for a single form control. */
export function Field({ label, hint, error, required, optional, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-grey-600">
        {label}
        {required ? (
          <span className="ml-0.5 text-danger-700" aria-hidden="true">
            *
          </span>
        ) : null}
        {optional ? <span className="ml-1.5 font-normal text-grey-500">(optional)</span> : null}
      </label>
      {children({
        id,
        "aria-describedby": [errorId, hintId].filter(Boolean).join(" ") || undefined,
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
      })}
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-sm font-medium text-danger-700">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-xs text-grey-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlStyles, "h-control-md", className)} {...props} />;
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(controlStyles, "py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <span className={cn("relative block", className)}>
      <select className={cn(controlStyles, "h-control-md appearance-none pr-9")} {...props}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-grey-500"
        aria-hidden="true"
      />
    </span>
  );
}

interface ChoiceProps extends Omit<ComponentProps<"input">, "type"> {
  label: ReactNode;
  description?: ReactNode;
  count?: number;
}

function Choice({ type, label, description, count, className, ...props }: ChoiceProps & { type: "checkbox" | "radio" }) {
  return (
    <label className={cn("flex min-h-10 cursor-pointer items-start gap-2.5 py-2 sm:min-h-0 sm:py-1", className)}>
      <input type={type} className="mt-0.5 size-4 shrink-0 accent-green-700" {...props} />
      <span className="min-w-0 flex-1 text-base text-grey-700">
        {label}
        {description ? <span className="block text-xs text-grey-500">{description}</span> : null}
      </span>
      {count !== undefined ? <span className="tabular text-xs text-grey-500">{count}</span> : null}
    </label>
  );
}

export function Checkbox(props: ChoiceProps) {
  return <Choice type="checkbox" {...props} />;
}

export function Radio(props: ChoiceProps) {
  return <Choice type="radio" {...props} />;
}
