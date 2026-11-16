"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Large statement whose words move from a muted tone to full color one at a
 * time as they cross a trigger line (B11). Scroll work is throttled through
 * requestAnimationFrame and only runs while the block is near the viewport.
 */
export default function WordReveal({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  const ref = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Reduced motion is handled in CSS (motion-reduce:opacity-100), no scroll work needed.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-word]"));
    let frame = 0;

    const update = () => {
      frame = 0;
      const trigger = window.innerHeight * 0.7;
      let count = 0;
      for (const span of spans) {
        if (span.getBoundingClientRect().top < trigger) count++;
        else break;
      }
      // Words only ever activate; scrolling back up does not dim them again.
      setActive((prev) => Math.max(prev, count));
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
      }
    });
    io.observe(el);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [words.length]);

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span
          key={i}
          data-word
          aria-hidden
          className={`transition-opacity duration-500 ease-out-soft motion-reduce:opacity-100 motion-reduce:transition-none ${i < active ? "opacity-100" : "opacity-30"}`}
        >
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
