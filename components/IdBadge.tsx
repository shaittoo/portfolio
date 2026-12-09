"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { Mrs_Saint_Delafield } from "next/font/google";
import { profile } from "@/data/portfolio";

const signature = Mrs_Saint_Delafield({ weight: "400", subsets: ["latin"], display: "swap" });

// Only numbers you can back up: see the context file. "Billed", not "collected".
const backStats = [
  { value: "14", label: "projects built" },
  { value: "$56.9K", label: "billed from ads I managed" },
  { value: "1 yr", label: "solo developer, U.S. company" },
];

const MAX_ANGLE = 55; // degrees either way
const STIFFNESS = 0.012; // pull back toward hanging straight
const DAMPING = 0.05; // how quickly the swing dies down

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
            {/* Front: laid out like a tech company badge. Logo and tap-to-enter mark on top,
                inset photo, first name big, role, and a team color band along the bottom. */}
            <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] border border-neutral-900/10 bg-white text-neutral-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] [backface-visibility:hidden]">
              <div className="mx-auto mt-3 h-2.5 w-16 shrink-0 rounded-full bg-neutral-900/10" aria-hidden />

              <div className="flex items-center justify-between px-5 pt-3">
                <span className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo.svg" alt="" width={20} height={20} draggable={false} className="size-5" />
                  <span className="text-xs font-semibold tracking-tight">Talisay</span>
                </span>
                {/* Contactless mark, like the tap-to-enter symbol on office badges */}
                <svg viewBox="0 0 24 24" className="size-5 text-neutral-400" aria-hidden>
                  {[5, 9, 13].map((r) => (
                    <path
                      key={r}
                      d={`M${6 + r * 0.35} ${12 - r * 0.62} a ${r} ${r} 0 0 1 0 ${r * 1.24}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  ))}
                </svg>
              </div>

              <div className="relative mx-5 mt-3 flex-1 overflow-hidden rounded-2xl bg-neutral-100">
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

              <div className="px-5 pb-4 pt-3">
                <p className="text-[34px] font-bold leading-none tracking-tight sm:text-[38px]">Shaina</p>
                <p className="mt-1 text-sm text-neutral-500">Talisay</p>
                <p className="mt-2 text-sm font-medium text-[#14532d]">Software Engineer</p>
              </div>

              <div className="flex items-center justify-between bg-[#14532d] px-5 py-2.5 text-white">
                <span className="text-xs font-semibold">Engineering</span>
                <span className="text-xs text-white/80">Remote · PH</span>
              </div>
            </div>

            {/* Back: a signed note card. Sage paper, pixel me waving, stats as a receipt. */}
            <div
              className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] border border-[#14532d]/20 bg-[#cfe3d5] p-6 text-neutral-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-7"
            >
              <div className="mx-auto h-2.5 w-16 shrink-0 rounded-full bg-neutral-900/10" aria-hidden />

              <div className="mt-3 flex items-center gap-3">
                {/* Pixel me, waving: a 4-frame strip slid one frame at a time. */}
                <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-white/60" aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/sprites/hobby-idle.png"
                    alt=""
                    width={192}
                    height={48}
                    draggable={false}
                    className="pointer-events-none block h-12 w-48 max-w-none [image-rendering:pixelated] motion-safe:animate-[sprite-slide_0.8s_steps(4)_infinite]"
                  />
                </div>
                <p className="text-sm leading-snug text-neutral-700">
                  Thanks for flipping me over.
                  <br />
                  <span className="font-semibold text-neutral-900">Here&rsquo;s the short version.</span>
                </p>
              </div>

              <dl className="mt-5 flex flex-col gap-3">
                {backStats.map((s) => (
                  <div key={s.label} className="flex items-baseline gap-2">
                    <dt className="text-xs leading-snug text-neutral-700 sm:text-sm">{s.label}</dt>
                    <span aria-hidden className="mb-1 min-w-3 flex-1 border-b-2 border-dotted border-[#14532d]/30" />
                    <dd className="whitespace-nowrap text-xl font-bold tabular-nums tracking-tight text-[#14532d] sm:text-2xl">{s.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-auto pt-3">
                <div className="relative w-fit">
                  <p className={`${signature.className} text-[52px] leading-none text-neutral-900 sm:text-[60px]`} aria-hidden>
                    Shaina
                  </p>
                  {/* Underline swash that draws itself when the card turns over. */}
                  <svg viewBox="0 0 160 18" className="-mt-2 ml-2 h-4 w-40 text-[#14532d]" aria-hidden>
                    <path
                      d="M2 12 C 40 4, 90 2, 158 8 M120 13 C 132 11, 146 11, 156 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={flipped ? 0 : 1}
                      className="transition-[stroke-dashoffset] delay-500 duration-1000 ease-out motion-reduce:transition-none"
                    />
                  </svg>
                </div>
                <p className="mt-2 text-[11px] leading-snug text-neutral-700 sm:text-xs">
                  {profile.location}
                  <br />
                  {profile.availability}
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
