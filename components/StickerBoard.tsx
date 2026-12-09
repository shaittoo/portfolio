"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { skills } from "@/data/portfolio";
import { skillIcons } from "@/data/skillIcons";
import { playPeel, playStick, unlockAudio } from "@/lib/uiSound";

// Which logos become stickers. Only ones that are also in your skills list are shown,
// so the board never shows a tool you can't back up.
const PICKS = [
  "typescript", "react", "nextdotjs", "tailwindcss", "nodedotjs", "python", "fastapi", "javascript",
  "firebase", "prisma", "mysql", "docker", "figma", "git", "vercel", "flutter", "googleanalytics", "claude",
];

type Pos = { x: number; y: number; r: number };

// Deterministic "random" so the server and the browser lay the stickers out the same way.
function noise(i: number, salt: number) {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function scatter(count: number): Pos[] {
  // Three loose rows, every other row nudged sideways, so it reads as hand-placed, not a grid.
  const rows = 3;
  const cols = Math.ceil(count / rows);
  return Array.from({ length: count }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const shift = row % 2 ? 0.5 : 0;
    return {
      x: Math.min(1, Math.max(0, (col + shift) / (cols - 0.5) + (noise(i, 1) - 0.5) * 0.08)),
      y: Math.min(1, Math.max(0, row / (rows - 1) + (noise(i, 2) - 0.5) * 0.2)),
      r: Math.round((noise(i, 3) - 0.5) * 24),
    };
  });
}

type Vec = { x: number; y: number };

/*
 * How the peel works. Everything is in the sticker's own coordinates, with (0, 0) at its center.
 * A fold is a straight line { p : n·p = t } with unit normal n. The part of the sticker where
 * n·p < t has lifted off; it is drawn as the sticker's back, mirrored across the fold line.
 *
 * - Hover: a thin strip on the edge nearest the cursor lifts.
 * - Drag: the fold faces the direction you pull, and the more you pull, the farther it travels.
 * - Once the fold has passed the whole sticker, it is fully off the board and travels with the
 *   cursor, back side up. Dropping it sticks it down again, front side up.
 */
type Fold = { n: Vec; t: number; carried?: boolean; flat?: boolean };

const DEFAULT_N: Vec = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };

/** How far the sticker reaches in direction n (half its width, for a square). */
function reach(n: Vec, size: number) {
  return (size / 2) * (Math.abs(n.x) + Math.abs(n.y));
}

/** A polygon covering the half-plane n·p < t (side = -1) or n·p > t (side = 1), in px from the top-left. */
function halfPlane(n: Vec, t: number, side: 1 | -1, size: number) {
  const L = size * 3;
  const q = { x: n.x * t, y: n.y * t };
  const d = { x: -n.y, y: n.x };
  const pts = [
    { x: q.x + L * d.x, y: q.y + L * d.y },
    { x: q.x + L * d.x + side * L * n.x, y: q.y + L * d.y + side * L * n.y },
    { x: q.x - L * d.x + side * L * n.x, y: q.y - L * d.y + side * L * n.y },
    { x: q.x - L * d.x, y: q.y - L * d.y },
  ];
  return `polygon(${pts.map((p) => `${(p.x + size / 2).toFixed(1)}px ${(p.y + size / 2).toFixed(1)}px`).join(", ")})`;
}

/** Mirror across the fold line, as a CSS matrix around the sticker's center. */
function mirror(n: Vec, t: number) {
  const a = 1 - 2 * n.x * n.x;
  const b = -2 * n.x * n.y;
  const d = 1 - 2 * n.y * n.y;
  return `matrix(${a}, ${b}, ${b}, ${d}, ${2 * t * n.x}, ${2 * t * n.y})`;
}

function rotate(v: Vec, deg: number): Vec {
  const r = (deg * Math.PI) / 180;
  return { x: v.x * Math.cos(r) - v.y * Math.sin(r), y: v.x * Math.sin(r) + v.y * Math.cos(r) };
}

/**
 * A board of tech logo stickers. They slap on one by one when the board scrolls into view.
 * Grab one anywhere and it peels from that spot toward the cursor, comes all the way off,
 * and can be stuck down anywhere on the board. "Tidy up" puts them back.
 * Decorative only: the real skills list right below carries the same information as text.
 */
export default function StickerBoard({ shipped = {} }: { shipped?: Record<string, { lead: string; list?: string }> }) {
  const used = new Set(skills.flatMap((g) => g.items.map((s) => s.icon)).filter(Boolean));
  const stickers = PICKS.filter((k) => used.has(k) && skillIcons[k]).map((k) => ({ key: k, ...skillIcons[k] }));

  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; start: Vec; peeled: boolean; offset: Vec | null } | null>(null);
  const [pos, setPos] = useState<Pos[]>(() => scatter(stickers.length));
  const [order, setOrder] = useState<number[]>(() => stickers.map((_, i) => i));
  const [folds, setFolds] = useState<Map<number, Fold>>(() => new Map());
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [landing, setLanding] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<number | null>(null);
  const [size, setSize] = useState(72);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    const ro = new ResizeObserver(() => {
      const w = (el.querySelector("[data-sticker]") as HTMLElement | null)?.offsetWidth;
      if (w) setSize(w);
    });
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  /** null lays the sticker flat again, keeping the last fold direction so the CSS tween looks right. */
  function setFold(i: number, fold: Fold | null) {
    setFolds((m) => {
      const next = new Map(m);
      const prev = m.get(i);
      if (fold) next.set(i, fold);
      else if (prev) next.set(i, { n: prev.n, t: 0, flat: true, carried: prev.carried });
      return next;
    });
  }

  /** Pointer position in sticker i's own coordinates (centered, unrotated). */
  function local(i: number, el: HTMLElement, clientX: number, clientY: number): Vec {
    const r = el.getBoundingClientRect();
    return rotate({ x: clientX - (r.left + r.width / 2), y: clientY - (r.top + r.height / 2) }, -pos[i].r);
  }

  function onEnter(i: number, e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && active === null) onHover(i, e);
  }

  function onHover(i: number, e: ReactPointerEvent<HTMLDivElement>) {
    const p = local(i, e.currentTarget, e.clientX, e.clientY);
    const len = Math.hypot(p.x, p.y) || 1;
    const n = { x: -p.x / len, y: -p.y / len };
    setFold(i, { n, t: -(reach(n, size) - size * 0.16) });
  }

  function onDown(i: number, e: ReactPointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    unlockAudio();
    drag.current = { i, start: { x: e.clientX, y: e.clientY }, peeled: false, offset: null };
    setActive(i);
    setOrder((o) => [...o.filter((j) => j !== i), i]);
  }

  function onMove(i: number, e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.i !== i) {
      if (e.pointerType === "mouse" && active === null) onHover(i, e);
      return;
    }
    if (d.offset) {
      carry(i, d.offset, e.clientX, e.clientY);
      return;
    }
    const dx = e.clientX - d.start.x;
    const dy = e.clientY - d.start.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 3) return;
    if (!d.peeled) {
      d.peeled = true;
      playPeel();
      setRevealed(i);
    }
    // The fold faces the way you're pulling. The trailing side lifts first and folds over
    // toward the cursor; the farther you pull, the more comes up, until it's all the way off.
    const v = rotate({ x: dx / dist, y: dy / dist }, -pos[i].r);
    const R = reach(v, size);
    const t = -R + size * 0.16 + dist * 0.6;
    if (t < R) {
      setFold(i, { n: v, t });
      return;
    }
    // Fully off. From here it travels with the cursor, back side up, without jumping:
    // remember where the flipped sticker sits relative to the cursor right now.
    const el = e.currentTarget.getBoundingClientRect();
    const shift = rotate({ x: 2 * R * v.x, y: 2 * R * v.y }, pos[i].r);
    const cx = el.left + el.width / 2 + shift.x;
    const cy = el.top + el.height / 2 + shift.y;
    d.offset = { x: e.clientX - cx, y: e.clientY - cy };
    setFold(i, { n: v, t: R, carried: true });
    carry(i, d.offset, e.clientX, e.clientY);
  }

  /** Fully peeled: move the sticker with the cursor, keeping the same grip. */
  function carry(i: number, offset: Vec, clientX: number, clientY: number) {
    const area = board.current?.querySelector(".sticker-area") as HTMLElement | null;
    if (!area) return;
    const rect = area.getBoundingClientRect();
    const cx = clientX - offset.x - rect.left;
    const cy = clientY - offset.y - rect.top;
    const x = (cx - size / 2) / Math.max(1, rect.width - size);
    const y = (cy - size / 2) / Math.max(1, rect.height - size);
    setPos((ps) => ps.map((q, j) => (j === i ? { ...q, x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) } : q)));
  }

  function onUp(i: number) {
    const d = drag.current;
    if (!d || d.i !== i) return;
    drag.current = null;
    setActive(null);
    setFold(i, null);
    if (d.peeled) {
      playStick();
      // Land slightly big, then settle: the sticker being pressed down.
      setLanding(i);
      requestAnimationFrame(() => requestAnimationFrame(() => setLanding(null)));
      // A fresh little angle, like a sticker pressed down by hand.
      setPos((ps) => ps.map((q, j) => (j === i ? { ...q, r: Math.round((Math.random() - 0.5) * 20) } : q)));
    }
  }

  function onLeave(i: number) {
    if (drag.current?.i !== i) setFold(i, null);
  }

  return (
    <div className="relative">
      <div className="mb-3 flex items-center justify-end">
        <button
          type="button"
          onClick={() => setPos(scatter(stickers.length))}
          className="focus-ring caption-2 rounded-full px-3 py-1 text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground"
        >
          Tidy up
        </button>
      </div>

      <div
        ref={board}
        aria-hidden
        className="relative h-72 overflow-hidden rounded-3xl border border-dashed border-line bg-surface/40 [--s:3.5rem] sm:h-80 sm:[--s:4.5rem]"
        style={{ backgroundImage: "radial-gradient(var(--line) 1px, transparent 1.5px)", backgroundSize: "18px 18px" }}
      >
        <div className="sticker-area absolute inset-3 sm:inset-5">
          {stickers.map((s, i) => {
            const p = pos[i];
            const dragging = active === i;
            const stored = folds.get(i);
            const fold = stored && !stored.flat ? stored : undefined;
            const n = stored?.n ?? DEFAULT_N;
            const R = reach(n, size);
            // Flat is a fold sitting just outside the sticker, so CSS can tween into and out of it.
            const t = fold?.carried ? R + 1 : fold ? fold.t : -R - 1;
            // Follow the cursor exactly while dragging; snap (no tween) right after a carried sticker lands.
            const following = (dragging && !!fold) || (!!stored?.flat && !!stored.carried);
            const ease = following ? "none" : "clip-path 260ms cubic-bezier(0.22, 1, 0.36, 1), transform 260ms cubic-bezier(0.22, 1, 0.36, 1)";
            return (
              <div
                key={s.key}
                data-sticker
                onPointerEnter={(e) => onEnter(i, e)}
                onPointerDown={(e) => onDown(i, e)}
                onPointerMove={(e) => onMove(i, e)}
                onPointerUp={() => onUp(i)}
                onPointerCancel={() => onUp(i)}
                onPointerLeave={() => onLeave(i)}
                className={`absolute size-[var(--s)] touch-none select-none ${
                  dragging ? "cursor-grabbing" : "cursor-grab transition-[left,top] duration-500 ease-out-soft"
                }`}
                style={{
                  left: `calc(${p.x} * (100% - var(--s)))`,
                  top: `calc(${p.y} * (100% - var(--s)))`,
                  zIndex: order.indexOf(i) + 1,
                }}
              >
                <div
                  className={`relative size-full motion-reduce:transition-none ${shown ? "opacity-100" : "opacity-0"}`}
                  style={{
                    transform: shown ? `rotate(${p.r}deg) scale(${landing === i ? 1.15 : 1})` : `rotate(${p.r - 20}deg) scale(1.6)`,
                    filter: fold?.carried
                      ? "drop-shadow(0 16px 14px rgba(0,0,0,0.3))"
                      : "drop-shadow(0 2px 3px rgba(0,0,0,0.25))",
                    // One shorthand (React warns when it's mixed with transitionDelay). The delay staggers
                    // the slap-on entrance; after that it's 0 so drags and drops respond right away.
                    transition:
                      landing === i
                        ? "none"
                        : (() => {
                            const delay = shown && active === null && !stored ? i * 55 : 0;
                            return `transform 500ms cubic-bezier(0.34,1.56,0.64,1) ${delay}ms, opacity 500ms ease-out ${delay}ms, filter 300ms ease-out`;
                          })(),
                  }}
                >
                  {/* Front, the part still stuck down. */}
                  <div className="absolute inset-0" style={{ clipPath: halfPlane(n, t, 1, size), transition: ease }}>
                    <StickerArt path={s.path} color={s.color ?? "#111111"} />
                  </div>
                  {/* The lifted part, showing the sticker's back, mirrored across the fold. */}
                  <div className="pointer-events-none absolute inset-0 [filter:drop-shadow(0_3px_3px_rgba(0,0,0,0.28))]">
                    <div
                      className="absolute inset-0"
                      style={{
                        clipPath: fold?.carried ? "none" : halfPlane(n, t, -1, size),
                        transform: fold?.carried ? mirror(n, 0) : mirror(n, t),
                        transition: ease,
                      }}
                    >
                      <StickerArt path={s.path} back />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Says where the last peeled sticker's tech was used. aria-live so screen readers hear it too. */}
      <p aria-live="polite" className="body-5 mt-4 min-h-[1.5em] text-muted">
        {revealed === null ? (
          "Peel a sticker to see where it shipped"
        ) : (
          <span key={revealed} className="motion-safe:animate-[fade-in_400ms_ease-out]">
            <span className="text-foreground">{stickers[revealed].title}</span>
            {shipped[stickers[revealed].key] ? (
              <>
                {" "}
                {shipped[stickers[revealed].key].lead}{" "}
                <span className="text-accent-text">{shipped[stickers[revealed].key].list}</span>
              </>
            ) : (
              " is in my toolkit"
            )}
          </span>
        )}
      </p>
    </div>
  );
}

/**
 * A die-cut sticker: the logo with a thick white border that follows its shape.
 * The back is the same silhouette in the cream color of sticker backing paper.
 */
function StickerArt({ path, color = "#111111", back = false }: { path: string; color?: string; back?: boolean }) {
  return (
    <svg viewBox="-4 -4 32 32" className="size-full overflow-visible">
      {back && (
        <defs>
          <linearGradient id="sticker-back" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d9d5ca" />
            <stop offset="1" stopColor="#f6f4ee" />
          </linearGradient>
        </defs>
      )}
      <path
        d={path}
        fill={back ? "url(#sticker-back)" : "#ffffff"}
        stroke={back ? "url(#sticker-back)" : "#ffffff"}
        strokeWidth={5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {!back && <path d={path} fill={color} />}
    </svg>
  );
}
