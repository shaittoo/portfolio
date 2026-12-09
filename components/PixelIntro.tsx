"use client";

import { useEffect, useRef, useState } from "react";

/**
 * First-visit intro: "WELCOME" builds up pixel by pixel, a block cursor blinks,
 * then the whole screen dissolves in pixels to reveal the page.
 * Shown once per browser session. Skipped for reduced motion (see the head script
 * in app/layout.tsx), and any click, tap or key skips straight to the reveal.
 */

// 5x7 pixel letters.
const GLYPHS: Record<string, string[]> = {
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
};
const WORD = "WELCOME";
const CURSOR_W = 3;
const WORD_COLS = WORD.length * 6 - 1 + 1 + CURSOR_W; // letters, gaps, a gap, then the cursor

const BUILD_MS = 700;
const HOLD_MS = 550;
const DISSOLVE_MS = 700;

export default function PixelIntro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    if (root.dataset.intro === "skip" || !canvas) {
      setDone(true);
      return;
    }
    // Page took so long to load that the visitor has already been looking at it. Don't cover it.
    const doc = document as Document & { prerendering?: boolean };
    if (!doc.prerendering && !document.hidden && performance.now() > 3500) {
      root.dataset.intro = "skip";
      return;
    }

    let cancelled = false;
    let stop = () => {};
    // Chrome can load the page in the background while the URL is still being typed.
    // Wait until it's actually on screen, or the intro plays where nobody sees it.
    const begin = () => {
      if (cancelled) return;
      if (doc.prerendering) {
        document.addEventListener("prerenderingchange", begin, { once: true });
        return;
      }
      if (document.hidden) {
        document.addEventListener("visibilitychange", begin, { once: true });
        return;
      }
      // Started: turn off the CSS failsafe that hides the overlay after 4s.
      if (overlayRef.current) overlayRef.current.style.animation = "none";
      stop = runIntro(canvas, () => setDone(true));
    };
    begin();
    return () => {
      cancelled = true;
      document.removeEventListener("prerenderingchange", begin);
      document.removeEventListener("visibilitychange", begin);
      stop();
    };
  }, []);

  if (done) return null;
  return (
    <div ref={overlayRef} aria-hidden className="pixel-intro fixed inset-0 z-[80] bg-background">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

function runIntro(canvas: HTMLCanvasElement, onDone: () => void): () => void {
  const root = document.documentElement;
  try {
    sessionStorage.setItem("intro-seen", "1");
  } catch {}
  // Reveal lands on the top of the page, unless the link points at a section.
  if (!location.hash) window.scrollTo(0, 0);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    onDone();
    return () => {};
  }

  const styles = getComputedStyle(root);
  const bg = styles.getPropertyValue("--background").trim() || "#fff";
  const fg = styles.getPropertyValue("--foreground").trim() || "#000";
  const accent = styles.getPropertyValue("--accent-text").trim() || fg;

  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Pixel size: the word takes about 70% of the width on desktop, more on phones.
  const P = Math.max(5, Math.min(18, Math.floor((w * (w < 640 ? 0.86 : 0.6)) / WORD_COLS)));
  const cols = Math.ceil(w / P);
  const rows = Math.ceil(h / P);
  const ox = Math.floor((cols - WORD_COLS) / 2);
  const oy = Math.floor((rows - 7) / 2);

  // Letter pixels, each with a random time to appear.
  const letter: { x: number; y: number; t: number }[] = [];
  [...WORD].forEach((ch, li) => {
    GLYPHS[ch].forEach((row, y) => {
      [...row].forEach((bit, x) => {
        if (bit === "1") letter.push({ x: ox + li * 6 + x, y: oy + y, t: Math.random() });
      });
    });
  });
  const cursor: { x: number; y: number }[] = [];
  for (let y = 0; y < 7; y++) for (let x = 0; x < CURSOR_W; x++) cursor.push({ x: ox + WORD.length * 6 + x, y: oy + y });

  // When each cell clears during the dissolve: mostly random, a little from the middle out.
  const cx = cols / 2;
  const cy = rows / 2;
  const maxD = Math.hypot(cx, cy);
  const clearAt = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) clearAt[y * cols + x] = 0.7 * Math.random() + 0.3 * (Math.hypot(x - cx, y - cy) / maxD);

  let start = -1;
  const dissolveFrom = BUILD_MS + HOLD_MS;
  let frame = 0;

  const skip = () => {
    if (start < 0) return;
    const t = performance.now() - start;
    if (t < dissolveFrom) {
      // Jump to the reveal from wherever we are.
      start = performance.now() - dissolveFrom;
    }
  };

  const draw = (now: number) => {
    if (start < 0) start = now;
    const t = now - start;
    const build = Math.min(1, t / BUILD_MS);
    const dissolve = Math.max(0, (t - dissolveFrom) / DISSOLVE_MS);
    const gone = (x: number, y: number) => clearAt[y * cols + x] < dissolve;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = bg;
    if (dissolve === 0) {
      ctx.fillRect(0, 0, w, h);
    } else {
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) if (!gone(x, y)) ctx.fillRect(x * P, y * P, P, P);
    }

    ctx.fillStyle = fg;
    for (const p of letter) if (p.t <= build && !gone(p.x, p.y)) ctx.fillRect(p.x * P, p.y * P, P, P);

    // Cursor shows once the word is built and blinks while it holds.
    if (build >= 1 && Math.floor((t - BUILD_MS) / 260) % 2 === 0) {
      ctx.fillStyle = accent;
      for (const p of cursor) if (!gone(p.x, p.y)) ctx.fillRect(p.x * P, p.y * P, P, P);
    }

    if (dissolve >= 1) {
      onDone();
      return;
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  window.addEventListener("pointerdown", skip);
  window.addEventListener("keydown", skip);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointerdown", skip);
    window.removeEventListener("keydown", skip);
  };
}
