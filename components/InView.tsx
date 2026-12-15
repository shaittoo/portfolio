"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Sets data-in="true" on itself once it scrolls into view, so CSS can play an entrance
 * (a stamp landing, a car driving). The animations themselves live in globals.css.
 */
export default function InView({
  children,
  className = "",
  style,
  as: Tag = "div",
}: {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: "div" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // @ts-expect-error ref type differs between div and span; both are HTMLElements.
    <Tag ref={ref} data-in={inView ? "true" : undefined} className={className} style={style}>
      {children}
    </Tag>
  );
}
