"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Campaign, Media } from "@/data/creative";

type Img = Extract<Media, { type: "image" }>;

const filled = (v?: string) => !!v && !v.startsWith("[TODO]");
const list = (v?: string[]) => (v ?? []).filter(filled);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * One brand's images dealt onto a stack as you scroll (desktop). The section stays pinned while
 * the images slide in from the right one by one; each lands a little to the right of the last,
 * so earlier ones peek out as slices and the newest shows in full. A card on the left holds
 * the brand's details. Reduced motion: the whole stack is shown, already dealt.
 */
export default function DeckScroll({ c }: { c: Campaign }) {
  const images = c.media.filter((m): m is Img => m.type === "image");
  const outer = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const n = images.length;

  useEffect(() => {
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      raf = 0;
      const el = outer.current;
      const d = deck.current;
      if (!el || !d) return;
      setSize({ w: d.clientWidth, h: d.clientHeight });
      if (reduce) return setP(1);
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1);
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
  }, []);

  // Card widths keep each image's shape at the deck's height, capped so wide banners still fit.
  const D = size.w;
  const H = size.h;
  const widths = images.map((m) => Math.min(D * 0.62, (H * (m.width ?? 1080)) / (m.height ?? 1080)));
  const widest = Math.max(0, ...widths);
  // How far each card lands to the right of the one before it.
  const step = n > 1 ? Math.max(6, Math.min(64, (D - widest) / (n - 1))) : 0;
  const r = p * Math.max(0, n - 1); // how many cards have landed, with the fraction for the one in flight
  const landed = Math.floor(r);
  const shown = Math.min(n, landed + 1);

  // Scroll length: enough to deal each card, but not endless for big sets.
  const scrollVh = 100 + Math.min(n, 24) * 14;

  return (
    <div ref={outer} style={{ height: n > 1 ? `${scrollVh}vh` : undefined }}>
      <div className={`${n > 1 ? "sticky top-0 h-screen" : ""} flex items-center`}>
        <div className="grid w-full grid-cols-[280px_minmax(0,1fr)] items-center gap-8">
          {/* The brand's details, like a note card beside the stack. */}
          <div className="rounded-2xl border border-line bg-background p-6 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)]">
            {filled(c.timeline) && <p className="caption-5 font-mono text-muted">{c.timeline}</p>}
            <h2 className="heading-5 mt-1">{c.title}</h2>
            {filled(c.role) && <p className="body-5 mt-1 text-muted">{c.role}</p>}
            {filled(c.goal) && <p className="body-5 mt-4">{c.goal}</p>}
            {list(c.results).length > 0 && (
              <ul className="mt-4 flex list-disc flex-col gap-1 pl-4 marker:text-muted">
                {list(c.results).map((x) => (
                  <li key={x} className="body-6">
                    {x}
                  </li>
                ))}
              </ul>
            )}
            {[...list(c.made), ...list(c.tools)].length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {[...list(c.made), ...list(c.tools)].map((t) => (
                  <li key={t} className="caption-5 rounded-full border border-line px-2 py-0.5 text-muted">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {n > 1 && (
              <p className="caption-4 mt-5 font-mono text-muted tabular-nums">
                {String(shown).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </p>
            )}
          </div>

          {/* The stack. Cards that haven't been dealt wait off to the right, out of view. */}
          <div ref={deck} className="relative h-[min(62vh,460px)] overflow-hidden">
            {D > 0 &&
              images.map((m, i) => {
                const w = widths[i];
                const target = i * step;
                let x = D + 40; // not dealt yet
                if (i <= landed) x = target;
                else if (i === landed + 1) x = D + 40 + (target - D - 40) * ease(r - landed);
                const src = encodeURI(m.src);
                return (
                  <a
                    key={m.src}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={i <= landed ? undefined : -1}
                    className="focus-ring absolute top-0 block h-full overflow-hidden rounded-xl bg-surface shadow-[-10px_0_24px_-6px_rgba(0,0,0,0.28)] ring-1 ring-black/5 transition-[filter] duration-300 hover:brightness-105"
                    style={{ width: w, transform: `translateX(${x}px)`, zIndex: i }}
                  >
                    <Image src={src} alt={m.alt} width={m.width ?? 1080} height={m.height ?? 1080} sizes={`${Math.round(w)}px`} className="size-full object-cover" />
                  </a>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
