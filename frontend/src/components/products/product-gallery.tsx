"use client";

import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const count = images.length;
  // The list can shrink when a listing is edited in the supplier center.
  const active = Math.min(index, Math.max(0, count - 1));
  const current = images[active] ?? "";
  const step = (delta: number) => setIndex((active + delta + count) % count);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
    else return;
    event.preventDefault();
  }

  const arrow =
    "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-grey-200 bg-white/95 text-ink shadow-lift hover:bg-white";
  const caption = `Photo ${active + 1} of ${count}`;

  return (
    <section aria-label="Product photos" onKeyDown={onKeyDown} className="min-w-0">
      <div className="relative aspect-4/3 overflow-hidden rounded-md border border-grey-200 bg-grey-50">
        <Image
          key={current}
          src={current}
          alt={`${name}, ${caption.toLowerCase()}`}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 80rem) 32rem, (min-width: 64rem) 55vw, 100vw"
          className="object-cover"
        />
        {count > 1 ? (
          <>
            <button type="button" onClick={() => step(-1)} className={cn(arrow, "left-2")} aria-label="Previous photo">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(1)} className={cn(arrow, "right-2")} aria-label="Next photo">
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="absolute right-2 bottom-2 flex min-h-10 items-center gap-1.5 rounded-sm border border-grey-200 bg-white/95 px-3 text-sm font-semibold hover:bg-white"
        >
          <Expand className="size-4" aria-hidden="true" />
          Enlarge
        </button>
        <p
          aria-live="polite"
          className="tabular absolute bottom-2 left-2 rounded-sm bg-ink/80 px-2 py-1 text-xs font-semibold text-white"
        >
          {caption}
        </p>
      </div>
      {count > 1 ? (
        <ul className="mt-2 grid grid-cols-5 gap-2">
          {images.map((image, i) => (
            <li key={`${image}-${i}`}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-sm border-2 bg-grey-50",
                  i === active ? "border-green-700" : "border-transparent opacity-75 hover:opacity-100",
                )}
              >
                <Image src={image} alt="" fill sizes="6rem" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-2 text-xs text-grey-500">Photos are illustrative stock images, not the supplier’s goods.</p>

      <Dialog open={zoomed} onClose={() => setZoomed(false)} title={name} description={caption} className="w-[min(70rem,calc(100vw-2rem))]">
        <div onKeyDown={onKeyDown}>
          <div className="relative aspect-4/3 max-h-[65vh] w-full">
            <Image src={current} alt={name} fill sizes="90vw" className="object-contain" />
          </div>
          {count > 1 ? (
            <div className="mt-3 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                className="min-h-11 rounded-sm border border-grey-300 px-4 font-semibold hover:bg-grey-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="min-h-11 rounded-sm border border-grey-300 px-4 font-semibold hover:bg-grey-50"
              >
                Next
              </button>
            </div>
          ) : null}
        </div>
      </Dialog>
    </section>
  );
}
