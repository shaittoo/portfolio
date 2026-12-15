"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, ImageSquare } from "@phosphor-icons/react";

export type CarouselItem = {
  key: string;
  title: string;
  group: string;
  label: string;
  year?: string;
  cover?: string;
  contain: boolean;
  href: string;
  external: boolean;
};

/**
 * Projects as a 3D carousel driven by scrolling: the section stays pinned while you scroll, and
 * the fan moves from the first project to the last, then the page carries on. The current one is
 * big in front, the rest fanned out to each side. Arrows, dots, keys, swipe and side cards scroll
 * you to that project. Filter chips narrow it down. Reduced motion: no pinning, click through instead.
 */
export default function ProjectCarousel({ items }: { items: CarouselItem[] }) {
  const groups = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.group)))], [items]);
  const [filter, setFilter] = useState("All");
  const [pos, setPos] = useState(0); // where the fan is, 0 to n - 1, with fractions between cards
  const [still, setStill] = useState(false); // reduced motion: no scroll-driven pinning
  const outer = useRef<HTMLDivElement>(null);
  const shown = filter === "All" ? items : items.filter((i) => i.group === filter);
  const n = shown.length;
  const idx = Math.min(n - 1, Math.max(0, Math.round(pos)));

  // Scroll position inside the pinned section sets which project is in front.
  useEffect(() => {
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      raf = 0;
      if (reduce) return setStill(true);
      const el = outer.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      setPos(p * Math.max(0, n - 1));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [n]);

  // Moving to a project scrolls the page to that project's spot (or just jumps, with reduced motion).
  const go = (to: number) => {
    const t = Math.min(n - 1, Math.max(0, to));
    const el = outer.current;
    if (still || !el) return setPos(t);
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (n > 1 ? (t / (n - 1)) * total : 0) + 1, behavior: "smooth" });
  };
  const pick = (g: string) => {
    setFilter(g);
    setPos(0);
    const el = outer.current;
    if (el && !still) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "smooth" });
  };

  // Swipe: a sideways drag of 40px or more moves one card.
  const start = useRef<number | null>(null);
  const onDown = (e: PointerEvent) => (start.current = e.clientX);
  const onUp = (e: PointerEvent) => {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(idx + 1);
    if (e.key === "ArrowLeft") go(idx - 1);
  };

  const current = shown[idx];
  const pad = (v: number) => String(v).padStart(2, "0");

  return (
    // The tall outer box gives the scroll room; the inner one stays pinned while you scroll through it.
    <div ref={outer} onKeyDown={onKey} style={{ height: still || n < 2 ? undefined : `calc(100vh + ${(n - 1) * 30}vh)` }}>
      <div className={still || n < 2 ? "" : "sticky top-0 flex h-screen flex-col justify-center"}>
      {/* Filters, counter and arrows. */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {groups.map((g) => {
            const count = g === "All" ? items.length : items.filter((i) => i.group === g).length;
            const on = g === filter;
            return (
              <button
                key={g}
                type="button"
                aria-pressed={on}
                onClick={() => pick(g)}
                className={`focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 transition-colors duration-300 ease-out-soft ${
                  on ? "border-foreground bg-foreground text-background" : "border-line text-muted hover:text-foreground"
                }`}
              >
                {g}
                <sup className="text-[10px] opacity-70">{count}</sup>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(idx - 1)}
            aria-label="Previous project"
            className="focus-ring grid size-9 place-items-center rounded-full border border-line transition-colors hover:bg-surface"
          >
            <ArrowLeft size={16} aria-hidden />
          </button>
          <span className="caption-2 w-16 text-center font-mono tabular-nums text-muted" aria-live="polite">
            {pad(idx + 1)} / {pad(n)}
          </span>
          <button
            type="button"
            onClick={() => go(idx + 1)}
            aria-label="Next project"
            className="focus-ring grid size-9 place-items-center rounded-full border border-line transition-colors hover:bg-surface"
          >
            <ArrowRight size={16} aria-hidden />
          </button>
        </div>
      </div>

      {/* The stage. It reaches the screen edges and clips the fan there, so the page never scrolls sideways. */}
      <div className="-mx-4 mt-8 [overflow-x:clip] sm:-mx-6 xl:-mx-56">
      <div
        className="relative h-[300px] touch-pan-y select-none [perspective:1600px] sm:h-[440px]"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (start.current = null)}
      >
        {/* The big number behind the front card. */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[62%] font-mono text-[140px] font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_var(--line)] sm:text-[220px]"
        >
          {pad(idx + 1)}
        </span>

        {shown.map((it, i) => {
          // Distance from the front, in cards. Fractions while scrolling between two.
          const off = i - pos;
          const a = Math.abs(off);
          const front = i === idx;
          // The front card stands alone. Its neighbours sit smaller and further back, peeking out from
          // behind its edges, and anything past them fades out, so only one project reads at a time.
          const dir = Math.sign(off);
          const near = Math.min(a, 1);
          const far = Math.max(0, a - 1);
          const shift = dir * (near * 0.68 + far * 0.16);
          const scale = 1 - near * 0.24 - far * 0.08;
          const style = {
            transform: `translate(-50%, -50%) translateX(calc(${shift} * min(520px, 78vw))) translateZ(${-a * 120}px) rotateY(${-dir * near * 22}deg) scale(${scale})`,
            opacity: a <= 1.2 ? 1 : Math.max(0, 1 - (a - 1.2) * 1.4),
            // z-index must be a whole number. A fraction (like 49.6 mid-scroll) is ignored by the
            // browser, and then later cards paint over the one in front.
            zIndex: 100 - Math.round(a * 10),
            pointerEvents: a > 1.6 ? ("none" as const) : undefined,
          };
          const card = (
            <>
              <div className={`relative size-full ${it.contain ? "bg-[#1f2522]" : "bg-surface"}`}>
                {it.cover ? (
                  <Image
                    src={it.cover}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 520px, 80vw"
                    className={it.contain ? "object-contain p-3" : "object-cover object-top"}
                  />
                ) : (
                  <div className="grid size-full place-items-center text-muted">
                    <ImageSquare size={36} aria-hidden />
                  </div>
                )}
              </div>
              {/* Title and label over a soft shade at the bottom. Only the front card's is shown. */}
              <div
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pb-4 pt-12 text-white"
                style={{ opacity: 1 - near }}
              >
                <p className="caption-4 opacity-80">
                  {it.group}
                  {it.year ? ` · ${it.year}` : ""}
                </p>
                <p className="title-2 font-semibold leading-tight sm:text-xl">{it.title}</p>
              </div>
              {/* Cards behind the front one are washed out with the page colour, so they don't compete. */}
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-background" style={{ opacity: near * 0.55 }} />
              {front && (
                <span className="caption-4 absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[#1b1b1b]">
                  {it.external ? "Visit" : "Open"}
                  <ArrowUpRight size={12} weight="bold" aria-hidden />
                </span>
              )}
            </>
          );
          const cls =
            "focus-ring absolute left-1/2 top-1/2 block aspect-[16/10] w-[min(520px,78vw)] overflow-hidden rounded-2xl shadow-[0_30px_60px_-25px_rgba(0,0,0,0.5)] ring-1 ring-black/10 transition-[transform,opacity] duration-200 ease-out motion-reduce:duration-500";
          return front ? (
            <Link
              key={it.key}
              href={it.href}
              {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-label={`${it.title}: ${it.label}`}
              className={cls}
              style={style}
            >
              {card}
            </Link>
          ) : (
            <button
              key={it.key}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${it.title}`}
              tabIndex={a > 1.6 ? -1 : 0}
              className={`${cls} text-left`}
              style={style}
            >
              {card}
            </button>
          );
        })}
      </div>

      </div>

      {/* What the front project is, in words. */}
      <p className="caption-2 mt-4 text-center text-muted">{current?.label}</p>

      {/* Dots. */}
      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {shown.map((it, i) => (
          <button
            key={it.key}
            type="button"
            onClick={() => go(i)}
            aria-label={`Go to ${it.title}`}
            className={`focus-ring h-1.5 rounded-full transition-all duration-300 ${i === idx ? "w-5 bg-accent" : "w-1.5 bg-line hover:bg-muted"}`}
          />
        ))}
      </div>
      </div>
    </div>
  );
}
