"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CaretDoubleRight, Phone } from "@phosphor-icons/react";

const PAD = 6; // gap between the track edge and the knob, in px
const DONE_AT = 0.85; // how far the knob has to travel, as a share of the track, to count

/**
 * The iPhone "slide to answer" control. Drag the green knob to the end to open /contact.
 * The knob is a real link, so a tap, a click, or Enter on a keyboard also works,
 * and it still works before the script loads.
 */
export default function SlideToAnswer({ href = "/contact", label = "Start a conversation" }: { href?: string; label?: string }) {
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLAnchorElement>(null);
  const drag = useRef<{ start: number; moved: boolean } | null>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [done, setDone] = useState(false);
  const [limit, setLimit] = useState(1); // how far the knob can travel, measured when a drag starts

  const max = () => {
    const t = track.current;
    const k = knob.current;
    return t && k ? t.clientWidth - k.offsetWidth - PAD * 2 : 0;
  };
  const progress = x / limit;

  function onPointerDown(e: ReactPointerEvent<HTMLAnchorElement>) {
    if (done || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: e.clientX - x, moved: false };
    setLimit(Math.max(1, max()));
    setDragging(true);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLAnchorElement>) {
    const d = drag.current;
    if (!d) return;
    const next = Math.min(max(), Math.max(0, e.clientX - d.start));
    if (Math.abs(next - x) > 3) d.moved = true;
    setX(next);
  }

  function onPointerUp() {
    const d = drag.current;
    if (!d) return;
    setDragging(false);
    if (x >= max() * DONE_AT) {
      setX(max());
      setDone(true);
      setTimeout(() => router.push(href), 280);
    } else {
      setX(0);
    }
  }

  return (
    <div
      ref={track}
      className="group relative h-14 w-[280px] select-none rounded-full border border-line bg-surface p-[6px] shadow-sm transition-colors duration-300 ease-out-soft hover:border-accent-text/40"
    >
      {/* Green fill that follows the knob, so the drag feels like it's going somewhere. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-[6px] rounded-full bg-accent/15 ${dragging ? "" : "transition-[clip-path] duration-500 ease-out-soft"}`}
        style={{ clipPath: `inset(0 calc(100% - ${x + 42}px) 0 0 round 999px)` }}
      />
      <span
        aria-hidden
        className="slide-shimmer button-sm pointer-events-none absolute inset-0 flex items-center justify-center pl-10 pr-8 transition-opacity duration-300 ease-out-soft"
        style={{ opacity: done ? 0 : Math.max(0, 1 - progress * 1.6) }}
      >
        {label}
      </span>
      {/* Arrows at the far end hint which way to slide. */}
      <CaretDoubleRight
        size={16}
        weight="bold"
        aria-hidden
        className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-accent-text transition-[opacity,transform] duration-300 ease-out-soft group-hover:translate-x-0.5"
        style={{ opacity: done ? 0 : Math.max(0, 0.8 - progress * 1.4) }}
      />
      <Link
        ref={knob}
        href={href}
        aria-label="Start a conversation"
        draggable={false}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={(e) => {
          // A drag that didn't reach the end shouldn't count as a click.
          if (drag.current?.moved && !done) e.preventDefault();
          drag.current = null;
        }}
        style={{ transform: `translateX(${x}px)` }}
        className={`focus-ring relative z-10 flex size-[42px] touch-none items-center justify-center rounded-full bg-accent text-white shadow-[0_2px_10px_color-mix(in_srgb,var(--accent)_45%,transparent)] active:scale-[0.98] ${
          dragging ? "cursor-grabbing" : "cursor-grab transition-transform duration-500 ease-out-soft"
        }`}
      >
        <Phone size={20} weight="fill" aria-hidden className={done ? "" : "phone-ring"} />
      </Link>
    </div>
  );
}
