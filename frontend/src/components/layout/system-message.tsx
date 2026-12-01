import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

/** Full-page message for addresses that do not exist and pages that fail to render. */
export function SystemMessage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="container-page py-6">
        <Logo />
      </header>
      <main className="container-page flex flex-1 flex-col items-center justify-center pb-24 text-center">
        <div className="surface w-full max-w-xl px-6 py-12 sm:px-12">
          {/* The short stroke of flag red that also marks the home headline panel. */}
          <span aria-hidden="true" className="mx-auto block h-1 w-14 rounded-full bg-accent-500" />
          <h1 className="mt-6 type-page">{title}</h1>
          <p className="mx-auto mt-3 max-w-md type-lead">{description}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">{children}</div>
        </div>
      </main>
    </div>
  );
}
