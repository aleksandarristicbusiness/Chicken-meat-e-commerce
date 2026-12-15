"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImageNote } from "@/components/ui/atoms";

type Img = { src: string; alt: string; note?: string };

/** Swipeable (scroll-snap) on touch, thumbnails on desktop. No JS carousel library. */
export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    setActive(i);
    const el = track.current;
    if (el) el.scrollTo({ left: el.clientWidth * i, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden bg-cream sm:rounded-[var(--radius-card)]">
        <div
          ref={track}
          className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto lg:aspect-[5/4]"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== active) setActive(i);
          }}
          aria-roledescription="galerija"
          aria-label={`Fotografije: ${name}`}
        >
          {images.map((img, i) => (
            <div key={img.src} className="relative h-full w-full shrink-0 snap-center" aria-hidden={i !== active}>
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover"
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
              />
              <ImageNote note={img.note} />
            </div>
          ))}
        </div>
        {images.length > 1 ? (
          <div className="absolute right-0 bottom-3 left-0 flex justify-center gap-1.5 sm:hidden" aria-hidden>
            {images.map((img, i) => (
              <span key={img.src} className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-white" : "w-1.5 bg-white/60"}`} />
            ))}
          </div>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="flex gap-2 max-sm:hidden" role="group" aria-label="Izaberi fotografiju">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Fotografija ${i + 1}: ${img.alt}`}
              aria-current={i === active}
              className={`relative size-20 overflow-hidden rounded-xl bg-cream ring-2 ring-offset-2 ring-offset-bone transition ${i === active ? "ring-ink" : "ring-transparent hover:ring-line"}`}
            >
              <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
