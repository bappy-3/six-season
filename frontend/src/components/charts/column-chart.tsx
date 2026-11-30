"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";

export interface ColumnDatum {
  label: string;
  value: number;
}

/** Rounds the axis maximum up to a clean number with four equal steps. */
function niceMax(value: number): number {
  const step = Math.max(1, Math.ceil(value / 4));
  const magnitude = 10 ** Math.floor(Math.log10(step));
  const rounded =
    [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
      .map((m) => m * magnitude)
      .find((m) => m >= step && Number.isInteger(m)) ?? step;
  return Math.ceil(rounded) * 4;
}

/** Single-series change over time, with a hover and focus readout and a table view. */
export function ColumnChart({ data, unit, title }: { data: ColumnDatum[]; unit: string; title: string }) {
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<number>();
  const id = useId();
  const max = niceMax(Math.max(...data.map((d) => d.value)));
  const ticks = [4, 3, 2, 1, 0].map((i) => (max / 4) * i);
  const shownIndex = active ?? data.length - 1;
  const shown = data[shownIndex]!;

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
                Month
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
                <td className="py-1.5 text-right font-semibold">{d.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex gap-2">
          <div className="tabular flex h-44 flex-col justify-between text-right text-xs text-grey-500" aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} className="h-0 leading-none">
                {t}
              </span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative h-44">
              <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
                {ticks.map((t) => (
                  <span key={t} className={cn("h-px", t === 0 ? "bg-grey-300" : "bg-grey-100")} />
                ))}
              </div>
              <ul className="absolute inset-0 flex items-end">
                {data.map((d, i) => (
                  <li
                    key={d.label}
                    tabIndex={0}
                    aria-label={`${d.label}: ${d.value} ${unit}`}
                    onPointerEnter={() => setActive(i)}
                    onPointerLeave={() => setActive(undefined)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(undefined)}
                    className="relative flex h-full flex-1 items-end justify-center"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "block w-full max-w-6 rounded-t-sm bg-green-700 transition-opacity",
                        active !== undefined && active !== i && "opacity-40",
                      )}
                      style={{ height: `${(d.value / max) * 100}%` }}
                    />
                    {i === shownIndex ? (
                      <span
                        aria-hidden="true"
                        className="tabular absolute text-xs font-semibold"
                        style={{ bottom: `calc(${(d.value / max) * 100}% + 2px)` }}
                      >
                        {d.value}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-1.5 flex text-xs text-grey-500" aria-hidden="true">
              {data.map((d) => (
                <span key={d.label} className="flex-1 text-center">
                  {d.label.slice(0, 3)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="mt-3 flex min-h-8 items-center justify-between gap-3 border-t border-grey-100 pt-2 text-xs text-grey-500">
        <p className="tabular">
          {shown.label}: {shown.value} {unit}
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
