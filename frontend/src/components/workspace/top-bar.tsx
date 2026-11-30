"use client";

import { Menu } from "lucide-react";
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
        <span className="block truncate font-semibold">{identity.name}</span>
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
  const { label, value, hint, href } = figure;
  // Figures are large; a status written in words is set smaller so it fits.
  const numeric = /^[\d,]+$/.test(value);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex h-full min-w-0 flex-col border-b-2 px-4 py-3 transition-colors sm:px-6",
        current ? "border-accent-500" : "border-transparent hover:bg-canvas",
      )}
    >
      <span className="text-xs font-medium text-grey-500">{label}</span>
      <span
        className={cn(
          "tabular block font-display font-semibold",
          numeric ? "text-xl leading-8 tracking-tight" : "text-md leading-8 text-green-800",
        )}
      >
        {value}
      </span>
      <span className="text-xs text-grey-500">{hint}</span>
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
            <span className="block truncate text-lg font-semibold">{page}</span>
          </p>

          <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-5">
            <div className="max-xl:hidden">
              <DhakaClock />
            </div>
            <ButtonLink href="/" variant="outline" className="max-md:hidden">
              View marketplace
            </ButtonLink>
            <Notifications key={pathname} notices={notices} allHref={`/${workspace}`} />
            <div className="border-l border-grey-200 pl-5 max-lg:hidden">
              <Account identity={identity} />
            </div>
          </div>
        </div>
      </header>

      <section aria-label="Account at a glance" className="border-b border-line bg-surface">
        <p className="border-b border-grey-100 px-4 py-1.5 text-sm font-semibold text-green-800 sm:px-6 lg:hidden">{title}</p>
        <ul
          aria-label="Account summary"
          // Values come from this browser's storage, so they are hidden until it has been read.
          className={cn("grid grid-cols-2 lg:grid-cols-4 lg:px-2", !hydrated && "invisible")}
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
        className="flex flex-wrap items-center justify-between gap-2 px-4 pt-2 text-xs text-grey-600 sm:px-6 lg:px-8"
      >
        <p className="min-w-0 flex-1">
          <strong className="font-semibold text-amber-800">Demo workspace.</strong> Sample data; changes stay in this browser.
          <span className="max-md:hidden"> No sign-in is needed.</span>
        </p>
        <ResetDemoButton className="flex min-h-10 shrink-0 items-center gap-1.5 font-semibold text-green-800 hover:underline sm:min-h-control-sm" />
      </section>
    </>
  );
}
