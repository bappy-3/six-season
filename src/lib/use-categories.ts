"use client";

import { useMemo } from "react";
import { categories } from "@/data/categories";
import type { Category } from "@/data/types";
import { useDemoState } from "./demo-store";

/** Categories including product groups added in the admin demo. */
export function useCategories(): Category[] {
  const { addedSubcategories } = useDemoState();
  return useMemo(
    () =>
      categories.map((c) => {
        const added = addedSubcategories[c.slug];
        return added?.length ? { ...c, subcategories: [...c.subcategories, ...added] } : c;
      }),
    [addedSubcategories],
  );
}
