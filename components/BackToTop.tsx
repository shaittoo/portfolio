"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "@phosphor-icons/react";

/**
 * A small round arrow that appears once you've scrolled well down the page and takes you back to the top.
 * Bottom right on larger screens; bottom left on phones, where the music player sits on the right.
 */
export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      setShow(window.scrollY > window.innerHeight * 1.2);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const goTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={show ? 0 : -1}
      className={`focus-ring group fixed bottom-4 left-4 z-40 flex size-11 items-center justify-center rounded-full border border-line bg-background/80 text-muted shadow-sm backdrop-blur-md transition-[opacity,transform,color,border-color] duration-300 ease-out-soft hover:border-accent-text/40 hover:text-accent-text sm:bottom-6 sm:left-auto sm:right-6 motion-reduce:transition-none ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp
        size={18}
        weight="bold"
        aria-hidden
        className="transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5"
      />
    </button>
  );
}
