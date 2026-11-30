"use client";

import { Menu, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { ResetDemoButton } from "@/components/layout/reset-demo-button";
import { SupplierMonogram } from "@/components/market/supplier-monogram";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/demo-store";
import { isCurrentItem, workspaces, type WorkspaceId } from "./config";
import { DhakaClock } from "./dhaka-clock";
import { Notifications } from "./notifications";
import { useWorkspaceSummary, type Figure, type Identity } from "./use-summary";

function Account({ identity }: { identity: Identity }) {
  const body = (
    <>
      <SupplierMonogram name={identity.name} className="size-10 text-base" />
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-bold">{identity.name}</span>
        <span className="block truncate text-xs text-grey-500">{identity.detail}</span>
      </span>
    </>
  );
  const className = "flex max-w-60 min-w-0 items-center gap-2.5 rounded-sm";
  return identity.href ? (
    <Link href={identity.href} className={cn(className, "hover:text-green-800")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

function FigureLink({ figure, current }: { figure: Figure; current: boolean }) {
  const { label, value, hint, href, icon: Icon } = figure;
  // Figures are large; a status written in words is set smaller so it fits.
  const numeric = /^[\d,]+$/.test(value);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "group flex h-full min-w-0 items-start gap-3 border-b-3 px-4 py-3 sm:px-5",
        current ? "border-red-700 bg-red-50/60" : "border-transparent hover:bg-grey-50",
      )}
    >
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-sm bg-green-50 text-green-700 max-xl:hidden">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-grey-600">{label}</span>
        <span
          className={cn(
            "tabular block font-extrabold [font-stretch:112%]",
            numeric ? "text-2xl leading-8" : "text-md leading-8 text-green-800",
          )}
        >
          {value}
        </span>
        <span className="block text-xs text-grey-500">{hint}</span>
      </span>
    </Link>
  );
}

/** Top bar of the dashboards: where you are, who you are, and what needs doing. */
export function WorkspaceTopBar({ workspace, onOpenMenu }: { workspace: WorkspaceId; onOpenMenu: () => void }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { identity, figures, notices } = useWorkspaceSummary(workspace);
  const { title, items } = workspaces[workspace];
  const page = items.find((item) => isCurrentItem(workspace, item.href, pathname))?.label ?? title;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-grey-200 bg-white">
        <div className="relative flex min-h-16 items-center gap-3 px-4 sm:gap-5 sm:px-6">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-haspopup="dialog"
            aria-label="Open menu"
            className="-ml-2 grid size-11 place-items-center rounded-sm hover:bg-grey-100 lg:hidden"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
          <Logo className="lg:hidden" />
          <p className="min-w-0 leading-tight max-lg:hidden">
            <span className="block text-xs text-grey-500">{title}</span>
            <span className="block truncate text-lg font-bold">{page}</span>
          </p>

          <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-5">
            <div className="max-xl:hidden">
              <DhakaClock />
            </div>
            <ButtonLink href="/" variant="outline" className="max-md:hidden">
              <Store className="size-4.5" aria-hidden="true" />
              View marketplace
            </ButtonLink>
            <Notifications key={pathname} notices={notices} allHref={`/${workspace}`} />
            <div className="border-l border-grey-200 pl-5 max-lg:hidden">
              <Account identity={identity} />
            </div>
          </div>
        </div>
      </header>

      <section aria-label="Account at a glance" className="border-b border-grey-200 bg-white">
        <p className="border-b border-grey-100 px-4 py-1.5 text-sm font-bold text-green-800 sm:px-6 lg:hidden">{title}</p>
        <ul
          aria-label="Account summary"
          // Values come from this browser's storage, so they are hidden until it has been read.
          className={cn("grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-grey-100", !hydrated && "invisible")}
        >
          {figures.map((figure) => (
            <li key={figure.label} className="min-w-0">
              <FigureLink figure={figure} current={pathname === figure.href} />
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-label="Demo notice"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-1 text-xs text-amber-800 sm:px-6"
      >
        <p className="min-w-0 flex-1">
          <strong>Demo workspace.</strong> Sample data; changes stay in this browser.
          <span className="max-md:hidden"> No sign-in is needed.</span>
        </p>
        <ResetDemoButton className="flex min-h-10 shrink-0 items-center gap-1.5 font-semibold hover:underline sm:min-h-8" />
      </section>
    </>
  );
}
