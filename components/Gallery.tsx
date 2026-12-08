"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

type Slide = { src: string; alt: string; caption?: string };

/**
 * Screenshot carousel for case studies. Swipe or scroll on touch, arrow buttons or
 * the keyboard on desktop. Built on CSS scroll snapping, so it needs no animation library.
 */
export default function Gallery({ images }: { images: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    const next = (i + images.length) % images.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setIndex(next);
  }

  function onScroll() {
    const el = track.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    }
  }

  if (!images?.length) return null;
  const current = images[Math.min(index, images.length - 1)];
  const btn =
    "focus-ring absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-background/85 text-foreground shadow-sm backdrop-blur-md transition-[opacity,transform] duration-300 ease-out-soft hover:scale-105";

  return (
    <figure className="not-prose my-10" aria-roledescription="carousel" aria-label="Screenshots">
      <div className="relative">
        <div
          ref={track}
          onScroll={onScroll}
          onKeyDown={onKey}
          tabIndex={0}
          aria-label={`Screenshot ${index + 1} of ${images.length}: ${current.alt}`}
          className="focus-ring no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-2xl border border-line bg-surface"
        >
          {images.map((img, i) => (
            <div
              key={img.src}
              className="relative aspect-[16/10] w-full shrink-0 snap-center"
              aria-hidden={i !== index}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-contain p-3 sm:p-5"
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous screenshot" className={`${btn} left-3`}>
              <CaretLeft size={18} aria-hidden />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next screenshot" className={`${btn} right-3`}>
              <CaretRight size={18} aria-hidden />
            </button>
          </>
        )}
      </div>

      <figcaption className="mt-4 flex items-start justify-between gap-4">
        <span className="body-6 text-muted">{current.caption ?? current.alt}</span>
        <span className="caption-5 shrink-0 font-mono text-muted">
          {index + 1} / {images.length}
        </span>
      </figcaption>

      {images.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5" role="tablist" aria-label="Choose screenshot">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show screenshot ${i + 1}`}
              onClick={() => go(i)}
              className={`focus-ring h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out-soft ${
                i === index ? "w-6 bg-accent-text" : "w-1.5 bg-line hover:bg-muted"
              }`}
            />
          ))}
        </div>
      )}
    </figure>
  );
}
