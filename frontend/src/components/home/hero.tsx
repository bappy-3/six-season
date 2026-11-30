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
    <section aria-labelledby="hero-title" className="bg-grey-50">
      <div className="container-page grid gap-6 py-4 sm:py-6 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_20rem]">
        {/* The headline comes first in the document and sits in the middle column on wide screens. */}
        <div
          data-surface="dark"
          className="@container relative isolate flex min-w-0 flex-col justify-end overflow-hidden rounded-lg bg-green-950 text-white lg:col-start-2 lg:row-start-1 xl:min-h-[36rem]"
        >
          {/* On small screens the photograph sits above the text; on wide screens it fills the panel. */}
          <div className="absolute inset-x-0 top-0 -z-10 h-72 sm:h-96 lg:h-full">
            <Image
              src={placeImage("hero-dusk")}
              alt="Cranes and cargo ships lit at dusk at the Port of Chattogram, with a boatman crossing the river"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 90rem) 60rem, (min-width: 64rem) 80vw, 100vw"
              className="object-cover object-[42%_0%]"
            />
            {/* One shade, rising from the foot of the picture, carries the text. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-green-950 from-2% via-green-950/55 via-32% to-transparent to-65% lg:from-black/85 lg:from-0% lg:via-black/60 lg:via-42% lg:to-74%"
            />
          </div>
          <div className="px-5 pt-56 pb-5 sm:px-8 sm:pt-72 sm:pb-6 lg:pt-56 xl:px-10">
            {/* Sized from the panel's own width, so it holds two lines on desktop. */}
            <h1
              id="hero-title"
              className="text-[clamp(2.125rem,6.1cqw,3.125rem)] leading-[1.1] font-bold tracking-[-0.03em]"
            >
              Discover Quality Products from Bangladesh.
            </h1>
            <p className="mt-4 max-w-[35rem] text-md leading-relaxed text-white/90">
              Source directly from Bangladeshi manufacturers and suppliers. Explore products, connect with businesses,
              and build global trade opportunities.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/products" size="lg" variant="inverse" className="px-7 max-sm:w-full">
                Browse products
              </ButtonLink>
              <ButtonLink
                href="/suppliers"
                size="lg"
                variant="ghost"
                className="border-white/40 px-7 text-white hover:border-white hover:bg-white/10 hover:text-white max-sm:w-full"
              >
                Find suppliers
              </ButtonLink>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <h2 className="font-sans font-medium tracking-normal text-white/75">Popular searches</h2>
              <ul className="flex flex-wrap gap-1.5">
                {popular.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex min-h-8 items-center rounded-sm bg-white/10 px-3 transition-colors hover:bg-white hover:text-green-950"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {/* The caption closes the panel, as it would under a magazine photograph. */}
            {/* The rule above the caption opens with a short stroke of flag red. */}
            <p className="relative mt-4 border-t border-white/15 pt-3 text-xs text-white/75 before:absolute before:-top-0.5 before:left-0 before:h-0.75 before:w-14 before:bg-accent-500">
              Port of Chattogram. Photograph by Ashfaque Faruquee.
            </p>
          </div>
        </div>

        <CategoryRail className="lg:col-start-1 lg:row-start-1" />
        <SourcingDesk className="lg:col-span-2 xl:col-span-1 xl:col-start-3 xl:row-start-1" />
      </div>
    </section>
  );
}
