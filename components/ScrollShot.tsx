"use client";

import { useEffect, useRef } from "react";

/**
 * A full-page screenshot inside a browser frame that slowly scrolls itself from top to bottom,
 * then eases back to the top and goes again. Visitors can scroll it themselves at any time;
 * the auto-scroll waits a few seconds after they stop. Only runs while on screen.
 * Reduced motion: no auto-scroll, just a scrollable frame.
 * Used in MDX: <ScrollShot src="/images/..." alt="..." url="example.com" />
 */
const SECONDS_TOP_TO_BOTTOM = 40;
const PAUSE_AT_ENDS_MS = 1800;
const RESUME_AFTER_USER_MS = 4000;

export default function ScrollShot({ src, alt, url }: { src: string; alt: string; url?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = false;
    let frame = 0;
    let last = 0;
    let holdUntil = performance.now() + PAUSE_AT_ENDS_MS;
    let pos = 0; // fractional scroll position; scrollTop only takes whole pixels on some browsers

    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(now - last, 100) : 0;
      last = now;
      const max = box.scrollHeight - box.clientHeight;
      if (max > 0 && now >= holdUntil) {
        if (box.scrollTop >= max - 1) {
          // At the bottom: wait, then glide back to the top and wait again.
          box.scrollTo({ top: 0, behavior: "smooth" });
          pos = 0;
          holdUntil = now + PAUSE_AT_ENDS_MS * 2;
        } else {
          pos = Math.max(pos, box.scrollTop) + (max / (SECONDS_TOP_TO_BOTTOM * 1000)) * dt;
          box.scrollTop = pos;
          if (box.scrollTop >= max - 1) holdUntil = now + PAUSE_AT_ENDS_MS;
        }
      }
      if (visible) frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Any hands-on scrolling pauses the auto-scroll for a bit.
    const userScrolled = () => {
      holdUntil = performance.now() + RESUME_AFTER_USER_MS;
      pos = box.scrollTop;
    };
    box.addEventListener("wheel", userScrolled, { passive: true });
    box.addEventListener("touchstart", userScrolled, { passive: true });
    box.addEventListener("pointerdown", userScrolled);
    box.addEventListener("keydown", userScrolled);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(box);

    return () => {
      io.disconnect();
      stop();
      box.removeEventListener("wheel", userScrolled);
      box.removeEventListener("touchstart", userScrolled);
      box.removeEventListener("pointerdown", userScrolled);
      box.removeEventListener("keydown", userScrolled);
    };
  }, []);

  return (
    <figure className="not-prose my-8 overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        {url && (
          <span className="caption-2 mx-auto truncate rounded-md bg-background px-3 py-0.5 text-muted">{url}</span>
        )}
        <span aria-hidden className="w-[42px]" />
      </div>
      <div
        ref={boxRef}
        tabIndex={0}
        role="region"
        aria-label={`${alt} (scrollable)`}
        className="focus-ring aspect-[16/10] overflow-y-auto overscroll-contain bg-white"
      >
        {/* Plain img: the image optimizer can't handle a screenshot this tall. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" decoding="async" className="block w-full" />
      </div>
    </figure>
  );
}
