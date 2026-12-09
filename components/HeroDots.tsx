"use client";

import { useEffect, useRef } from "react";

const GAP = 22;
const DOT = 1.1;
const RADIUS = 130; // how far from the cursor the dots react, in px
const PUSH = 14; // how far the closest dots get nudged

/**
 * The dot grid behind the top of the page. Dots near the cursor drift away from it,
 * grow a little and pick up the accent green, then ease back when the cursor leaves.
 * Static on touch screens and for reduced motion. The loop sleeps once everything settles.
 */
export default function HeroDots() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const c = canvas;
    const g = ctx;

    const interactive =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dots: { x: number; y: number; ox: number; oy: number; k: number }[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let mouse: { x: number; y: number } | null = null;
    let raf = 0;
    let base = "rgba(0,0,0,0.16)";
    let accent = "#14532d";

    function colors() {
      const css = getComputedStyle(document.documentElement);
      // Canvas can't read color-mix(), so turn the text color into a faint rgba.
      // Let the canvas normalize it first: "#fff" and "white" both come back as "#ffffff".
      g.fillStyle = "#000";
      g.fillStyle = css.getPropertyValue("--foreground").trim() || "#000";
      const m = String(g.fillStyle).match(/^#([0-9a-f]{6})$/i);
      const n = m ? parseInt(m[1], 16) : 0;
      // Light text means dark mode: dots need to be brighter to read as light gray on charcoal.
      const darkMode = (n >> 16) > 128;
      base = `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${darkMode ? 0.3 : 0.16})`;
      accent = css.getPropertyValue("--accent-text").trim() || accent;
    }

    function layout() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      dots = [];
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) dots.push({ x, y, ox: 0, oy: 0, k: 0 });
      }
      draw();
    }

    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = base;
      // Plain dots in one pass, highlighted ones after, so the fill color changes only twice.
      g.beginPath();
      for (const d of dots) {
        if (d.k > 0.05) continue;
        g.moveTo(d.x + d.ox + DOT, d.y + d.oy);
        g.arc(d.x + d.ox, d.y + d.oy, DOT, 0, Math.PI * 2);
      }
      g.fill();
      for (const d of dots) {
        if (d.k <= 0.05) continue;
        g.globalAlpha = 0.25 + d.k * 0.75;
        g.fillStyle = accent;
        g.beginPath();
        g.arc(d.x + d.ox, d.y + d.oy, DOT + d.k * 1.2, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    function step() {
      let moving = false;
      for (const d of dots) {
        let tx = 0;
        let ty = 0;
        let tk = 0;
        if (mouse) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < RADIUS && dist > 0.001) {
            const f = (1 - dist / RADIUS) ** 2;
            tx = (dx / dist) * f * PUSH;
            ty = (dy / dist) * f * PUSH;
            tk = f;
          }
        }
        d.ox += (tx - d.ox) * 0.15;
        d.oy += (ty - d.oy) * 0.15;
        d.k += (tk - d.k) * 0.15;
        if (Math.abs(d.ox - tx) > 0.05 || Math.abs(d.oy - ty) > 0.05 || Math.abs(d.k - tk) > 0.01) moving = true;
      }
      draw();
      raf = moving || mouse ? requestAnimationFrame(step) : 0;
    }

    function wake() {
      if (!raf) raf = requestAnimationFrame(step);
    }

    function onMove(e: PointerEvent) {
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      mouse = x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null;
      wake();
    }
    function onLeave() {
      mouse = null;
      wake();
    }

    colors();
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(c);
    // Re-read colors when the theme toggle flips data-theme on <html>.
    const mo = new MutationObserver(() => {
      colors();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (interactive) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[110svh] w-full"
      style={{
        maskImage: "linear-gradient(to bottom, black 55%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, black 55%, transparent)",
      }}
    />
  );
}
