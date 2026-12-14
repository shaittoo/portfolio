"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Browser, Check, Database, MagnifyingGlass, ShareNetwork, UploadSimple } from "@phosphor-icons/react";

/*
 * A small picture of each service's real result, played once when the card scrolls into view.
 * Every number here also appears in the card's result line, so nothing new is claimed.
 * Reduced motion: everything shows in its finished state with no movement.
 */
export type SceneKind = "stack" | "tools" | "site" | "ads";

function usePlayOnce<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, on };
}

/** Counts from 0 to `to` once `on` turns true. Jumps straight there for reduced motion. */
function Count({ to, on, delay = 0, ms = 1400 }: { to: number; on: boolean; delay?: number; ms?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now() + (reduce ? 0 : delay);
    const tick = (now: number) => {
      const t = reduce ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
      setN(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, to, delay, ms]);
  return <span className="tabular-nums">{n.toLocaleString("en-US")}</span>;
}

const ease = "transition-all duration-700 ease-out-soft motion-reduce:transition-none";

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="relative h-40 overflow-hidden rounded-2xl bg-surface p-4" role="img" aria-label={label}>
      {children}
    </div>
  );
}

/* 1. Full stack: a ballot travels database → API → screen and lands as recorded. */
function Stack({ on }: { on: boolean }) {
  const nodes = [
    { Icon: Database, label: "Database" },
    { Icon: ShareNetwork, label: "API" },
    { Icon: Browser, label: "Screen" },
  ];
  return (
    <Frame label="A ballot moves from the database through the API to the screen and is recorded">
      <div className="relative mt-3 flex items-center justify-between px-2">
        <div className="absolute inset-x-8 top-5 h-0.5 bg-line" />
        <div
          className={`absolute inset-x-8 top-5 h-0.5 origin-left bg-accent-text ${ease} duration-[1600ms]`}
          style={{ transform: `scaleX(${on ? 1 : 0})` }}
        />
        {nodes.map(({ Icon, label }, i) => (
          <div key={label} className="relative flex flex-col items-center gap-1.5">
            <span
              className={`flex size-10 items-center justify-center rounded-full border-2 bg-background ${ease}`}
              style={{
                borderColor: on ? "var(--accent-text)" : "var(--line)",
                transitionDelay: on ? `${i * 650}ms` : "0ms",
              }}
            >
              <Icon size={18} weight="bold" className="text-accent-text" />
            </span>
            <span className="caption-2 text-muted">{label}</span>
          </div>
        ))}
        {/* the ballot */}
        <span
          className={`absolute top-[14px] size-3 rounded-sm bg-accent-text shadow ${ease} duration-[1600ms]`}
          style={{ left: on ? "calc(100% - 2.6rem)" : "2rem" }}
        />
      </div>
      <p
        className={`caption-1 absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-on-accent ${ease}`}
        style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(6px)", transitionDelay: on ? "1700ms" : "0ms" }}
      >
        <Check size={12} weight="bold" /> Ballot recorded
      </p>
    </Frame>
  );
}

/* 2. Tools: rows import into an admin table and the catalog count climbs to 160+. */
function Tools({ on }: { on: boolean }) {
  const rows = ["Front-load washer", "French-door fridge", "Electric range"];
  return (
    <Frame label="Products bulk-import into an admin table, reaching a catalog of 160 plus">
      <div className="flex items-center justify-between">
        <span className="caption-1 inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-2.5 py-1 text-muted">
          <UploadSimple size={12} weight="bold" /> Bulk import
        </span>
        <span className="body-5 font-semibold text-accent-text">
          <Count to={160} on={on} delay={300} />+ products
        </span>
      </div>
      <ul className="mt-3 flex flex-col gap-1.5">
        {rows.map((r, i) => (
          <li
            key={r}
            className={`caption-1 flex items-center justify-between rounded-lg bg-background px-3 py-1.5 ${ease}`}
            style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(10px)", transitionDelay: on ? `${200 + i * 180}ms` : "0ms" }}
          >
            <span className="truncate">{r}</span>
            <Check size={12} weight="bold" className="shrink-0 text-accent-text" />
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/* 3. Website: a search result for the site, with visits and form submissions counting up. */
function Site({ on }: { on: boolean }) {
  return (
    <Frame label="A Google search result for bettarservices.com, with about 1,800 visits and 95 form submissions">
      <div className="caption-1 flex items-center gap-2 rounded-full border border-line bg-background px-3 py-1.5 text-muted">
        <MagnifyingGlass size={12} weight="bold" /> Google search
      </div>
      <div
        className={`mt-2.5 rounded-xl border-2 bg-background px-3 py-2 ${ease}`}
        style={{ borderColor: on ? "var(--accent-text)" : "var(--line)", transitionDelay: on ? "200ms" : "0ms" }}
      >
        <p className="caption-2 text-muted">bettarservices.com</p>
        <p className="body-6 font-semibold text-accent-text">Appliance sales, repair &amp; installation</p>
      </div>
      <div className="mt-2.5 flex gap-5">
        <p className="body-5">
          <span className="font-bold">
            <Count to={1800} on={on} delay={400} />
          </span>{" "}
          <span className="text-muted">visits</span>
        </p>
        <p className="body-5">
          <span className="font-bold">
            <Count to={95} on={on} delay={600} />
          </span>{" "}
          <span className="text-muted">form submissions</span>
        </p>
      </div>
    </Frame>
  );
}

/* 4. Ads: leads, then booked jobs as bars, then the booking rate. No dollar figures without Bettar's OK. */
function Ads({ on }: { on: boolean }) {
  const bars = [
    { label: "Leads", value: 235, pct: 100, delay: 0 },
    { label: "Booked", value: 108, pct: 46, delay: 500 },
  ];
  return (
    <Frame label="Local Services Ads: 235 leads, 108 booked jobs, 46% of leads booked">
      <div className="flex flex-col gap-2.5">
        {bars.map((b) => (
          <div key={b.label} className="grid grid-cols-[52px_1fr_auto] items-center gap-2">
            <span className="caption-1 text-muted">{b.label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-background">
              <span
                className={`block h-full rounded-full bg-accent-text ${ease} duration-1000`}
                style={{ width: on ? `${b.pct}%` : "0%", transitionDelay: on ? `${b.delay}ms` : "0ms" }}
              />
            </span>
            <span className="body-6 w-9 text-right font-semibold">
              <Count to={b.value} on={on} delay={b.delay} ms={1000} />
            </span>
          </div>
        ))}
      </div>
      <p
        className={`mt-4 ${ease}`}
        style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(6px)", transitionDelay: on ? "1300ms" : "0ms" }}
      >
        <span className="heading-5 text-accent-text">46%</span>{" "}
        <span className="caption-1 text-muted">of leads became booked jobs</span>
      </p>
    </Frame>
  );
}

export default function OfferScene({ kind }: { kind: SceneKind }) {
  const { ref, on } = usePlayOnce<HTMLDivElement>();
  return (
    <div ref={ref}>
      {kind === "stack" && <Stack on={on} />}
      {kind === "tools" && <Tools on={on} />}
      {kind === "site" && <Site on={on} />}
      {kind === "ads" && <Ads on={on} />}
    </div>
  );
}
