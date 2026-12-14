"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";

export type Stop = {
  slug: string;
  title: string;
  headline: string;
  role: string;
  timeline: string;
  team?: string;
  stack: string[];
  description: string;
  cover?: string;
  contain: boolean;
  href?: string;
};

// Postcard colors taken from the moodboard: forest, lake, sunset, ocean, moss.
const INKS = ["#2f5b3c", "#2d6a6c", "#a8662f", "#2d5675", "#5f6d34"];

const yearOf = (timeline: string) => timeline.match(/(\d{4})(?!.*\d{4})/)?.[1] ?? "";

/** A round postmark that reads "VIEW DETAILS" all the way around and slowly turns. */
function Postmark() {
  const text = "VIEW DETAILS · VIEW DETAILS · ";
  return (
    <span className="pointer-events-none relative grid size-24 place-items-center rounded-full bg-[#f4efe2] text-[#2f2b26] shadow-lg">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full motion-safe:animate-[postmark-spin_9s_linear_infinite]" aria-hidden>
        <defs>
          <path id="postmark-ring" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
        </defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="1" />
        {/* textLength stretches the words to exactly one lap of the ring (2π × 36). */}
        <text fontSize="9.5" fontWeight="700" fill="currentColor">
          <textPath href="#postmark-ring" textLength={226} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <ArrowUpRight size={22} weight="bold" aria-hidden />
    </span>
  );
}

/** One project as a postcard: the problem it solved on top, a stamp with the year, the screenshot below. */
function Postcard({ stop, i }: { stop: Stop; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const ink = INKS[i % INKS.length];

  // The postmark follows the cursor while it's over the card.
  const onMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const card = (
    <div
      ref={ref}
      onPointerMove={onMove}
      className="group/card relative flex aspect-[5/4] flex-col overflow-hidden rounded-[20px] p-6 text-white shadow-[0_24px_50px_-28px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out-soft [--mx:50%] [--my:50%] hover:-translate-y-1 sm:p-8"
      style={{ backgroundColor: ink }}
    >
      {/* Faint paper grain and a darker edge, so it reads as printed card. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.35) 0.6px, transparent 0.6px), radial-gradient(rgba(0,0,0,0.3) 0.6px, transparent 0.6px)",
          backgroundSize: "5px 5px, 7px 7px",
          backgroundPosition: "0 0, 2px 3px",
        }}
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-black/10" />

      <div className="relative flex items-start justify-between gap-4">
        <p className="title-1 max-w-[30ch] text-balance leading-snug sm:text-xl">{stop.headline}</p>
        {/* Stamp: the dotted border in the card's color reads as a perforated edge. */}
        <span
          aria-hidden
          className="grid w-14 shrink-0 rotate-3 place-items-center border-[3px] border-dotted bg-[#f4efe2] px-1.5 pb-1.5 pt-2 text-center text-[#2f2b26] shadow-sm"
          style={{ borderColor: ink }}
        >
          <span className="block text-base font-bold leading-none" style={{ color: ink }}>
            {yearOf(stop.timeline)}
          </span>
        </span>
      </div>

      {/* The screenshot, sitting low on the card. */}
      <div className="relative mt-auto translate-y-8 overflow-hidden rounded-t-xl bg-white shadow-[0_-8px_30px_rgba(0,0,0,0.25)] transition-transform duration-500 ease-out-soft group-hover/card:translate-y-5">
        <div className="relative aspect-[16/9]">
          {stop.cover && (
            <Image
              src={stop.cover}
              alt={`${stop.title} screenshot`}
              fill
              sizes="(min-width: 768px) 520px, 100vw"
              className={stop.contain ? "object-contain p-4" : "object-cover object-top"}
            />
          )}
        </div>
      </div>

      {/* Follows the cursor on desktop; hidden on touch screens. */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 hidden -translate-x-1/2 -translate-y-1/2 scale-75 opacity-0 transition-[opacity,scale] duration-300 ease-out-soft group-hover/card:scale-100 group-hover/card:opacity-100 pointer-fine:block"
        style={{ left: "var(--mx)", top: "var(--my)" }}
      >
        <Postmark />
      </span>
    </div>
  );

  return stop.href ? (
    <Link href={stop.href} aria-label={`${stop.title}, read the case study`} className="focus-ring block rounded-[20px] pointer-fine:cursor-none">
      {card}
    </Link>
  ) : (
    card
  );
}

/** The project details: role, dates, team, what I did, and the stack. */
function Log({ stop }: { stop: Stop }) {
  return (
    <div>
      <h3 className="heading-4">{stop.title}</h3>
      <p className="caption-2 mt-2 text-muted">
        {stop.role} · {stop.timeline}
        {stop.team ? ` · ${stop.team}` : ""}
      </p>
      <p className="body-3 mt-5 text-muted">{stop.description}</p>
      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
        {stop.stack.map((s) => (
          <li key={s} className="caption-4 rounded-full border border-line px-2.5 py-1 text-muted">
            {s}
          </li>
        ))}
      </ul>
      {stop.href && (
        <Link
          href={stop.href}
          className="focus-ring button-sm group mt-6 inline-flex items-center gap-1.5 rounded-full text-accent-text underline decoration-accent-text/40 underline-offset-4 hover:decoration-accent-text"
        >
          Read the case study
          <ArrowRight size={14} weight="bold" aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export default function WorkTrip({ stops }: { stops: Stop[] }) {
  const [active, setActive] = useState(0);
  const cards = useRef<(HTMLLIElement | null)[]>([]);

  // The panel shows the last postcard whose top has passed the middle of the screen,
  // so it's right even after a fast jump down the page.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let next = 0;
      cards.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < mid) next = i;
      });
      setActive(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const total = stops.length;
  const current = stops[active] ?? stops[0];

  return (
    <div>
      <div className="grid gap-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-14">
        <ol className="flex flex-col gap-16 md:gap-[22vh] md:pb-[12vh]">
          {stops.map((stop, i) => (
            <li
              key={stop.slug}
              ref={(el) => {
                cards.current[i] = el;
              }}
            >
              <Postcard stop={stop} i={i} />
              {/* On phones the details sit under each postcard instead of beside it. */}
              <div className="mt-8 md:hidden">
                <Log stop={stop} />
              </div>
            </li>
          ))}
        </ol>

        {/* Desktop: the details stay put while the postcards scroll past, and swap to match. */}
        <div className="hidden md:block">
          <div className="sticky top-28" aria-live="polite">
            {/* One dot per project, filled up to the current one. */}
            <div className="mb-8 flex items-center gap-2" aria-hidden>
              {stops.map((s, i) => (
                <span key={s.slug} className="flex items-center gap-2">
                  <span
                    className={`block size-2.5 rounded-full transition-colors duration-300 ${
                      i <= active ? "bg-[#d64545]" : "bg-line"
                    }`}
                  />
                  {i < total - 1 && (
                    <span className={`block h-0 w-6 border-t-2 border-dashed ${i < active ? "border-[#d64545]/60" : "border-line"}`} />
                  )}
                </span>
              ))}
            </div>
            <div key={current.slug} className="motion-safe:animate-[log-in_420ms_cubic-bezier(0.22,1,0.36,1)]">
              <Log stop={current} />
            </div>
          </div>
        </div>
      </div>

      {/* A road sign at the end, like the "Yes to new adventures" sign on the moodboard. */}
      <div className="mt-16 flex justify-center">
        <Link href="/projects" className="focus-ring group flex flex-col items-center rounded-lg">
          <span className="relative rounded-md border-[3px] border-foreground bg-background px-6 py-3 text-center shadow-[0_6px_0_-2px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-out-soft group-hover:-rotate-2">
            <span className="block font-mono text-sm font-bold uppercase leading-tight tracking-[0.12em]">All projects</span>
            <ArrowRight size={22} weight="bold" aria-hidden className="mx-auto mt-1 transition-transform duration-300 ease-out-soft group-hover:translate-x-1" />
          </span>
          <span aria-hidden className="block h-12 w-2 bg-[#8f8f8f]" />
        </Link>
      </div>
    </div>
  );
}
