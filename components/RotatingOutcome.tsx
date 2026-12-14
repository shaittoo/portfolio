"use client";

import { useEffect, useState } from "react";
import { Caveat } from "next/font/google";

const hand = Caveat({ weight: ["600"], subsets: ["latin"], display: "swap" });

/**
 * The handwritten ending of the hero line. It cycles through real outcomes from past work.
 * All words share one grid cell, so the line never jumps as the width changes.
 * Reduced motion keeps the first one.
 */
export default function RotatingOutcome({ items, interval = 2600 }: { items: string[]; interval?: number }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % items.length), interval);
    return () => window.clearInterval(id);
  }, [items.length, interval]);

  return (
    <span aria-hidden className={`${hand.className} inline-grid align-baseline text-[1.3em] leading-none text-accent-text`}>
      {items.map((item, k) => (
        <span
          key={item}
          className={`col-start-1 row-start-1 whitespace-nowrap transition-[opacity,transform] duration-500 ease-out-soft ${
            k === i ? "translate-y-0 opacity-100" : k === (i + items.length - 1) % items.length ? "-translate-y-3 opacity-0" : "translate-y-3 opacity-0"
          }`}
        >
          {item}
        </span>
      ))}
    </span>
  );
}
