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
    <section aria-labelledby={id} className={cn("py-10 lg:py-14", tone === "mist" && "bg-grey-50")}>
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id={id} className="text-xl font-bold sm:text-2xl">
              {title}
            </h2>
            {description ? <p className="mt-1.5 max-w-2xl text-grey-600">{description}</p> : null}
          </div>
          {link ? (
            <Link href={link.href} className="py-1.5 font-semibold text-green-700 hover:text-green-900 hover:underline">
              {link.label}
            </Link>
          ) : null}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}
