"use client";

import { useEffect, useRef, useState } from "react";
import { Car } from "@phosphor-icons/react";

type Step = { title: string; text: string };

/**
 * The steps of working together as a drive down one road. As you scroll, the road fills in,
 * a small car moves to where you are, and each step slides in and its pin fills when the car
 * reaches it. Desktop: steps alternate left and right of the road. Phones: one column beside it.
 * Reduced motion: everything is shown, already reached.
 */
export default function ProcessRoad({ steps }: { steps: Step[] }) {
  const list = useRef<HTMLOListElement>(null);
  const pins = useRef<(HTMLSpanElement | null)[]>([]);
  const [progress, setProgress] = useState(0); // 0 to 1, how far down the road the car is
  const [reached, setReached] = useState(-1); // index of the last step the car has passed

  useEffect(() => {
    let raf = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(() => {
        setProgress(1);
        setReached(steps.length - 1);
      });
      return () => cancelAnimationFrame(raf);
    }
    const update = () => {
      raf = 0;
      const el = list.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // The car sits a little below the middle of the screen.
      const carY = window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (carY - r.top) / r.height));
      setProgress(p);
      let last = -1;
      pins.current.forEach((pin, i) => {
        if (pin && pin.getBoundingClientRect().top + 16 <= carY) last = i;
      });
      setReached(last);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [steps.length]);

  return (
    <ol ref={list} className="relative">
      {/* The road: a dashed line, with a solid green fill that follows the car. */}
      <span
        aria-hidden
        className="absolute bottom-0 left-[17px] top-0 w-0 border-l-2 border-dashed border-line md:left-1/2 md:-translate-x-1/2"
      />
      <span
        aria-hidden
        className="absolute left-[16px] top-0 w-1 origin-top rounded-full bg-accent md:left-1/2 md:-translate-x-1/2"
        style={{ height: `${progress * 100}%` }}
      />
      {/* The car, riding down the road. */}
      <span
        aria-hidden
        className="absolute left-[18px] z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-background text-accent-text shadow-md ring-1 ring-line transition-opacity duration-300 md:left-1/2"
        style={{ top: `${progress * 100}%`, opacity: progress > 0 && progress < 1 ? 1 : 0 }}
      >
        <Car size={18} weight="fill" />
      </span>

      {steps.map((s, i) => {
        const on = i <= reached;
        const right = i % 2 === 1; // desktop: odd steps on the right of the road
        return (
          <li
            key={s.title}
            className={`relative flex gap-4 pb-10 last:pb-0 md:w-1/2 md:pb-14 ${
              right ? "md:ml-auto md:pl-12" : "md:flex-row-reverse md:pr-12 md:text-right"
            }`}
          >
            {/* The pin, on the road. */}
            <span
              ref={(el) => {
                pins.current[i] = el;
              }}
              className={`title-4 relative z-[1] flex size-9 shrink-0 items-center justify-center rounded-full border-2 transition-[background-color,color,border-color,transform] duration-500 ease-out-soft md:absolute md:top-0 ${
                right ? "md:-left-[18px]" : "md:-right-[18px]"
              } ${on ? "scale-100 border-accent bg-accent text-on-accent" : "scale-90 border-line bg-background text-muted"}`}
            >
              {i + 1}
            </span>
            <div
              className={`min-w-0 pt-1.5 transition-[opacity,transform] duration-700 ease-out-soft ${
                on ? "translate-x-0 opacity-100" : `opacity-0 ${right ? "md:translate-x-6" : "md:-translate-x-6"} translate-x-4`
              }`}
            >
              <h3 className="title-3">{s.title}</h3>
              <p className="body-6 mt-1 text-muted">{s.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
