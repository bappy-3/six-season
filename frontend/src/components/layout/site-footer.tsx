import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { categories } from "@/data/categories";
import { footerNav, type NavItem } from "@/lib/navigation";
import { ResetDemoButton } from "./reset-demo-button";

/** The six seasons of the Bangla calendar. */
const seasons = [
  { bangla: "গ্রীষ্ম", name: "Grishmo", meaning: "Summer", colour: "bg-accent-500" },
  { bangla: "বর্ষা", name: "Borsha", meaning: "Monsoon", colour: "bg-green-300" },
  { bangla: "শরৎ", name: "Shorot", meaning: "Early autumn", colour: "bg-grey-200" },
  { bangla: "হেমন্ত", name: "Hemonto", meaning: "Late autumn", colour: "bg-amber-200" },
  { bangla: "শীত", name: "Sheet", meaning: "Winter", colour: "bg-green-100" },
  { bangla: "বসন্ত", name: "Boshonto", meaning: "Spring", colour: "bg-accent-300" },
];

function Column({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-base font-semibold text-white">{title}</h2>
      <ul className="mt-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="block py-1.5 text-green-100 hover:text-white hover:underline sm:py-1">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer data-surface="dark" className="bg-green-900 text-green-100">
      <div className="border-b border-white/10">
        <ul className="container-page grid grid-cols-3 gap-x-3 py-8 md:grid-cols-6" aria-label="The six seasons of Bangladesh">
          {seasons.map((season) => (
            <li key={season.name} className="pr-3 pb-2">
              <span className={`block h-0.5 w-full ${season.colour}`} aria-hidden="true" />
              <span lang="bn" className="mt-2 block text-md font-semibold text-white">
                {season.bangla}
              </span>
              <span className="block text-xs">
                {season.name}
                <span className="block text-green-200">{season.meaning}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="container-page grid grid-cols-2 gap-x-5 gap-y-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr_0.8fr] lg:gap-x-10 lg:py-16">
        <div className="col-span-2 lg:col-span-1">
          <Logo inverse />
          <p className="mt-4 max-w-xs text-white">Connecting Bangladeshi manufacturers to global markets.</p>
          <p className="mt-1 text-green-200">From Bangladesh to the world.</p>
        </div>
        <Column
          title="Categories"
          items={categories.map((c) => ({ label: c.name, href: `/products?category=${c.slug}` }))}
        />
        {footerNav.map((column) => (
          <Column key={column.title} title={column.title} items={column.items} />
        ))}
      </div>

      <div className="border-t border-white/10 bg-green-950">
        <div className="container-page flex flex-col gap-3 py-5 text-xs md:flex-row md:items-center md:justify-between">
          <p className="max-w-3xl">
            This is a frontend demonstration. Suppliers, products, prices, statistics and transactions are fictional
            sample data, no company shown has been verified, and no form sends information anywhere.
          </p>
          <ResetDemoButton className="flex min-h-10 shrink-0 items-center gap-1.5 self-start rounded-sm border border-white/30 px-3 font-semibold text-white hover:bg-white/10" />
        </div>
      </div>
    </footer>
  );
}
