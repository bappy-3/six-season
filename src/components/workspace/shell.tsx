"use client";

import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Building2,
  FileText,
  Heart,
  Inbox,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Reply,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { ResetDemoButton } from "@/components/layout/reset-demo-button";
import { SkipLink } from "@/components/layout/skip-link";
import { SupplierMonogram } from "@/components/market/supplier-monogram";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { useDemoState, useHydrated } from "@/lib/demo-store";
import { useWorkspaceCounts, type CountKey } from "./use-counts";
import { demoSupplierId } from "@/data/activity";
import { suppliers } from "@/data/suppliers";

export type WorkspaceId = "buyer" | "supplier" | "admin";

interface Item {
  label: string;
  href: string;
  icon: LucideIcon;
  count?: CountKey;
}

const workspaces: Record<WorkspaceId, { title: string; items: Item[] }> = {
  buyer: {
    title: "Buyer center",
    items: [
      { label: "Overview", href: "/buyer", icon: LayoutDashboard },
      { label: "Saved products", href: "/buyer/saved-products", icon: Heart, count: "saved" },
      { label: "Inquiries", href: "/buyer/inquiries", icon: MessageSquare, count: "buyerInquiries" },
      { label: "RFQs", href: "/buyer/rfqs", icon: FileText, count: "buyerRfqs" },
      { label: "Supplier responses", href: "/buyer/responses", icon: Reply },
      { label: "Company profile", href: "/buyer/profile", icon: Building2 },
    ],
  },
  supplier: {
    title: "Supplier center",
    items: [
      { label: "Overview", href: "/supplier", icon: LayoutDashboard },
      { label: "Products", href: "/supplier/products", icon: Package },
      { label: "Buyer inquiries", href: "/supplier/inquiries", icon: Inbox, count: "supplierNew" },
      { label: "Leads", href: "/supplier/leads", icon: Target, count: "supplierLeads" },
      { label: "Company profile", href: "/supplier/company", icon: Building2 },
      { label: "Verification", href: "/supplier/verification", icon: BadgeCheck },
    ],
  },
  admin: {
    title: "Admin demo",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
      { label: "Suppliers", href: "/admin/suppliers", icon: Users, count: "adminSuppliers" },
      { label: "Products", href: "/admin/products", icon: Package, count: "adminProducts" },
      { label: "RFQs", href: "/admin/rfqs", icon: FileText, count: "adminRfqs" },
      { label: "Categories", href: "/admin/categories", icon: Target },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
};

const switcher: { id: WorkspaceId; label: string; href: string }[] = [
  { id: "buyer", label: "Buyer", href: "/buyer" },
  { id: "supplier", label: "Supplier", href: "/supplier" },
  { id: "admin", label: "Admin", href: "/admin" },
];

function Identity({ workspace }: { workspace: WorkspaceId }) {
  const { buyer, supplierPatches } = useDemoState();
  const base = suppliers.find((s) => s.id === demoSupplierId)!;
  const supplier = { ...base, ...supplierPatches[demoSupplierId] };
  const identity = {
    buyer: { name: buyer.company, detail: buyer.name },
    supplier: { name: supplier.name, detail: supplier.contact.name },
    admin: { name: "Marketplace team", detail: "Demo administrator" },
  }[workspace];
  return (
    <div className="flex items-center gap-3 rounded-md bg-white/10 p-3">
      <SupplierMonogram name={identity.name} inverse className="size-10" />
      <div className="min-w-0">
        <p className="truncate font-bold text-white">{identity.name}</p>
        <p className="truncate text-xs text-green-100">{identity.detail}</p>
      </div>
    </div>
  );
}

function Sidebar({ workspace, onNavigate }: { workspace: WorkspaceId; onNavigate?: () => void }) {
  const pathname = usePathname();
  const counts = useWorkspaceCounts();
  const hydrated = useHydrated();
  const { title, items } = workspaces[workspace];

  return (
    <div
      data-surface="dark"
      className="flex min-h-full flex-col gap-4 bg-green-900 p-4 text-green-100"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) onNavigate?.();
      }}
    >
      <Logo inverse />
      <div>
        <p className="mb-2 text-md font-bold text-white">{title}</p>
        <Identity workspace={workspace} />
      </div>
      <nav aria-label={title}>
        <ul className="flex flex-col gap-0.5">
          {items.map(({ label, href, icon: Icon, count }) => {
            const active = href === `/${workspace}` ? pathname === href : pathname.startsWith(href);
            const value = count && hydrated ? counts[count] : 0;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-sm px-3 font-semibold transition-colors lg:min-h-10",
                    active ? "bg-white text-green-900" : "hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  {value > 0 ? (
                    <span
                      className={cn(
                        "tabular grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold",
                        active ? "bg-red-700 text-white" : "bg-white/15 text-white",
                      )}
                    >
                      {value}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto flex flex-col gap-3 border-t border-white/15 pt-4">
        <div>
          <p className="mb-1.5 text-xs text-green-200">Switch workspace</p>
          <ul className="grid grid-cols-3 gap-1">
            {switcher.map((s) => (
              <li key={s.id}>
                <Link
                  href={s.href}
                  aria-current={s.id === workspace ? "true" : undefined}
                  className={cn(
                    "flex min-h-10 items-center justify-center rounded-sm border text-xs font-semibold lg:min-h-8",
                    s.id === workspace ? "border-white bg-white/15 text-white" : "border-white/25 hover:bg-white/10",
                  )}
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link href="/" className="flex min-h-10 items-center gap-2 font-semibold hover:text-white hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to marketplace
        </Link>
      </div>
    </div>
  );
}

/** Sidebar layout shared by the buyer, supplier and admin workspaces. */
export function WorkspaceShell({ workspace, children }: { workspace: WorkspaceId; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { title } = workspaces[workspace];

  return (
    <div className="min-h-dvh bg-grey-50 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <SkipLink />
      <aside aria-label="Workspace sidebar" className="bg-green-900 max-lg:hidden">
        <div className="sticky top-0 h-dvh overflow-y-auto bg-green-900">
          <Sidebar workspace={workspace} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-grey-200 bg-white px-4 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-label="Open menu"
            className="-ml-2 grid size-11 place-items-center rounded-sm hover:bg-grey-100"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
          <Logo />
          <p className="ml-auto text-right text-sm font-bold text-green-800">{title}</p>
        </header>

        <section
          aria-label="Demo notice"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs text-amber-800 sm:px-6"
        >
          <p className="min-w-0 flex-1">
            <strong>Demo workspace.</strong> Changes stay in this browser.
            <span className="max-md:hidden"> No sign-in is needed.</span>
          </p>
          <ResetDemoButton className="flex min-h-10 shrink-0 items-center gap-1.5 font-semibold hover:underline sm:min-h-8" />
        </section>

        <main id="main" tabIndex={-1} className="w-full max-w-6xl flex-1 px-4 py-5 outline-none sm:px-6 lg:py-6">
          {children}
        </main>
      </div>

      <Dialog
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        placement="left"
        title={title}
        className="[&_[data-dialog-header]]:py-2 [&>div>div:nth-child(2)]:bg-green-900 [&>div>div:nth-child(2)]:p-0"
      >
        <Sidebar workspace={workspace} onNavigate={() => setMenuOpen(false)} />
      </Dialog>
    </div>
  );
}
