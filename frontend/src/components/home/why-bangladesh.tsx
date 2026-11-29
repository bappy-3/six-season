import { Anchor, Factory, Ship } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { img } from "@/data/categories";
import { Section } from "./section";

const strengths = [
  {
    title: "Ready-made garments",
    text: "One of the world's largest apparel exporting countries, with deep experience in knit, denim and woven programmes.",
    image: "scene-stitch",
    href: "/products?category=apparel-textiles",
    link: "Apparel suppliers and products",
  },
  {
    title: "Jute, the golden fibre",
    text: "A long-established jute economy, from retted fibre to yarn, hessian, sacks and finished bags.",
    image: "scene-jute-retting",
    href: "/products?category=jute-handicrafts",
    link: "Jute and craft products",
  },
  {
    title: "Tea, rice and food",
    text: "Tea gardens in Sylhet and a broad agricultural base supplying food processors and packers.",
    image: "scene-tea-garden",
    href: "/products?category=food-agriculture",
    link: "Food and agriculture products",
  },
];

const route = [
  { icon: Factory, title: "Factory", text: "Production in Dhaka, Gazipur, Narayanganj, Khulna, Chattogram and Sylhet." },
  { icon: Anchor, title: "Port of loading", text: "Sea freight leaves through Chattogram or Mongla; urgent cargo flies from Dhaka." },
  { icon: Ship, title: "Your market", text: "Terms such as FOB, CFR or CIF set where the supplier's responsibility ends." },
];

export function WhyBangladesh() {
  return (
    <Section
      id="bangladesh-title"
      title="From Bangladesh to the world"
      description="Manufacturing strengths international buyers come for, and the way goods reach them."
      link={{ label: "About the platform", href: "/about" }}
    >
      <ul className="grid gap-5 md:grid-cols-3">
        {strengths.map((s) => (
          <li key={s.title} className="flex flex-col">
            <div className="relative aspect-3/2 overflow-hidden rounded-md bg-grey-100">
              <Image src={img(s.image)} alt="" fill sizes="(min-width: 48rem) 33vw, 100vw" className="object-cover" />
            </div>
            <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
            <p className="mt-1 text-grey-600">{s.text}</p>
            <Link href={s.href} className="mt-auto self-start pt-2 pb-1 font-semibold text-green-700 hover:text-green-900 hover:underline">
              {s.link}
            </Link>
          </li>
        ))}
      </ul>

      {/* A trade lane: vertical on phones, horizontal from tablet width. */}
      <ol
        className="mt-10 ml-1.5 grid gap-6 border-l-2 border-green-700 md:ml-0 md:grid-cols-3 md:gap-5 md:border-t-2 md:border-l-0"
        aria-label="How goods reach the buyer"
      >
        {route.map(({ icon: Icon, title, text }) => (
          <li key={title} className="relative flex gap-3 pl-5 md:pt-5 md:pl-0">
            <span
              className="absolute top-1 -left-2 size-3.5 rounded-full border-2 border-green-700 bg-white md:-top-2 md:left-0"
              aria-hidden="true"
            />
            <Icon className="mt-0.5 size-6 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <h3 className="font-bold tracking-normal [font-stretch:100%]">{title}</h3>
              <p className="text-sm text-grey-600">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
