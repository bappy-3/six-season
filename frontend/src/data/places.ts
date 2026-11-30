import { points } from "./bangladesh-map";
import type { SupplierLocation } from "./types";

export const placeImage = (name: string) => `/images/places/${name}.webp`;

export interface Place {
  name: SupplierLocation;
  /** Goods the district is associated with in the sample catalogue. */
  knownFor: string;
  image: string;
  /** Pin position on the map, and which side of the pin its label sits. */
  pin: { x: number; y: number };
  label: { dx: number; dy: number; anchor: "start" | "middle" | "end" };
}

/** Where the sample suppliers are based. */
export const places: Place[] = [
  {
    name: "Dhaka",
    knownFor: "Denim, leather goods, home textiles",
    image: placeImage("dhaka"),
    pin: points.Dhaka,
    label: { dx: -12, dy: 5, anchor: "end" },
  },
  {
    name: "Gazipur",
    knownFor: "Knitwear and ceramic tableware",
    image: placeImage("gazipur"),
    pin: points.Gazipur,
    label: { dx: 12, dy: -1, anchor: "start" },
  },
  {
    name: "Narayanganj",
    knownFor: "Jute products and woven fabric",
    image: placeImage("narayanganj"),
    pin: points.Narayanganj,
    label: { dx: 12, dy: 9, anchor: "start" },
  },
  {
    name: "Chattogram",
    knownFor: "Footwear, thread, cordage, cartons",
    image: placeImage("chattogram"),
    pin: points.Chattogram,
    label: { dx: -14, dy: 5, anchor: "end" },
  },
  {
    name: "Khulna",
    knownFor: "Baskets, honey and preserves",
    image: placeImage("khulna"),
    pin: points.Khulna,
    label: { dx: 0, dy: -14, anchor: "middle" },
  },
  {
    name: "Sylhet",
    knownFor: "Tea, rice and spices",
    image: placeImage("sylhet"),
    pin: points.Sylhet,
    label: { dx: 0, dy: 24, anchor: "middle" },
  },
];
