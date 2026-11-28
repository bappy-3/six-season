"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

interface FilterState<T> {
  filters: T;
  /** The address query last observed. */
  seen: string;
  /** Queries written by this hook that the router has not reported yet. */
  pending: string[];
}

/**
 * Keeps listing filters in the address bar so results can be shared and the back
 * button works. Local state drives the controls, so inputs respond immediately;
 * the address is updated through the History API, without a server round trip.
 * Navigation from elsewhere (links, back and forward) replaces the local state.
 */
export function useUrlFilters<T extends { page: number }>(
  parse: (params: URLSearchParams) => T,
  serialise: (filters: T) => string,
) {
  const query = useSearchParams().toString();
  const [state, setState] = useState<FilterState<T>>(() => ({
    filters: parse(new URLSearchParams(query)),
    seen: query,
    pending: [],
  }));

  // Adjusting state during render, as React recommends for derived resets.
  if (query !== state.seen) {
    const own = state.pending.indexOf(query);
    setState(
      own >= 0
        ? { filters: state.filters, seen: query, pending: state.pending.slice(own + 1) }
        : { filters: parse(new URLSearchParams(query)), seen: query, pending: [] },
    );
  }

  const filters = state.filters;

  function update(patch: Partial<T>, { push = false } = {}) {
    // Any change other than paging returns to the first page.
    const next = { ...filters, page: 1, ...patch };
    const search = serialise(next);
    const written = search.replace(/^\?/, "");
    setState((current) => ({
      ...current,
      filters: next,
      pending: written === current.seen ? current.pending : [...current.pending, written],
    }));
    const url = `${window.location.pathname}${search}`;
    if (push) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }

  return { filters, update };
}
