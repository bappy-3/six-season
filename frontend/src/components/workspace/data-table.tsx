import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** The column that names the row; it leads the card on narrow screens. */
  primary?: boolean;
  align?: "right";
  className?: string;
}

/** A table on wide screens that becomes a stack of labelled cards on narrow ones. */
export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  empty = "Nothing to show yet.",
}: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: string;
}) {
  if (rows.length === 0) return <p className="px-5 py-10 text-center text-grey-500">{empty}</p>;

  return (
    <table className="w-full text-left max-md:block">
      <caption className="sr-only">{caption}</caption>
      <thead className="max-md:sr-only">
        <tr className="border-b border-line">
          {columns.map((column) => (
            <th
              key={column.header}
              scope="col"
              className={cn("px-5 py-2.5 text-xs font-medium text-grey-500", column.align === "right" && "text-right")}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block">
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            className="border-b border-grey-100 transition-colors last:border-0 hover:bg-grey-25 max-md:block max-md:px-5 max-md:py-4"
          >
            {columns.map((column) => (
              <td
                key={column.header}
                data-label={column.header}
                className={cn(
                  "px-5 py-3.5 align-middle",
                  column.align === "right" && "md:text-right",
                  column.primary
                    ? "max-md:block max-md:px-0 max-md:pt-0 max-md:pb-2"
                    : "max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1 max-md:text-right max-md:before:shrink-0 max-md:before:text-sm max-md:before:text-grey-500 max-md:before:content-[attr(data-label)]",
                  column.className,
                )}
              >
                {column.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
