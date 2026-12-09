"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 70;
const DELETE_MS = 35;
const PAUSE_EMPTY_MS = 300;

/**
 * Types each job title letter by letter, holds it, erases it, then types the next,
 * with a blinking caret like a typewriter. An invisible copy of the longest title
 * sits in the same grid cell, so the line never changes size and nothing below it jumps.
 * The first title is in the server HTML, so the page never loads with an empty line.
 * With reduced motion it simply shows the first title.
 */
export default function RotatingTitle({
  titles,
  interval = 2800,
  className = "",
}: {
  titles: string[];
  /** How long a fully typed title stays on screen. */
  interval?: number;
  className?: string;
}) {
  const [text, setText] = useState(titles[0] ?? "");
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (titles.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let index = 0;
    let shown = titles[0];
    let timer = 0;

    const erase = () => {
      setTyping(true);
      if (shown.length > 0) {
        shown = shown.slice(0, -1);
        setText(shown);
        timer = window.setTimeout(erase, DELETE_MS);
      } else {
        index = (index + 1) % titles.length;
        timer = window.setTimeout(type, PAUSE_EMPTY_MS);
      }
    };

    const type = () => {
      const target = titles[index];
      if (shown.length < target.length) {
        shown = target.slice(0, shown.length + 1);
        setText(shown);
        timer = window.setTimeout(type, TYPE_MS);
      } else {
        setTyping(false);
        timer = window.setTimeout(erase, interval);
      }
    };

    timer = window.setTimeout(erase, interval);
    return () => window.clearTimeout(timer);
  }, [titles, interval]);

  const longest = titles.reduce((a, b) => (b.length > a.length ? b : a), "");

  return (
    <span aria-hidden className="inline-grid align-top">
      <span className={`${className} invisible col-start-1 row-start-1 whitespace-nowrap`}>{longest}</span>
      <span className="col-start-1 row-start-1 whitespace-nowrap">
        <span className={className}>{text}</span>
        <span
          className={`ml-[0.06em] inline-block h-[0.85em] w-[0.07em] translate-y-[0.08em] rounded-full bg-accent-text ${
            typing ? "" : "motion-safe:animate-[caret-blink_1s_steps(1,end)_infinite]"
          }`}
        />
      </span>
    </span>
  );
}
