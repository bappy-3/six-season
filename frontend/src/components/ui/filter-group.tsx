import type { ReactNode } from "react";

export function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line py-4 first:border-t-0 first:pt-0">
      <legend className="float-left mb-1.5 w-full font-display text-base font-semibold">{title}</legend>
      <div className="clear-left">{children}</div>
    </fieldset>
  );
}
