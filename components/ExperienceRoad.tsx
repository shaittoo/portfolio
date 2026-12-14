"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, FlagPennant } from "@phosphor-icons/react";
import type { Job } from "@/data/portfolio";

type Layout = { h: number; w: number; pins: number[] };

/** The route's sideways wiggle at height y, inside a column w wide. */
const routeX = (y: number, w: number) => w / 2 + (w * 0.28) * Math.sin(y / 150);

/**
 * Experience as a road trip: a dashed map route winds down the left and draws itself
 * as you scroll, with a pin at each job. Pins fill in once the route reaches them.
 * Cards stay readable whether or not the route has reached them.
 */
export default function ExperienceRoad({ jobs }: { jobs: Job[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLLIElement | null)[]>([]);
  const [layout, setLayout] = useState<Layout>({ h: 0, w: 56, pins: [] });
  const [progress, setProgress] = useState(1);

  // Measure the column and where each card sits, so the pins line up with them.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      const w = window.innerWidth < 640 ? 44 : 88;
      setLayout({
        h: el.offsetHeight,
        w,
        pins: cards.current.map((c) => (c ? c.getBoundingClientRect().top - top + 34 : 0)),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Draw the route as the section scrolls past the middle of the screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.62 - r.top) / r.height;
      setProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const { h, w, pins } = layout;
  let d = "";
  for (let y = 0; y <= h; y += 6) d += `${y ? "L" : "M"}${routeX(y, w).toFixed(1)} ${y}`;

  return (
    <div ref={wrap} className="relative mt-10">
      {h > 0 && (
        <svg aria-hidden className="pointer-events-none absolute left-0 top-0" width={w} height={h}>
          <defs>
            <mask id="route-drawn">
              <path
                d={d}
                fill="none"
                stroke="white"
                strokeWidth={10}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - progress}
              />
            </mask>
          </defs>
          {/* Faint full route, then the bright part that has been travelled. */}
          <path d={d} fill="none" stroke="var(--line)" strokeWidth={2} strokeDasharray="6 7" />
          <path
            d={d}
            fill="none"
            stroke="#d64545"
            strokeWidth={2.5}
            strokeDasharray="6 7"
            strokeLinecap="round"
            mask="url(#route-drawn)"
          />
          {pins.map((y, i) => {
            const reached = progress * h >= y - 4;
            const x = routeX(y, w);
            return (
              <g key={i} className="transition-transform duration-500 ease-out-soft" style={{ transformOrigin: `${x}px ${y}px`, transform: `scale(${reached ? 1 : 0.8})` }}>
                <circle cx={x} cy={y} r={11} fill={reached ? "rgba(214,69,69,0.18)" : "transparent"} />
                <circle cx={x} cy={y} r={6} fill={reached ? "#d64545" : "var(--background)"} stroke="#d64545" strokeWidth={2} />
              </g>
            );
          })}
        </svg>
      )}

      <div style={{ paddingLeft: w + 12 }}>
        {/* Where the road goes next. */}
        <Link
          href="/contact"
          className="focus-ring group inline-flex rounded-lg bg-[#1f6b3a] p-1 text-white shadow-sm transition-transform duration-300 ease-out-soft hover:-translate-y-0.5 active:translate-y-0"
        >
          <span className="button-sm inline-flex items-center gap-2 rounded-md border border-white/85 px-3 py-1.5">
            Open to new roles
            <ArrowRight size={14} weight="bold" aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
          </span>
        </Link>

        <ol className="mt-10 flex flex-col gap-8">
          {jobs.map((job, i) => (
            <li
              key={job.company}
              ref={(el) => {
                cards.current[i] = el;
              }}
            >
              <article className="relative rounded-2xl border border-line bg-surface/60 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <div>
                    <h3 className="title-1">{job.company}</h3>
                    <p className="body-5 mt-1 text-muted">{job.role}</p>
                  </div>
                  {/* The dates, stamped like a passport. */}
                  <p className={`caption-1 rounded-md border-2 border-dashed border-accent-text/50 px-2.5 py-1 text-accent-text ${i % 2 ? "-rotate-2" : "rotate-2"}`}>
                    {job.timeline}
                  </p>
                </div>
                <ul className="mt-4 flex max-w-[680px] list-disc flex-col gap-2 pl-4 marker:text-muted">
                  {job.points.map((pt) => (
                    <li key={pt} className="body-6 text-muted">
                      {pt}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>

        <p className="caption-2 mt-8 inline-flex items-center gap-2 text-muted">
          <FlagPennant size={16} weight="fill" aria-hidden className="text-[#d64545]" />
          First internship, {jobs[jobs.length - 1]?.timeline.split(" ").slice(-1)[0]}
        </p>
      </div>
    </div>
  );
}
