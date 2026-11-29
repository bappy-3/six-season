"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";

export interface BarDatum {
  label: string;
  value: number;
  href?: string;
}

interface BarListProps {
  data: BarDatum[];
  /** What the numbers count, for example "views". */
  unit: string;
  /** Accessible name and table caption. */
  title: string;
  format?: (value: number) => string;
}

/**
 * Single-series horizontal bars. One hue, direct value labels, a hover and focus
 * readout, and a table view of the same numbers.
 */
export function BarList({ data, unit, title, format = (v) => v.toLocaleString("en-US") }: BarListProps) {
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<number>();
  const id = useId();
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const current = active === undefined ? undefined : data[active];

  return (
    <figure aria-labelledby={id}>
      <figcaption id={id} className="sr-only">
        {title}
      </figcaption>
      {asTable ? (
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b border-grey-200 text-grey-500">
              <th scope="col" className="py-1.5 font-medium">
                Name
              </th>
              <th scope="col" className="py-1.5 text-right font-medium capitalize">
                {unit}
              </th>
            </tr>
          </thead>
          <tbody className="tabular">
            {data.map((d) => (
              <tr key={d.label} className="border-b border-grey-100">
                <th scope="row" className="py-1.5 font-normal">
                  {d.label}
                </th>
                <td className="py-1.5 text-right font-semibold">{format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {data.map((d, i) => (
            <li
              key={d.label}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(undefined)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(undefined)}
              tabIndex={d.href ? undefined : 0}
              className="rounded-xs"
            >
              <div className="flex items-baseline justify-between gap-3 text-sm">
                {d.href ? (
                  <Link href={d.href} className="min-w-0 truncate py-0.5 font-medium hover:text-green-700 hover:underline">
                    {d.label}
                  </Link>
                ) : (
                  <span className="min-w-0 truncate py-0.5 font-medium">{d.label}</span>
                )}
                <span className="tabular shrink-0 font-semibold">{format(d.value)}</span>
              </div>
              <div className="mt-1 h-2 border-l border-grey-300" aria-hidden="true">
                <div
                  className={cn("h-full rounded-r-sm bg-green-700 transition-opacity", active !== undefined && active !== i && "opacity-40")}
                  style={{ width: `${(d.value / max) * 100}%`, minWidth: d.value > 0 ? 4 : 0 }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex min-h-8 items-center justify-between gap-3 border-t border-grey-100 pt-2 text-xs text-grey-500">
        <p className="tabular">
          {current && total > 0
            ? `${current.label}: ${format(current.value)} ${unit}, ${Math.round((current.value / total) * 100)}% of those shown`
            : `${format(total)} ${unit} shown`}
        </p>
        <button
          type="button"
          onClick={() => setAsTable((v) => !v)}
          aria-pressed={asTable}
          className="min-h-8 shrink-0 font-semibold text-green-700 hover:underline"
        >
          {asTable ? "Show chart" : "Show table"}
        </button>
      </div>
    </figure>
  );
}
