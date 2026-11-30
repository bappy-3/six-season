"use client";

import { Heart, Menu, MessageSquare } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { categories } from "@/data/categories";
import { cn } from "@/lib/cn";
import { useDemoState, useHydrated, usePublicProducts } from "@/lib/demo-store";
import { isActivePath, primaryNav, workspaceNav } from "@/lib/navigation";
import { CategoryMenu } from "./category-menu";
import { SearchBar } from "./search-bar";

function UtilityBar() {
  return (
    <div data-surface="dark" className="bg-green-950 text-green-200">
      <div className="container-page flex min-h-9 items-center justify-between gap-4 text-xs">
        <p className="py-1.5">
          <span className="font-semibold text-white">Demonstration site.</span> All companies, products and prices are
          sample data.
        </p>
        <nav aria-label="Workspaces" className="hidden md:block">
          <ul className="-mr-3 flex items-center gap-1">
            {workspaceNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block rounded-xs px-3 py-2 font-medium transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

function HeaderAction({
  href,
  label,
  icon: Icon,
  count,
}: {
  href: string;
  label: string;
  icon: typeof Heart;
  count: number;
}) {
  return (
    <Link
      href={href}
      className="relative flex min-w-15 flex-col items-center gap-1 rounded-sm px-2 py-1.5 text-xs font-medium text-grey-600 transition-colors hover:bg-grey-100 hover:text-green-800"
    >
      <Icon className="size-5" aria-hidden="true" />
      {label}
      {count > 0 ? (
        <span className="tabular absolute top-0 right-1.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent-500 px-1 text-[0.6875rem] font-semibold text-white">
          {count}
          <span className="sr-only"> items</span>
        </span>
      ) : null}
    </Link>
  );
}

function MobileMenu({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const linkClass = (href: string) =>
    cn(
      "flex min-h-11 items-center border-l-3 px-3 font-semibold",
      isActivePath(pathname, href) ? "border-accent-500 bg-grey-50 text-ink" : "border-transparent text-ink hover:bg-grey-50",
    );
  return (
    <Dialog open={open} onClose={onClose} placement="left" title="Menu">
      <nav
        aria-label="Mobile"
        className="-mx-2 flex flex-col gap-5"
        // Any link inside the drawer closes it.
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) onClose();
        }}
      >
        <ul>
          <li>
            <Link href="/" className={cn(linkClass("/home"), pathname === "/" && "border-accent-500 bg-grey-50")}>
              Home
            </Link>
          </li>
          {primaryNav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={linkClass(item.href)}>
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/supplier/register" className={linkClass("/supplier/register")}>
              Register as a supplier
            </Link>
          </li>
        </ul>
        <div className="border-t border-grey-200 pt-4">
          <p className="px-3 text-sm font-semibold text-grey-500">Categories</p>
          <ul className="mt-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} className="flex min-h-11 items-center px-3 text-grey-700">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-grey-200 pt-4">
          <p className="px-3 text-sm font-semibold text-grey-500">Workspaces</p>
          <ul className="mt-1">
            {workspaceNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex min-h-11 items-center px-3 text-grey-700">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </Dialog>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { savedIds, inquiries } = useDemoState();
  const hydrated = useHydrated();
  const products = usePublicProducts();
  const savedCount = hydrated ? products.filter((p) => savedIds.includes(p.id)).length : 0;
  const openInquiries = hydrated
    ? inquiries.filter((i) => i.mine && i.status !== "closed").length
    : 0;

  return (
    <header className="relative z-30 bg-white">
      <UtilityBar />
      <div className="container-page flex flex-wrap items-center gap-x-2 gap-y-3 py-3 xs:gap-x-4 lg:flex-nowrap lg:gap-x-6 lg:py-4 xl:gap-x-10">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-haspopup="dialog"
          className="-ml-2 grid size-11 place-items-center rounded-sm text-ink hover:bg-grey-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-6" aria-hidden="true" />
        </button>
        <Logo />
        <SearchBar
          key={pathname}
          defaultScope={pathname.startsWith("/suppliers") ? "suppliers" : "products"}
          className="order-last min-w-0 basis-full lg:order-none lg:max-w-3xl lg:flex-1 lg:basis-0"
        />
        <div className="ml-auto flex shrink-0 items-center gap-1 lg:gap-2">
          <HeaderAction href="/buyer/saved-products" label="Saved" icon={Heart} count={savedCount} />
          <div className="max-sm:hidden">
            <HeaderAction href="/buyer/inquiries" label="Inquiries" icon={MessageSquare} count={openInquiries} />
          </div>
          <ButtonLink href="/rfq" variant="accent" size="lg" className="ml-1 max-lg:hidden xl:ml-3">
            Post an RFQ
          </ButtonLink>
        </div>
      </div>
      <div className="relative border-b border-grey-200 max-lg:hidden">
        <div className="container-page flex items-center gap-4">
          <CategoryMenu key={pathname} />
          <nav aria-label="Primary">
            <ul className="flex">
              {primaryNav.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-12 items-center px-3.5 font-medium transition-colors duration-200",
                        // The rule grows out from the centre on hover and stays for the current section.
                        "after:absolute after:inset-x-3.5 after:bottom-0 after:h-0.5 after:transition-transform after:duration-200",
                        active
                          ? "text-ink after:scale-x-100 after:bg-accent-500"
                          : "text-grey-700 after:scale-x-0 after:bg-grey-300 hover:text-ink hover:after:scale-x-100",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Link
            href="/supplier/register"
            className="ml-auto flex h-12 items-center font-semibold text-green-800 underline-offset-4 transition-colors hover:text-green-950 hover:underline"
          >
            Register as a supplier
          </Link>
        </div>
      </div>
      <div className="border-b border-grey-200 lg:hidden" />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} />
    </header>
  );
}
