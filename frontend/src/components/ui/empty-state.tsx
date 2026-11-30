import type { ReactNode } from "react";

export function EmptyState({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-canvas px-6 py-16 text-center ring-1 ring-line ring-inset">
      <h2 className="type-subheading">{title}</h2>
      <p className="mt-2 max-w-md text-grey-500">{description}</p>
      {children ? <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}
