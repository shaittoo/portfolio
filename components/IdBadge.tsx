"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { Great_Vibes } from "next/font/google";
import { profile } from "@/data/portfolio";

const signature = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap" });

// Only numbers you can back up: see the context file. "Billed", not "collected".
const backStats = [
  { value: "14", label: "projects built" },
  { value: "$56.9K", label: "billed from ads I managed" },
  { value: "1 yr", label: "solo developer, U.S. company" },
];

const MAX_ANGLE = 55; // degrees either way
const STIFFNESS = 0.012; // pull back toward hanging straight
const DAMPING = 0.05; // how quickly the swing dies down

/** Same bars every render, built from the name so it looks like a real barcode. */
function bars(seed: string) {
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    const c = seed.charCodeAt(i % seed.length) + i * 7;
    out.push((c % 3) + 1);
  }
  return out;
}

/**
 * A hanging ID badge. Drag and throw it to make it swing, tap or press Enter to flip it.
 * The swing is a simple damped pendulum: angle and angular velocity, stepped once per frame.
 */
export default function IdBadge() {
  const pivot = useRef<HTMLDivElement>(null);
  const swing = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const velocity = useRef(0);
  const frame = useRef<number | null>(null);
  const drag = useRef<{ startX: number; startY: number; t: number; moved: boolean; last: { a: number; t: number }[] } | null>(null);
  const [flipped, setFlipped] = useState(false);

  function paint() {
    if (swing.current) swing.current.style.transform = `rotate(${angle.current}deg)`;
  }

  const idle = useRef(false); // true = keep a gentle breeze sway going
  const visible = useRef(true);

  /** Where the badge "wants" to hang right now: a slow, uneven drift, like a light breeze. */
  function breeze(ms: number) {
    if (!idle.current) return 0;
    const s = ms / 1000;
    return 2.2 * Math.sin(s * 1.1) + 0.9 * Math.sin(s * 2.3 + 1.3);
  }

  function step(ms: number) {
    const target = breeze(ms);
    velocity.current += -STIFFNESS * (angle.current - target) - DAMPING * velocity.current;
    angle.current = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle.current + velocity.current));
    paint();
    // Without the breeze (reduced motion), stop once it has settled.
    if (!idle.current && Math.abs(angle.current) < 0.05 && Math.abs(velocity.current) < 0.05) {
      angle.current = 0;
      velocity.current = 0;
      paint();
      frame.current = null;
      return;
    }
    // Pause while the badge is scrolled out of view, so it costs nothing.
    if (!visible.current) {
      frame.current = null;
      return;
    }
    frame.current = requestAnimationFrame(step);
  }

  function start() {
    if (frame.current === null) frame.current = requestAnimationFrame(step);
  }

  // A small swing on load, then a gentle dangle, unless the visitor prefers reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    idle.current = true;
    velocity.current = 1.6;
    start();
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting) start();
    });
    if (swing.current) io.observe(swing.current);
    return () => {
      io.disconnect();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Angle of the pointer around the pivot, in degrees (0 = straight down). */
  function pointerAngle(e: PointerEvent) {
    const r = pivot.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = Math.max(40, e.clientY - r.top);
    return Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, (-Math.atan2(dx, dy) * 180) / Math.PI));
  }

  function onDown(e: PointerEvent) {
    if ((e.target as Element).closest("a")) return; // let links on the back work
    e.currentTarget.setPointerCapture(e.pointerId);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    drag.current = { startX: e.clientX, startY: e.clientY, t: performance.now(), moved: false, last: [] };
  }

  function onMove(e: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
    d.moved = true;
    angle.current = pointerAngle(e);
    paint();
    d.last.push({ a: angle.current, t: performance.now() });
    if (d.last.length > 5) d.last.shift();
  }

  function onUp(e?: PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    // The browser took over for a vertical scroll: just let the badge settle.
    if (e?.type === "pointercancel") {
      start();
      return;
    }
    if (!d.moved) {
      setFlipped((f) => !f);
      return;
    }
    // Throw: carry the drag speed into the swing (degrees per frame at 60 fps).
    const a = d.last[0];
    const b = d.last[d.last.length - 1];
    velocity.current = a && b && b.t > a.t ? ((b.a - a.a) / (b.t - a.t)) * 16 : 0;
    start();
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped((f) => !f);
    }
  }

  const strapText = Array.from({ length: 6 }, () => "SHAINA TALISAY ✦ ").join("");

  return (
    <div className="flex flex-col items-center">
      {/* Pivot point: the top of the strap. Everything below swings around it. */}
      <div ref={pivot} className="relative h-0 w-0" />
      <div ref={swing} className="flex origin-top flex-col items-center will-change-transform" style={{ transform: "rotate(0deg)" }}>
        {/* Lanyard */}
        <div className="relative h-36 w-8 overflow-hidden bg-accent sm:h-56" aria-hidden>
          <p className="caption-3 absolute left-1/2 top-2 h-[1200px] -translate-x-1/2 whitespace-nowrap font-mono uppercase leading-none tracking-[0.3em] text-on-accent [writing-mode:vertical-rl]">
            {strapText}
          </p>
        </div>
        {/* Clip */}
        <div className="-mt-1 h-6 w-12 rounded-md bg-gradient-to-b from-neutral-200 to-neutral-400 shadow-sm" aria-hidden />

        {/* Card */}
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={flipped ? "ID card, back side. Press Enter to flip to the front." : "ID card of Shaina Talisay. Press Enter to flip it."}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          className="focus-ring -mt-2 cursor-grab touch-pan-y select-none rounded-[22px] [perspective:1200px] active:cursor-grabbing"
        >
          <div
            className={`relative h-[430px] w-[270px] transition-transform duration-700 ease-out-soft [transform-style:preserve-3d] motion-reduce:transition-none sm:h-[460px] sm:w-[300px] ${
              flipped ? "[transform:rotateY(180deg)]" : ""
            }`}
          >
            {/* Front */}
            <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] bg-[#f6f5f1] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] [backface-visibility:hidden]">
              <div className="absolute left-1/2 top-3 z-10 h-2.5 w-16 -translate-x-1/2 rounded-full bg-[#f6f5f1]/90" aria-hidden />
              <div className="relative flex-1">
                <Image
                  src="/shainaphoto.jpeg"
                  alt="Shaina Talisay"
                  fill
                  priority
                  sizes="300px"
                  draggable={false}
                  className="pointer-events-none object-cover object-[50%_20%]"
                />
              </div>
              <div className="px-5 pb-5 pt-4 text-neutral-900">
                <p className="caption-3 font-mono uppercase tracking-[0.2em] text-[#14532d]">All-access pass</p>
                <p className="heading-5 mt-1 tracking-tight">{profile.name}</p>
                <p className="caption-1 text-neutral-500">Software engineer · Project lead</p>
                <div className="mt-3 flex h-8 items-stretch gap-[2px]" aria-hidden>
                  {bars(profile.name).map((w, i) => (
                    <span key={i} className="bg-neutral-900" style={{ width: w }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Back: a backstage pass */}
            <div
              className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] bg-[#14532d] p-6 text-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-7"
              style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 2px, transparent 2px 11px)" }}
            >
              <div className="mx-auto h-2.5 w-16 shrink-0 rounded-full bg-white/25" aria-hidden />
              <p className="mt-4 whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75 sm:text-xs">Admit one · Backstage</p>

              <p className="mt-3 text-[30px] font-black leading-[0.95] tracking-tighter sm:text-[38px]">
                clean builds, <span className="text-[#9fd8b5]">real results.</span>
              </p>

              <dl className="mt-4 divide-y divide-white/20 border-y border-white/20">
                {backStats.map((s) => (
                  <div key={s.label} className="grid grid-cols-[80px_1fr] items-baseline gap-2 py-2 sm:grid-cols-[100px_1fr]">
                    <dt className="text-xl font-black tracking-tight sm:text-2xl">{s.value}</dt>
                    <dd className="text-xs leading-snug text-white/85 sm:text-sm">{s.label}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                <p className="text-[11px] leading-snug text-white/80 sm:text-xs">
                  {profile.location}
                  <br />
                  {profile.availability}
                </p>
                <p className={`${signature.className} shrink-0 text-4xl leading-none text-white/90`} aria-hidden>
                  Shaina
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="caption-4 mt-6 font-mono uppercase tracking-[0.3em] text-muted" aria-hidden>
        Drag · Throw · Tap to flip
      </p>
    </div>
  );
}
