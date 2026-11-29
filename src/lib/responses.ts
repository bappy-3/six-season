import type { Inquiry, Rfq, Supplier } from "@/data/types";
import { formatPrice } from "./format";

export interface SupplierResponse {
  key: string;
  kind: "message" | "quote";
  supplierName: string;
  subject: string;
  summary: string;
  receivedAt: string;
  href: string;
}

/** Everything suppliers have sent the demo buyer, newest first. */
export function supplierResponses(inquiries: Inquiry[], rfqs: Rfq[], suppliers: Supplier[]): SupplierResponse[] {
  const name = (id: string) => suppliers.find((s) => s.id === id)?.name ?? "Supplier";

  const messages = inquiries
    .filter((i) => i.mine)
    .flatMap((i) =>
      i.messages
        .filter((m) => m.from === "supplier")
        .map((m, n) => ({
          key: `${i.id}-${n}`,
          kind: "message" as const,
          supplierName: name(i.supplierId),
          subject: i.subject,
          summary: m.body,
          receivedAt: m.sentAt,
          href: `/buyer/inquiries?id=${i.id}`,
        })),
    );

  const quotes = rfqs
    .filter((r) => r.mine)
    .flatMap((r) =>
      r.quotes.map((q) => ({
        key: `${r.id}-${q.supplierId}`,
        kind: "quote" as const,
        supplierName: name(q.supplierId),
        subject: r.productName,
        summary: `${formatPrice(q.unitPrice)} per ${r.unit}, ${q.leadTimeDays} days. ${q.note}`,
        receivedAt: q.receivedAt,
        href: `/buyer/rfqs?id=${r.id}`,
      })),
    );

  return [...messages, ...quotes].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}
