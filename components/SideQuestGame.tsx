"use client";

import { useEffect, useRef, useState } from "react";
import { isSoundOn, playClick, playStick, unlockAudio } from "@/lib/uiSound";

/*
 * Side quest: an endless runner. Pixel me runs; balls from my hobbies and trail rocks come at her.
 * Space, the up arrow, a click, or a tap makes her jump. The score is how long she lasts.
 * Drawn on a tiny 320 x 100 canvas and scaled up with crisp pixels.
 */
const W = 320;
const H = 100;
const GROUND = 86;
const GRAVITY = 0.55;
const JUMP = -8.2;
const PLAYER = { x: 28, w: 24, h: 24 };

type Obstacle = { x: number; y: number; w: number; h: number; kind: "softball" | "volleyball" | "basketball" | "rock" };

const COLORS = {
  softball: ["#fafaf5", "#d23c3c"],
  volleyball: ["#fafaf5", "#3c6ec8", "#f0c83c"],
  basketball: ["#dc7828", "#964614"],
  rock: ["#8c8c94", "#6a6a72"],
};

function readBest() {
  try {
    return Number(localStorage.getItem("sidequest-best")) || 0;
  } catch {
    return 0;
  }
}

export default function SideQuestGame({ onExit }: { onExit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"ready" | "playing" | "over">("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const jumpRef = useRef<() => void>(() => {});

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.imageSmoothingEnabled = false;

    const sprite = new Image();
    sprite.src = "/sprites/hobby-running.png";
    const styles = getComputedStyle(document.documentElement);
    const line = styles.getPropertyValue("--line").trim() || "rgba(0,0,0,0.1)";
    const muted = styles.getPropertyValue("--muted").trim() || "#888";

    let y = GROUND - PLAYER.h;
    let vy = 0;
    let obstacles: Obstacle[] = [];
    let speed = 3;
    let t = 0;
    let nextSpawn = 60;
    let points = 0;
    let mode: "ready" | "playing" | "over" = "ready";
    let raf = 0;

    const reset = () => {
      y = GROUND - PLAYER.h;
      vy = 0;
      obstacles = [];
      speed = 3;
      t = 0;
      nextSpawn = 60;
      points = 0;
      setScore(0);
    };

    jumpRef.current = () => {
      unlockAudio();
      if (mode === "over") {
        reset();
        mode = "playing";
        setState("playing");
        return;
      }
      if (mode === "ready") {
        mode = "playing";
        setState("playing");
      }
      if (y >= GROUND - PLAYER.h - 0.5) {
        vy = JUMP;
        if (isSoundOn()) playClick();
      }
    };

    const spawn = () => {
      const kinds: Obstacle["kind"][] = ["softball", "volleyball", "basketball", "rock"];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const size = kind === "softball" ? 6 : kind === "rock" ? 10 : 9;
      // Balls sometimes fly at head height, so there's a reason to time the jump.
      const flying = kind !== "rock" && Math.random() < 0.3;
      obstacles.push({ x: W + 4, y: flying ? GROUND - 30 : GROUND - size, w: size, h: size, kind });
    };

    const drawObstacle = (o: Obstacle) => {
      const col = COLORS[o.kind];
      for (let i = 0; i < o.w; i++) {
        for (let j = 0; j < o.h; j++) {
          const dx = i - o.w / 2 + 0.5;
          const dy = j - o.h / 2 + 0.5;
          if (o.kind !== "rock" && dx * dx + dy * dy > (o.w / 2) * (o.w / 2)) continue;
          if (o.kind === "rock" && j < 3 && (i < 2 || i > o.w - 3)) continue;
          ctx.fillStyle = col[(i + j * 2) % 5 === 0 ? 1 : (i * j) % 7 === 0 && col[2] ? 2 : 0];
          ctx.fillRect(Math.round(o.x + i), Math.round(o.y + j), 1, 1);
        }
      }
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      t++;
      if (mode === "playing") {
        vy += GRAVITY;
        y = Math.min(GROUND - PLAYER.h, y + vy);
        if (y === GROUND - PLAYER.h) vy = 0;
        speed = 3 + Math.min(4, points / 400);
        if (--nextSpawn <= 0) {
          spawn();
          nextSpawn = 45 + Math.random() * 55 - Math.min(25, points / 60);
        }
        obstacles = obstacles.filter((o) => o.x + o.w > -4);
        for (const o of obstacles) o.x -= speed;
        points++;
        if (points % 5 === 0) setScore(Math.floor(points / 5));
        // Forgiving hitbox: the sprite has empty space around her.
        const px = PLAYER.x + 7;
        const pw = 9;
        const py = y + 3;
        const ph = 19;
        if (obstacles.some((o) => o.x < px + pw && o.x + o.w > px && o.y < py + ph && o.y + o.h > py)) {
          mode = "over";
          setState("over");
          playStick();
          const final = Math.floor(points / 5);
          const prev = readBest();
          if (final > prev) {
            try {
              localStorage.setItem("sidequest-best", String(final));
            } catch {
              // Private mode: the best score just isn't remembered.
            }
          }
          setBest(Math.max(prev, final));
        }
      }

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = line;
      ctx.fillRect(0, GROUND, W, 1);
      // Little trail pebbles drifting past.
      ctx.fillStyle = muted;
      for (let i = 0; i < 12; i++) {
        const x = (((i * 53 - t * (mode === "playing" ? speed : 0.5)) % W) + W) % W;
        ctx.fillRect(Math.round(x), GROUND + 3 + (i % 3) * 3, i % 2 ? 2 : 1, 1);
      }
      obstacles.forEach(drawObstacle);
      if (sprite.complete && sprite.naturalWidth) {
        const f = mode === "playing" && y >= GROUND - PLAYER.h ? Math.floor(t / 5) % 6 : 0;
        ctx.drawImage(sprite, f * 24, 0, 24, 24, PLAYER.x, Math.round(y), PLAYER.w, PLAYER.h);
      }
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jumpRef.current();
      }
      if (e.code === "Escape") onExit();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [onExit]);

  return (
    <div className="w-full px-4">
      <div className="mb-2 flex items-center justify-between font-mono text-xs uppercase tracking-widest text-muted">
        <span>Score {String(score).padStart(4, "0")}</span>
        <span>{best > 0 ? `Best ${String(best).padStart(4, "0")}` : "Side quest"}</span>
      </div>
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          jumpRef.current();
        }}
        aria-label="Jump"
        data-no-sound
        className="focus-ring relative block w-full touch-none rounded-xl"
      >
        <canvas ref={canvas} width={W} height={H} className="block w-full [image-rendering:pixelated]" />
        {state !== "playing" && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl bg-background/60 backdrop-blur-[2px]">
            <span className="title-2">{state === "over" ? "Ouch! Quest over" : "Side quest"}</span>
            <span className="caption-2 text-muted">
              {state === "over" ? "Tap or press Space to try again" : "Tap or press Space to jump over the balls and rocks"}
            </span>
          </span>
        )}
      </button>
      <div className="mt-3 text-center">
        <button
          type="button"
          onClick={onExit}
          className="focus-ring caption-2 rounded-full px-3 py-1 text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground"
        >
          Back to hobbies
        </button>
      </div>
    </div>
  );
}
