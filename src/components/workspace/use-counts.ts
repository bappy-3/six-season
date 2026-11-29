"use client";

import { demoSupplierId } from "@/data/activity";
import { useAllProducts, useAllSuppliers, useDemoState, usePublicProducts } from "@/lib/demo-store";
import { leadsFor } from "@/lib/leads";

export type CountKey =
  | "saved"
  | "buyerInquiries"
  | "buyerRfqs"
  | "supplierNew"
  | "supplierLeads"
  | "adminSuppliers"
  | "adminProducts"
  | "adminRfqs";

/** Numbers shown beside sidebar items: things that need attention. */
export function useWorkspaceCounts(): Record<CountKey, number> {
  const { savedIds, inquiries, rfqs, applications } = useDemoState();
  const products = useAllProducts();
  const suppliers = useAllSuppliers();
  const visible = usePublicProducts();
  const me = suppliers.find((s) => s.id === demoSupplierId);

  return {
    saved: visible.filter((p) => savedIds.includes(p.id)).length,
    buyerInquiries: inquiries.filter((i) => i.mine && i.status !== "closed").length,
    buyerRfqs: rfqs.filter((r) => r.mine && r.status !== "closed").length,
    supplierNew: inquiries.filter((i) => i.supplierId === demoSupplierId && i.status === "new").length,
    supplierLeads: me ? leadsFor(me, rfqs).filter((r) => !r.quotes.some((q) => q.supplierId === me.id)).length : 0,
    adminSuppliers:
      applications.filter((a) => a.status === "pending").length +
      suppliers.filter((s) => s.status === "under-review").length,
    adminProducts: products.filter((p) => p.status === "pending").length,
    adminRfqs: rfqs.filter((r) => r.status === "open").length,
  };
}
