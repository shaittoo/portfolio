"use client";

import { useRef, useState, type ReactNode } from "react";

type Tip = { name: string; detail: string; x: number; y: number };

/**
 * Adds the hover / tap label to the server-rendered map. The province shapes
 * arrive as plain SVG children, so they are not shipped as JavaScript.
 */
export default function Project82Map({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  function show(e: React.PointerEvent) {
    const target = (e.target as Element).closest("[data-name]");
    const rect = box.current?.getBoundingClientRect();
    if (!target || !rect) return setTip(null);
    setTip({
      name: target.getAttribute("data-name") ?? "",
      detail: target.getAttribute("data-detail") ?? "",
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }

  return (
    <div
      ref={box}
      className="relative"
      onPointerMove={show}
      onPointerDown={show}
      onPointerLeave={() => setTip(null)}
    >
      {children}
      {tip && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-lg border border-line bg-background px-3 py-2 shadow-lg"
          style={{ left: tip.x, top: tip.y }}
        >
          <p className="title-4">{tip.name}</p>
          <p className="caption-5 text-muted">{tip.detail}</p>
        </div>
      )}
    </div>
  );
}
