import {
  BadgeCheck,
  BarChart3,
  Building2,
  FileText,
  Heart,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Package,
  Reply,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { CountKey } from "./use-counts";

export type WorkspaceId = "buyer" | "supplier" | "admin";

export interface WorkspaceItem {
  label: string;
  href: string;
  icon: LucideIcon;
  count?: CountKey;
}

export const workspaces: Record<WorkspaceId, { title: string; items: WorkspaceItem[] }> = {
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

/** True when the path is the item's page or, below the overview, one of its children. */
export function isCurrentItem(workspace: WorkspaceId, href: string, pathname: string): boolean {
  return href === `/${workspace}` ? pathname === href : pathname.startsWith(href);
}
