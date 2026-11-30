"use client";

import { Clock } from "lucide-react";
import { useSyncExternalStore } from "react";

/** Bangladesh Standard Time is UTC+6 all year. */
const DHAKA_OFFSET_MINUTES = 6 * 60;

const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Asia/Dhaka" });

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 10_000);
  return () => clearInterval(timer);
}

/** The current minute, so the clock re-renders only when the display changes. */
const currentMinute = () => Math.floor(Date.now() / 60_000);

function difference(now: Date): string {
  const ahead = DHAKA_OFFSET_MINUTES + now.getTimezoneOffset();
  if (ahead === 0) return "Same as your time";
  const hours = Math.abs(ahead) / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h ${ahead > 0 ? "ahead of" : "behind"} you`;
}

/** Time where the suppliers are, so buyers know when to expect a reply. */
export function DhakaClock() {
  // The time is unknown during server rendering.
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  if (minute === null) return null;
  const now = new Date(minute * 60_000);

  return (
    <p className="flex shrink-0 items-center gap-2">
      <Clock className="size-4.5 text-grey-400" aria-hidden="true" />
      <span className="leading-tight">
        <span className="tabular block text-sm font-semibold whitespace-nowrap">
          Dhaka {day.format(now)} {time.format(now)}
        </span>
        <span className="block text-xs whitespace-nowrap text-grey-500">{difference(now)}</span>
      </span>
    </p>
  );
}
