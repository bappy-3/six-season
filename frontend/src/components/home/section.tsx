import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionProps {
  title: string;
  description?: string;
  link?: { label: string; href: string };
  tone?: "white" | "mist";
  children: ReactNode;
  id: string;
}

/** Shared heading rhythm for marketing pages. */
export function Section({ title, description, link, tone = "white", id, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className={cn("py-12 sm:py-16 lg:py-24", tone === "mist" ? "bg-grey-50" : "bg-white")}>
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <h2 id={id} className="text-2xl font-semibold tracking-[-0.026em] sm:text-3xl">
              {title}
            </h2>
            {description ? <p className="mt-3 max-w-xl text-md text-grey-500">{description}</p> : null}
          </div>
          {link ? (
            <Link href={link.href} className="py-1 font-semibold text-green-800 underline decoration-green-200 decoration-2 underline-offset-8 transition-colors hover:decoration-accent-500">
              {link.label}
            </Link>
          ) : null}
        </div>
        <div className="mt-8 lg:mt-12">{children}</div>
      </div>
    </section>
  );
}
