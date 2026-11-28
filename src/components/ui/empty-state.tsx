import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-md border border-dashed border-grey-300 bg-grey-25 px-6 py-14 text-center">
      <Icon className="size-8 text-grey-400" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-bold">{title}</h2>
      <p className="mt-1 max-w-md text-grey-500">{description}</p>
      {children ? <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}
