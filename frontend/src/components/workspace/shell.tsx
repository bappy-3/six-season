"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { SkipLink } from "@/components/layout/skip-link";
import { SupplierMonogram } from "@/components/market/supplier-monogram";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/demo-store";
import { isCurrentItem, workspaces, type WorkspaceId } from "./config";
import { WorkspaceTopBar } from "./top-bar";
import { useWorkspaceCounts } from "./use-counts";
import { useWorkspaceSummary } from "./use-summary";

export type { WorkspaceId };

const switcher: { id: WorkspaceId; label: string; href: string }[] = [
  { id: "buyer", label: "Buyer", href: "/buyer" },
  { id: "supplier", label: "Supplier", href: "/supplier" },
  { id: "admin", label: "Admin", href: "/admin" },
];

/** The signed-in account. The drawer shows it because small screens have no room in the top bar. */
function DrawerAccount({ workspace }: { workspace: WorkspaceId }) {
  const { identity } = useWorkspaceSummary(workspace);
  return (
    <div className="flex items-center gap-3 rounded-md bg-white/10 p-3">
      <SupplierMonogram name={identity.name} inverse className="size-10" />
      <div className="min-w-0">
        <p className="truncate font-semibold text-white">{identity.name}</p>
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
        <p className={cn("text-md font-semibold text-white", onNavigate && "mb-2")}>{title}</p>
        {onNavigate ? <DrawerAccount workspace={workspace} /> : null}
      </div>
      <nav aria-label={title}>
        <ul className="flex flex-col gap-0.5">
          {items.map(({ label, href, icon: Icon, count }) => {
            const active = isCurrentItem(workspace, href, pathname);
            const value = count && hydrated ? counts[count] : 0;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-11 items-center gap-3 rounded-sm px-3 font-semibold transition-colors lg:min-h-10",
                    active
                      ? "bg-white text-green-900 before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-accent-500"
                      : "hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  {value > 0 ? (
                    <span
                      className={cn(
                        "tabular grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-semibold",
                        active ? "bg-accent-500 text-white" : "bg-white/15 text-white",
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
        <WorkspaceTopBar workspace={workspace} onOpenMenu={() => setMenuOpen(true)} />

        <main id="main" tabIndex={-1} className="w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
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
