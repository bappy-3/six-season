"use client";

import {
  BadgeCheck,
  CircleCheck,
  FileText,
  Heart,
  Inbox,
  MessageSquare,
  Package,
  Reply,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import { verificationLabels } from "@/components/market/status-badge";
import { demoSupplierId } from "@/data/activity";
import { useAllProducts, useAllSuppliers, useDemoState, usePublicProducts } from "@/lib/demo-store";
import { formatDate, formatQuantity } from "@/lib/format";
import { leadsFor } from "@/lib/leads";
import { supplierResponses } from "@/lib/responses";
import type { WorkspaceId } from "./config";

export interface Figure {
  label: string;
  value: string;
  hint: string;
  href: string;
  icon: LucideIcon;
}

export interface Notice {
  key: string;
  title: string;
  detail: string;
  /** ISO date, when the record has one. */
  at?: string;
  href: string;
}

export interface Identity {
  name: string;
  detail: string;
  href?: string;
}

export interface Summary {
  identity: Identity;
  /** The headline figures for the account. */
  figures: Figure[];
  /** Records waiting for this account to act, newest first. */
  notices: Notice[];
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const newestFirst = (a: Notice, b: Notice) => (b.at ?? "").localeCompare(a.at ?? "");

/** Everything the dashboard top bar reports, derived from the demonstration records. */
export function useWorkspaceSummary(workspace: WorkspaceId): Summary {
  const { buyer, savedIds, inquiries, rfqs, applications } = useDemoState();
  const products = useAllProducts();
  const visible = usePublicProducts();
  const suppliers = useAllSuppliers();
  const me = suppliers.find((s) => s.id === demoSupplierId)!;
  const supplierName = (id: string) => suppliers.find((s) => s.id === id)?.name ?? "Supplier";

  if (workspace === "buyer") {
    const mine = inquiries.filter((i) => i.mine);
    const open = mine.filter((i) => i.status !== "closed");
    const unanswered = open.filter((i) => i.messages.at(-1)?.from === "supplier");
    const activeRfqs = rfqs.filter((r) => r.mine && r.status !== "closed");
    const quotes = activeRfqs.reduce((sum, r) => sum + r.quotes.length, 0);
    const responses = supplierResponses(inquiries, rfqs, suppliers);
    const saved = visible.filter((p) => savedIds.includes(p.id)).length;

    return {
      identity: { name: buyer.company, detail: `${buyer.name}, ${buyer.city}`, href: "/buyer/profile" },
      figures: [
        { label: "Open inquiries", value: String(open.length), hint: `${unanswered.length} awaiting your reply`, href: "/buyer/inquiries", icon: MessageSquare },
        { label: "Active RFQs", value: String(activeRfqs.length), hint: `${plural(quotes, "quote")} to compare`, href: "/buyer/rfqs", icon: FileText },
        {
          label: "Supplier responses",
          value: String(responses.length),
          hint: responses[0] ? `Latest ${formatDate(responses[0].receivedAt)}` : "None yet",
          href: "/buyer/responses",
          icon: Reply,
        },
        { label: "Saved products", value: String(saved), hint: "On your shortlist", href: "/buyer/saved-products", icon: Heart },
      ],
      notices: [
        ...unanswered.map((i) => ({
          key: i.id,
          title: `${supplierName(i.supplierId)} replied`,
          detail: i.subject,
          at: i.messages.at(-1)?.sentAt,
          href: `/buyer/inquiries?id=${i.id}`,
        })),
        ...activeRfqs
          .filter((r) => r.quotes.length > 0)
          .map((r) => ({
            key: r.id,
            title: `${plural(r.quotes.length, "quote")} to compare`,
            detail: r.productName,
            at: r.quotes.map((q) => q.receivedAt).sort().at(-1),
            href: `/buyer/rfqs?id=${r.id}`,
          })),
      ].sort(newestFirst),
    };
  }

  if (workspace === "supplier") {
    const mine = inquiries.filter((i) => i.supplierId === me.id);
    const fresh = mine.filter((i) => i.status === "new");
    const leads = leadsFor(me, rfqs);
    const unquoted = leads.filter((r) => !r.quotes.some((q) => q.supplierId === me.id));
    const listings = products.filter((p) => p.supplierId === me.id);
    const live = listings.filter((p) => p.status === "published").length;

    return {
      identity: { name: me.name, detail: `${me.contact.name}, ${me.location}`, href: "/supplier/company" },
      figures: [
        { label: "Verification", value: verificationLabels[me.status], hint: "Illustrative status", href: "/supplier/verification", icon: BadgeCheck },
        { label: "New inquiries", value: String(fresh.length), hint: `${mine.length} in total`, href: "/supplier/inquiries", icon: Inbox },
        { label: "Leads to quote", value: String(unquoted.length), hint: plural(leads.length, "matching request"), href: "/supplier/leads", icon: Target },
        { label: "Live listings", value: String(live), hint: `${listings.length - live} not yet public`, href: "/supplier/products", icon: Package },
      ],
      notices: [
        ...fresh.map((i) => ({
          key: i.id,
          title: `New inquiry from ${i.buyer.company}`,
          detail: i.subject,
          at: i.createdAt,
          href: `/supplier/inquiries?id=${i.id}`,
        })),
        ...unquoted.map((r) => ({
          key: r.id,
          title: "Lead waiting for your quote",
          detail: `${r.productName}, ${formatQuantity(r.quantity, r.unit)} to ${r.destination}`,
          at: r.createdAt,
          href: "/supplier/leads",
        })),
      ].sort(newestFirst),
    };
  }

  const pendingApplications = applications.filter((a) => a.status === "pending");
  const underReview = suppliers.filter((s) => s.status === "under-review");
  const pendingProducts = products.filter((p) => p.status === "pending");
  const openRfqs = rfqs.filter((r) => r.status === "open");

  return {
    identity: { name: "Marketplace team", detail: "Demo administrator" },
    figures: [
      {
        label: "Supplier reviews",
        value: String(pendingApplications.length + underReview.length),
        hint: plural(pendingApplications.length, "new application"),
        href: "/admin/suppliers",
        icon: Users,
      },
      { label: "Products to review", value: String(pendingProducts.length), hint: "Awaiting publication", href: "/admin/products", icon: Package },
      { label: "Open RFQs", value: String(openRfqs.length), hint: `${plural(rfqs.length, "request")} in total`, href: "/admin/rfqs", icon: FileText },
      {
        label: "Published listings",
        value: String(products.filter((p) => p.status === "published").length),
        hint: plural(suppliers.filter((s) => s.status !== "suspended").length, "active supplier"),
        href: "/admin/products?status=published",
        icon: CircleCheck,
      },
    ],
    notices: [
      ...pendingApplications.map((a) => ({
        key: a.id,
        title: "Supplier application",
        detail: a.companyName,
        at: a.submittedAt,
        href: "/admin/suppliers",
      })),
      ...openRfqs.map((r) => ({
        key: r.id,
        title: "Request waiting for matching",
        detail: r.productName,
        at: r.createdAt,
        href: "/admin/rfqs",
      })),
      ...underReview.map((s) => ({
        key: s.id,
        title: "Supplier under review",
        detail: s.name,
        href: "/admin/suppliers?view=suppliers",
      })),
      ...pendingProducts.map((p) => ({
        key: p.id,
        title: "Listing waiting for review",
        detail: `${p.name}, from ${supplierName(p.supplierId)}`,
        href: "/admin/products",
      })),
    ].sort(newestFirst),
  };
}
