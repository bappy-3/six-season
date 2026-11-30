import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { placeImage } from "@/data/places";
import { CategoryRail } from "./category-rail";
import { SourcingDesk } from "./sourcing-desk";

const popular = [
  { label: "Jute bags", href: "/products?q=jute%20bags" },
  { label: "Cotton T-shirts", href: "/products?q=t-shirts" },
  { label: "Leather wallets", href: "/products?q=wallets" },
  { label: "Tableware", href: "/products?q=tableware" },
  { label: "Spices", href: "/products?q=spices" },
];

/** Three columns, as in a trade directory: categories, the headline, and a request form. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="border-b border-grey-200 bg-grey-50">
      <div className="container-page grid gap-4 py-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-3 xl:grid-cols-[15rem_minmax(0,1fr)_18.5rem]">
        {/* The headline comes first in the document and sits in the middle column on wide screens. */}
        <div
          data-surface="dark"
          className="flex min-w-0 flex-col overflow-hidden rounded-md bg-green-900 text-white lg:col-start-2 lg:row-start-1"
        >
          <div className="relative min-h-44 flex-1 sm:min-h-56">
            <Image
              src={placeImage("hero-port")}
              alt="Stacked shipping containers, cranes and a vessel at the Port of Chattogram"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 80rem) 44rem, (min-width: 64rem) 75vw, 100vw"
              className="object-cover object-[50%_62%]"
            />
            <p className="absolute right-0 bottom-0 rounded-tl-sm bg-green-900 px-2.5 pt-1 text-xs text-green-100">
              Port of Chattogram
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <h1 id="hero-title" className="text-3xl leading-[1.1] font-extrabold [font-stretch:116%] xl:text-[2.5rem]">
              Discover Quality Products from Bangladesh.
            </h1>
            <p className="mt-3 max-w-xl text-md text-green-100">
              Source directly from Bangladeshi manufacturers and suppliers. Explore products, connect with businesses,
              and build global trade opportunities.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/products" size="lg" variant="inverse" className="max-sm:w-full">
                Browse products
              </ButtonLink>
              <ButtonLink
                href="/suppliers"
                size="lg"
                variant="ghost"
                className="border-white/50 text-white hover:bg-white/10 hover:text-white max-sm:w-full"
              >
                Find suppliers
              </ButtonLink>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 border-t border-white/15 pt-3 text-sm">
              <h2 className="font-semibold tracking-normal text-green-200 [font-stretch:100%]">Popular searches</h2>
              <ul className="flex flex-wrap gap-x-4">
                {popular.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="block py-1 underline decoration-white/35 underline-offset-4 hover:decoration-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <CategoryRail className="lg:col-start-1 lg:row-start-1" />
        <SourcingDesk className="lg:col-span-2 xl:col-span-1 xl:col-start-3 xl:row-start-1" />
      </div>
    </section>
  );
}
