import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";

/** The head of a page, in the marketplace and in the dashboards. */
export function PageHeader({
  title,
  description,
  crumbs,
  children,
}: {
  title: string;
  description?: string;
  crumbs?: Crumb[];
  /** Actions for the page. */
  children?: ReactNode;
}) {
  return (
    <div className="mb-8">
      {crumbs ? (
        <div className="mb-4">
          <Breadcrumbs items={crumbs} />
        </div>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="type-page">{title}</h1>
          {description ? <p className="mt-2 max-w-2xl text-md text-grey-500">{description}</p> : null}
        </div>
        {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
      </div>
    </div>
  );
}
