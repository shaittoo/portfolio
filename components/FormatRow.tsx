"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CaretLeft, CaretRight, X, SquaresFour, Rows } from "@phosphor-icons/react";

type Item = { src: string; alt: string; width: number; height: number };

/**
 * One format group (Posts, Stories...). A sideways row with arrow buttons,
 * a "View all" switch that lays every piece out in a grid, and a viewer
 * that opens any piece full size and steps through the rest.
 */
export default function FormatRow({ title, items, height }: { title: string; items: Item[]; height: number }) {
  const row = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  // The row drifts left to right on its own, looping forever. The items are
  // rendered twice so the loop is seamless. It pauses on hover, keyboard focus,
  // while the viewer is open, when off screen, and never runs for reduced motion.
  const loop = items.length > 2;
  const paused = useRef(false);
  const visible = useRef(false);
  // Time of the last hand scroll (wheel, swipe, arrows). The drift waits a moment after it.
  const touched = useRef(0);
  useEffect(() => {
    const el = row.current;
    if (!el || all || !loop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting));
    io.observe(el);
    const hand = () => (touched.current = performance.now());
    el.addEventListener("wheel", hand, { passive: true });
    el.addEventListener("touchstart", hand, { passive: true });
    el.addEventListener("touchmove", hand, { passive: true });
    let last = 0;
    let pos = -1;
    let id = requestAnimationFrame(function tick(t) {
      const half = el.scrollWidth / 2;
      if (pos < 0) pos = el.scrollLeft = half;
      const dt = last ? Math.min(t - last, 50) : 0;
      last = t;
      // If someone scrolled by hand or with the arrows, carry on from there.
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      if (!paused.current && visible.current && t - touched.current > 1500 && el.scrollWidth > el.clientWidth) {
        pos -= dt * 0.035;
        if (pos <= 1) pos += half;
        if (pos >= half * 2 - el.clientWidth - 1) pos -= half;
        el.scrollLeft = pos;
      }
      id = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      el.removeEventListener("wheel", hand);
      el.removeEventListener("touchstart", hand);
      el.removeEventListener("touchmove", hand);
    };
  }, [all, loop]);

  // Open and close the native dialog with the selected piece.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    paused.current = open !== null;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const step = (dir: number) => setOpen((i) => (i === null ? i : (i + dir + items.length) % items.length));
  const scroll = (dir: number) => {
    const el = row.current;
    touched.current = performance.now();
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const width = (m: Item, h: number) => Math.round((h * m.width) / m.height);
  const arrow =
    "focus-ring grid size-10 place-items-center rounded-full border border-line bg-background text-foreground transition-opacity duration-300 ease-out-soft disabled:opacity-30";

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <h3 className="text-2xl tracking-tight">
          <span className="bg-[linear-gradient(transparent_58%,#fde68a_58%,#fde68a_92%,transparent_92%)] px-1 dark:text-[#fde68a] dark:bg-[linear-gradient(transparent_70%,rgba(253,230,138,0.16)_70%,rgba(253,230,138,0.16)_94%,transparent_94%)] font-serif font-normal italic">
            {title}
          </span>
          <span className="caption-2 ml-2 text-muted">{items.length}</span>
        </h3>
        <div className="flex items-center gap-2">
          {!all && loop && (
            <>
              <button type="button" aria-label={`Previous ${title.toLowerCase()}`} className={arrow} onClick={() => scroll(-1)}>
                <CaretLeft size={16} weight="bold" aria-hidden />
              </button>
              <button type="button" aria-label={`Next ${title.toLowerCase()}`} className={arrow} onClick={() => scroll(1)}>
                <CaretRight size={16} weight="bold" aria-hidden />
              </button>
            </>
          )}
          {items.length > 3 && (
            <button
              type="button"
              aria-pressed={all}
              onClick={() => setAll((v) => !v)}
              className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 transition-colors duration-300 ease-out-soft hover:border-accent-text/50"
            >
              {all ? <Rows size={14} aria-hidden /> : <SquaresFour size={14} aria-hidden />}
              {all ? "Show as row" : `View all ${items.length}`}
            </button>
          )}
        </div>
      </div>

      <div className="relative mt-4">
        <ul
          ref={row}
          onPointerEnter={() => (paused.current = true)}
          onPointerLeave={() => (paused.current = open !== null)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = open !== null)}
          className={
            all
              ? "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3"
              : "no-scrollbar flex gap-3 overflow-x-auto pb-4"
          }
        >
          {(all || !loop ? items : [...items, ...items]).map((m, k) => {
            const src = encodeURI(m.src);
            const i = k % items.length;
            const copy = k >= items.length;
            return (
              <li key={`${m.src}-${k}`} className={all ? "" : "shrink-0"} aria-hidden={copy || undefined}>
                <button
                  type="button"
                  tabIndex={copy ? -1 : undefined}
                  onClick={() => setOpen(i)}
                  aria-label={`Open ${m.alt}`}
                  className="focus-ring block w-full cursor-zoom-in rounded-md bg-white p-1.5 shadow-[0_12px_24px_-16px_rgba(0,0,0,0.45)] ring-1 ring-black/5 transition-transform duration-300 ease-out-soft hover:-translate-y-1"
                >
                  <Image
                    src={src}
                    alt={m.alt}
                    width={m.width}
                    height={m.height}
                    sizes={all ? "200px" : `${width(m, height)}px`}
                    className="block rounded-[3px] object-cover"
                    style={all ? { width: "100%", height: "auto" } : { height, width: width(m, height) }}
                  />
                </button>
              </li>
            );
          })}
        </ul>
        {/* Soft fades on both edges, since the row keeps going. */}
        {!all && loop && (
          <>
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-background to-transparent" />
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
          </>
        )}
      </div>

      <dialog
        ref={dialog}
        aria-label={`${title} viewer`}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/85"
      >
        {open !== null && (
          <div className="flex h-[100dvh] w-[100vw] flex-col items-center justify-center gap-4 p-4" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <Image
              src={encodeURI(items[open].src)}
              alt={items[open].alt}
              width={items[open].width}
              height={items[open].height}
              sizes="90vw"
              className="max-h-[80dvh] w-auto max-w-full rounded-md object-contain"
            />
            <div className="flex items-center gap-3 text-white">
              <button type="button" aria-label="Previous" onClick={() => step(-1)} className="focus-ring grid size-11 place-items-center rounded-full bg-white/15 hover:bg-white/25">
                <CaretLeft size={18} weight="bold" aria-hidden />
              </button>
              <span className="caption-1 min-w-16 text-center tabular-nums">
                {open + 1} / {items.length}
              </span>
              <button type="button" aria-label="Next" onClick={() => step(1)} className="focus-ring grid size-11 place-items-center rounded-full bg-white/15 hover:bg-white/25">
                <CaretRight size={18} weight="bold" aria-hidden />
              </button>
              <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="focus-ring ml-2 grid size-11 place-items-center rounded-full bg-white/15 hover:bg-white/25">
                <X size={18} weight="bold" aria-hidden />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
