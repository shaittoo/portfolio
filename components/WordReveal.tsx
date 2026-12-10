"use client";

import { useEffect, useRef } from "react";

const MAX_BLUR = 8; // px of blur on a word that hasn't been reached yet
const MIN_OPACITY = 0.15;

/**
 * Large statement whose words start blurred and faint, then come into focus one at a time
 * as the block scrolls up the screen. It's tied to scroll position, so scrolling back up
 * blurs them again. Styles are written straight to each word, so no React re-renders while scrolling.
 * Text is fully readable before the script runs, and stays that way for reduced motion.
 */
export default function WordReveal({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-word]"));
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the top of the block reaches 85% down the screen, 1 when its bottom reaches 45%.
      const start = vh * 0.85;
      const end = vh * 0.45;
      const distance = start - end + rect.height;
      const p = Math.min(1, Math.max(0, (start - rect.top) / distance));
      const lit = p * spans.length;
      spans.forEach((span, i) => {
        const f = Math.min(1, Math.max(0, lit - i)); // 0 = blurred, 1 = sharp
        span.style.filter = f >= 1 ? "" : `blur(${((1 - f) * MAX_BLUR).toFixed(1)}px)`;
        span.style.opacity = String(MIN_OPACITY + (1 - MIN_OPACITY) * f);
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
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
  }, [words.length]);

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span key={i} data-word aria-hidden className="transition-[filter,opacity] duration-150 ease-out">
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
