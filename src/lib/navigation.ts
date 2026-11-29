export interface NavItem {
  label: string;
  href: string;
}

export const primaryNav: NavItem[] = [
  { label: "Products", href: "/products" },
  { label: "Suppliers", href: "/suppliers" },
  { label: "Request quotation", href: "/rfq" },
  { label: "About", href: "/about" },
];

export const workspaceNav: NavItem[] = [
  { label: "Buyer center", href: "/buyer" },
  { label: "Supplier center", href: "/supplier" },
  { label: "Admin demo", href: "/admin" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "For buyers",
    items: [
      { label: "Browse products", href: "/products" },
      { label: "Find suppliers", href: "/suppliers" },
      { label: "Post a request for quotation", href: "/rfq" },
      { label: "Saved products", href: "/buyer/saved-products" },
      { label: "My inquiries", href: "/buyer/inquiries" },
    ],
  },
  {
    title: "For suppliers",
    items: [
      { label: "Register your company", href: "/supplier/register" },
      { label: "Supplier center", href: "/supplier" },
      { label: "Manage products", href: "/supplier/products" },
      { label: "Verification status", href: "/supplier/verification" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About the platform", href: "/about" },
      { label: "Admin demo", href: "/admin" },
    ],
  },
];

/** True when the current path is the item's page or one of its children. */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
