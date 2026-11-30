"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import type { Notice } from "./use-summary";

const LIMIT = 6;

/** The bell in the top bar: a short list of records waiting for the account to act. */
export function Notifications({ notices, allHref }: { notices: Notice[]; allHref: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const count = notices.length;

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="static sm:relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="notification-panel"
        aria-label={`Needs your attention: ${count}`}
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-11 place-items-center rounded-sm border border-grey-200 hover:bg-grey-50"
      >
        <Bell className="size-5" aria-hidden="true" />
        {count > 0 ? (
          <span
            aria-hidden="true"
            className="tabular absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1 text-xs font-semibold text-white"
          >
            {count}
          </span>
        ) : null}
      </button>
      {/* On phones the panel is a full sheet under the top bar; from tablets up it drops from the bell. */}
      <div
        id="notification-panel"
        hidden={!open}
        className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-grey-200 bg-white sm:absolute sm:top-full sm:right-0 sm:bottom-auto sm:left-auto sm:mt-2 sm:w-96 sm:overflow-hidden sm:rounded-lg sm:border-0 sm:shadow-float sm:ring-1 sm:ring-ink/5"
      >
        <p className="border-b border-grey-200 px-4 py-2.5 font-semibold">Needs your attention</p>
        {count === 0 ? (
          <p className="px-4 py-6 text-center text-grey-500">Nothing is waiting for you.</p>
        ) : (
          <ul className="sm:max-h-[min(24rem,60vh)] sm:overflow-y-auto">
            {notices.slice(0, LIMIT).map((n) => (
              <li key={n.key} className="border-b border-grey-100 last:border-0">
                <Link href={n.href} onClick={() => setOpen(false)} className="block px-4 py-2.5 hover:bg-grey-50">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 font-semibold">{n.title}</span>
                    {n.at ? <span className="tabular shrink-0 text-xs text-grey-500">{formatDate(n.at)}</span> : null}
                  </span>
                  <span className="line-clamp-2 text-sm text-grey-600">{n.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link
          href={allHref}
          onClick={() => setOpen(false)}
          className="block border-t border-grey-200 bg-grey-25 px-4 py-2.5 text-sm font-semibold text-green-700 hover:underline"
        >
          {count > LIMIT ? `${count - LIMIT} more on the overview` : "Go to the overview"}
        </Link>
      </div>
    </div>
  );
}
