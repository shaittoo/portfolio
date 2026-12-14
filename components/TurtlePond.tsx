"use client";

import { useEffect, useRef } from "react";

type Turtle = {
  x: number;
  y: number;
  angle: number;
  turn: number;
  speed: number;
  size: number;
  phase: number;
  wakeIn: number;
};
type Ring = { x: number; y: number; r: number; life: number };
type Colors = {
  water: string;
  ripple: string;
  shell: string;
  edge: string;
  scute: string;
  skin: string;
  shadow: string;
};

const DARK: Colors = {
  water: "rgba(6,24,16,0.55)",
  ripple: "rgba(160,220,190,0.07)",
  shell: "#3f5a2e",
  edge: "#2a3d1e",
  scute: "rgba(18,28,10,0.6)",
  skin: "#8a9a62",
  shadow: "rgba(0,0,0,0.35)",
};
const LIGHT: Colors = {
  water: "rgba(20,83,45,0.07)",
  ripple: "rgba(20,83,45,0.06)",
  shell: "#5b7a3c",
  edge: "#3d5527",
  scute: "rgba(30,45,15,0.45)",
  skin: "#9aab70",
  shadow: "rgba(20,40,20,0.15)",
};

function isDark() {
  const picked = document.documentElement.dataset.theme;
  return picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** One turtle seen from above, facing up before rotation. `flap` runs from -1 to 1. */
function drawTurtle(g: CanvasRenderingContext2D, t: Turtle, c: Colors) {
  const s = t.size;
  const flap = Math.sin(t.phase);
  g.save();
  g.translate(t.x, t.y);
  g.rotate(t.angle + Math.PI / 2);

  // Soft shadow on the pond floor.
  g.fillStyle = c.shadow;
  g.beginPath();
  g.ellipse(s * 0.25, s * 0.35, s * 0.85, s * 1.05, 0, 0, Math.PI * 2);
  g.fill();

  // Flippers: drawn for the right side, then mirrored for the left.
  g.fillStyle = c.skin;
  for (const side of [1, -1]) {
    g.save();
    g.scale(side, 1);
    g.save();
    g.translate(s * 0.55, -s * 0.45);
    g.rotate(-0.45 + 0.55 * flap);
    g.beginPath();
    g.ellipse(s * 0.5, 0, s * 0.56, s * 0.15, 0.25, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.save();
    g.translate(s * 0.45, s * 0.62);
    g.rotate(0.7 - 0.25 * flap);
    g.beginPath();
    g.ellipse(s * 0.22, 0, s * 0.26, s * 0.11, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.restore();
  }

  // Tail and head.
  g.beginPath();
  g.moveTo(-s * 0.09, s * 0.95);
  g.lineTo(0, s * 1.28);
  g.lineTo(s * 0.09, s * 0.95);
  g.fill();
  g.save();
  g.translate(0, -s * 1.12);
  g.rotate(Math.sin(t.phase * 0.5) * 0.12);
  g.beginPath();
  g.ellipse(0, -s * 0.12, s * 0.27, s * 0.34, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = c.edge;
  for (const side of [1, -1]) {
    g.beginPath();
    g.arc(side * s * 0.13, -s * 0.24, s * 0.045, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Shell with a row of scutes down the middle.
  g.fillStyle = c.shell;
  g.strokeStyle = c.edge;
  g.lineWidth = s * 0.07;
  g.beginPath();
  g.ellipse(0, 0, s * 0.78, s, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = c.scute;
  g.lineWidth = s * 0.05;
  for (const i of [-1, 0, 1]) {
    const cy = i * s * 0.52;
    const r = s * 0.27;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      const px = Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.stroke();
    for (const side of [1, -1]) {
      g.beginPath();
      g.moveTo(side * r * 0.87, cy);
      g.lineTo(side * s * 0.74, cy * 1.05);
      g.stroke();
    }
  }
  g.fillStyle = "rgba(255,255,255,0.08)";
  g.beginPath();
  g.ellipse(-s * 0.22, -s * 0.35, s * 0.25, s * 0.4, -0.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/**
 * A shallow pond behind the closing pitch: a few turtles paddle around, leave
 * ripples behind them, and swim away from the cursor. Pauses when off screen,
 * draws one still frame for reduced motion, and fades out at the edges.
 */
export default function TurtlePond() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cv = canvas;
    const g = ctx;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let colors = isDark() ? DARK : LIGHT;
    let turtles: Turtle[] = [];
    let rings: Ring[] = [];
    let mouse: { x: number; y: number } | null = null;
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = false;

    // The words sit in an oval in the middle; turtles swim around it so they never cover the text.
    const inText = (x: number, y: number) => {
      const rx = Math.min(w * 0.34, 340);
      const ry = h * 0.38;
      return ((x - w / 2) / rx) ** 2 + ((y - h / 2) / ry) ** 2;
    };

    function spawn() {
      const count = Math.max(2, Math.min(5, Math.round(w / 260)));
      const base = w < 640 ? 13 : 18;
      turtles = Array.from({ length: count }, (_, i) => ({
        // Start along the outer ring, spread around it.
        x: w / 2 + Math.cos((i / count) * Math.PI * 2) * w * 0.42,
        y: h / 2 + Math.sin((i / count) * Math.PI * 2) * h * 0.4,
        angle: Math.random() * Math.PI * 2,
        turn: 0,
        speed: 14 + Math.random() * 12,
        size: base + Math.random() * 8,
        phase: Math.random() * Math.PI * 2,
        wakeIn: Math.random(),
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = cv.getBoundingClientRect();
      const first = w === 0;
      w = rect.width;
      h = rect.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (first || turtles.length === 0) spawn();
      draw();
    }

    function step(dt: number) {
      time += dt;
      const margin = 30;
      for (const t of turtles) {
        // Wander: the turn rate drifts a little at a time.
        t.turn += (Math.random() - 0.5) * dt * 1.6;
        t.turn = Math.max(-0.6, Math.min(0.6, t.turn * 0.99));
        let boost = 1;

        // Head back toward the middle when near an edge.
        if (t.x < margin || t.x > w - margin || t.y < margin || t.y > h - margin) {
          const want = Math.atan2(h / 2 - t.y, w / 2 - t.x);
          const diff = Math.atan2(Math.sin(want - t.angle), Math.cos(want - t.angle));
          t.angle += diff * dt * 1.4;
        }
        // Steer around the text in the middle.
        const k = inText(t.x, t.y);
        if (k < 1.3) {
          const want = Math.atan2(t.y - h / 2, t.x - w / 2);
          const diff = Math.atan2(Math.sin(want - t.angle), Math.cos(want - t.angle));
          t.angle += diff * dt * (k < 1 ? 4 : 1.6);
        }
        // Swim away from the cursor.
        if (mouse) {
          const dx = t.x - mouse.x;
          const dy = t.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 130) {
            const want = Math.atan2(dy, dx);
            const diff = Math.atan2(Math.sin(want - t.angle), Math.cos(want - t.angle));
            t.angle += diff * dt * 3;
            boost = 1 + (130 - d) / 60;
          }
        }

        t.angle += t.turn * dt;
        const v = t.speed * boost;
        t.x += Math.cos(t.angle) * v * dt;
        t.y += Math.sin(t.angle) * v * dt;
        t.phase += dt * (1.8 + v / 10);

        t.wakeIn -= dt * boost;
        if (t.wakeIn <= 0) {
          t.wakeIn = 0.7;
          rings.push({ x: t.x - Math.cos(t.angle) * t.size, y: t.y - Math.sin(t.angle) * t.size, r: t.size * 0.5, life: 1 });
        }
      }
      for (const r of rings) {
        r.r += 16 * dt;
        r.life -= dt * 0.55;
      }
      rings = rings.filter((r) => r.life > 0);
    }

    function draw() {
      g.clearRect(0, 0, w, h);
      g.fillStyle = colors.water;
      g.fillRect(0, 0, w, h);

      // Light rippling across the surface.
      g.strokeStyle = colors.ripple;
      g.lineWidth = 1.5;
      const lines = Math.ceil(h / 26);
      for (let k = 0; k <= lines; k++) {
        const y0 = (k * h) / lines + Math.sin(time * 0.3 + k) * 6;
        g.beginPath();
        for (let x = 0; x <= w + 24; x += 24) {
          const y = y0 + Math.sin(x * 0.018 + time * 0.8 + k * 1.7) * 4;
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      }

      for (const r of rings) {
        g.strokeStyle = colors.ripple.replace(/[\d.]+\)$/, `${(0.22 * r.life).toFixed(3)})`);
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(r.x, r.y, r.r, r.r * 0.8, 0, 0, Math.PI * 2);
        g.stroke();
      }
      for (const t of turtles) drawTurtle(g, t, colors);
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      step(dt);
      draw();
      raf = visible ? requestAnimationFrame(frame) : 0;
    }

    function start() {
      if (still || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(cv);

    const section = cv.parentElement;
    const onMove = (e: PointerEvent) => {
      const rect = cv.getBoundingClientRect();
      mouse = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => (mouse = null);
    section?.addEventListener("pointermove", onMove);
    section?.addEventListener("pointerleave", onLeave);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    const recolor = () => {
      colors = isDark() ? DARK : LIGHT;
      draw();
    };
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", recolor);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", recolor);
      section?.removeEventListener("pointermove", onMove);
      section?.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 size-full"
      style={{
        maskImage: "radial-gradient(ellipse 50% 50% at center, black 70%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 50% 50% at center, black 70%, transparent 100%)",
      }}
    />
  );
}
