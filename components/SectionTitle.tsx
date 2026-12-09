"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Section heading that starts as a hollow outline and fills in letter by letter,
 * left to right, as it scrolls up the screen. Fill is tied to scroll position, so
 * scrolling back up empties it again. Reduced motion shows it solid.
 * Screen readers get the plain title; the split letters are visual only.
 */
export default function SectionTitle({ id, title, className = "" }: { id: string; title: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  // Starts solid so the title is readable before the script runs.
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const top = el.getBoundingClientRect().top;
      const vh = window.innerHeight;
      // Empty when the title is near the bottom of the screen, full by the time it's 40% from the top.
      const p = (vh * 0.9 - top) / (vh * 0.5);
      setProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", onScroll, { passive: true });
        update();
      } else {
        window.removeEventListener("scroll", onScroll);
        update();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const chars = Array.from(title);
  const filled = progress * chars.length;

  return (
    <h2 ref={ref} id={id} className={className}>
      <span className="sr-only">{title}</span>
      <span aria-hidden>
        {chars.map((ch, i) => {
          const f = Math.min(1, Math.max(0, filled - i));
          return (
            <span
              key={i}
              style={{
                color: `color-mix(in srgb, var(--foreground) ${Math.round(f * 100)}%, transparent)`,
                WebkitTextStroke: "1px color-mix(in srgb, var(--foreground) 45%, transparent)",
              }}
            >
              {ch}
            </span>
          );
        })}
      </span>
    </h2>
  );
}
