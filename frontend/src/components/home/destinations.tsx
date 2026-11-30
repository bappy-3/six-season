"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { mapSize, outline, points } from "@/data/bangladesh-map";
import { places } from "@/data/places";
import type { SupplierLocation } from "@/data/types";
import { cn } from "@/lib/cn";
import { usePublicSuppliers } from "@/lib/demo-store";
import { Section } from "./section";

/** A square marks a seaport, a dot marks a supplier district. */
function PortMark({ x, y }: { x: number; y: number }) {
  return <rect x={x - 5} y={y - 5} width="10" height="10" className="fill-ink stroke-white" strokeWidth="2" />;
}

function BangladeshMap({ active }: { active: SupplierLocation | null }) {
  // Chattogram is both a district and a port, so its port mark sits just below the dot.
  const chattogramPort = { x: points.Chattogram.x - 2, y: points.Chattogram.y + 17 };

  return (
    <svg
      viewBox={`0 0 ${mapSize.width} ${mapSize.height}`}
      role="img"
      aria-label="Map of Bangladesh marking the six supplier districts and the seaports at Chattogram and Mongla"
      className="mx-auto h-auto w-full max-w-sm"
    >
      <path d={outline} className="fill-green-100 stroke-green-700" strokeWidth="1.25" strokeLinejoin="round" />
      <PortMark {...points.Mongla} />
      <PortMark {...chattogramPort} />
      <text
        x={points.Mongla.x}
        y={points.Mongla.y + 22}
        textAnchor="middle"
        className="fill-grey-700 stroke-white text-[13px] font-semibold [paint-order:stroke]"
        strokeWidth="3.5"
        strokeLinejoin="round"
      >
        Mongla port
      </text>
      {places.map(({ name, pin, label }) => {
        const on = active === name;
        return (
          <g key={name}>
            {on ? <circle cx={pin.x} cy={pin.y} r="15" className="fill-red-700/20" /> : null}
            <circle cx={pin.x} cy={pin.y} r={on ? 8 : 6} className="fill-red-700 stroke-white" strokeWidth="2" />
            <text
              x={pin.x + label.dx}
              y={pin.y + label.dy}
              textAnchor={label.anchor}
              // The white halo keeps names readable where they cross the border.
              className={cn("stroke-white [paint-order:stroke]", on ? "fill-red-800 text-[17px] font-extrabold" : "fill-ink text-[15px] font-semibold")}
              strokeWidth="3.5"
              strokeLinejoin="round"
            >
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Destinations() {
  const suppliers = usePublicSuppliers();
  const [active, setActive] = useState<SupplierLocation | null>(null);

  return (
    <Section
      id="destinations-title"
      title="Popular sourcing destinations"
      description="Where the sample suppliers are based. Sea freight leaves through Chattogram or Mongla; urgent cargo flies from Dhaka."
      tone="mist"
    >
      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6">
        <figure className="flex flex-col justify-center rounded-md border border-grey-200 bg-white p-4">
          <BangladeshMap active={active} />
          <figcaption className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 border-t border-grey-100 pt-3 text-xs text-grey-600">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-red-700" aria-hidden="true" />
              Supplier district
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 bg-ink" aria-hidden="true" />
              Seaport
            </span>
          </figcaption>
        </figure>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {places.map((place) => {
            const count = suppliers.filter((s) => s.location === place.name).length;
            return (
              <li key={place.name}>
                <Link
                  href={`/suppliers?location=${place.name}`}
                  onPointerEnter={() => setActive(place.name)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(place.name)}
                  onBlur={() => setActive(null)}
                  className="group flex h-full flex-col overflow-hidden rounded-md border border-grey-200 bg-white transition-[border-color,box-shadow] hover:border-red-700 hover:shadow-lift"
                >
                  <span className="relative block aspect-3/2 min-h-0 w-full flex-1 bg-grey-100">
                    <Image
                      src={place.image}
                      alt=""
                      fill
                      sizes="(min-width: 64rem) 16rem, (min-width: 48rem) 33vw, 50vw"
                      className="object-cover"
                    />
                  </span>
                  <span className="block p-3">
                    <span className="block text-md font-bold group-hover:text-red-700">{place.name}</span>
                    <span className="block text-sm leading-snug text-grey-600">{place.knownFor}</span>
                    <span className="tabular mt-1 block text-sm font-semibold text-green-700">
                      {count} {count === 1 ? "supplier" : "suppliers"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-3 text-xs text-grey-500">
        Photographs are illustrative.{" "}
        <Link href="/about#photo-credits" className="py-1 font-semibold underline underline-offset-2 hover:text-ink">
          Photo credits
        </Link>
      </p>
    </Section>
  );
}
