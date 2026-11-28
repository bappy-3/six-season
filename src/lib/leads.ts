import type { Rfq, Supplier } from "@/data/types";

/** Requests a supplier could quote: open to quotes and in one of its industries. */
export function leadsFor(supplier: Supplier, rfqs: Rfq[]): Rfq[] {
  return rfqs.filter((r) => r.status !== "closed" && supplier.categories.includes(r.category));
}
