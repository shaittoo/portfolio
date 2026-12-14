"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { Pause, Play } from "@phosphor-icons/react";
import { playMeow, playPaperFlip, playPour, playSip, unlockAudio } from "@/lib/uiSound";
import WorldMapDialog from "@/components/WorldMapDialog";
import { WIN, cloud, mixColor, roundedPoly, scenes, type Ctx, type Draw } from "@/lib/carScenes";

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  );


function isDark() {
  const picked = document.documentElement.dataset.theme;
  return picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

// Decided once per page load (effects can run twice in development), then remembered for the tab.
let introDecision: boolean | null = null;
function shouldPlayIntro() {
  if (introDecision !== null) return introDecision;
  introDecision = false;
  try {
    if (!sessionStorage.getItem("drive-started") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      introDecision = true;
      sessionStorage.setItem("drive-started", "1");
    }
  } catch {
    // Storage blocked: just start driving.
  }
  return introDecision;
}

const smooth = (v: number) => {
  const c = Math.min(1, Math.max(0, v));
  return c * c * (3 - 2 * c);
};

/**
 * Everything outside the glass: sky, clouds, the scenes passing at different speeds,
 * roadside posts and power lines, and a green road sign at the start of each province.
 * Returns which scene is in the middle of the window.
 */
function drawWorld(g: Ctx, W: number, H: number, cam: number, t: number, u: number, font: string) {
  const N = scenes.length;
  const L = W * 1.3;
  const total = N * L;
  const c = ((cam % total) + total) % total;
  const hy = H * WIN.horizon;
  const wb = H * WIN.bottom;

  const center = c + W / 2;
  const idx = Math.floor(center / L) % N;
  const next = (idx + 1) % N;
  const f = smooth(((center % L) / L - 0.72) / 0.28);
  const a = scenes[idx];
  const b = scenes[next];

  const sky = g.createLinearGradient(0, H * WIN.top, 0, hy);
  sky.addColorStop(0, mixColor(a.sky[0], b.sky[0], f));
  sky.addColorStop(1, mixColor(a.sky[1], b.sky[1], f));
  g.fillStyle = sky;
  g.fillRect(0, 0, W, wb);

  // Clouds drift slowly; each keeps its own size and height.
  const gap = 230 * u;
  const cOff = c * 0.12;
  const first = Math.floor(cOff / gap) - 1;
  for (let k = first; k < first + W / gap + 3; k++) {
    const r1 = Math.abs(Math.sin(k * 91.7));
    const r2 = Math.abs(Math.sin(k * 37.3));
    if (r1 < 0.35) continue;
    cloud(g, k * gap - cOff, H * (0.12 + 0.12 * r2), (26 + 24 * r1) * u);
  }

  const layer = (p: number, pick: (s: (typeof scenes)[number]) => (d: Draw) => void) => {
    const span = L * p;
    const off = c * p;
    const start = Math.floor(off / span) - 1;
    for (let j = start; j <= start + Math.ceil(W / span) + 2; j++) {
      const sx = j * span - off;
      if (sx > W || sx + span < 0) continue;
      const s = scenes[((j % N) + N) % N];
      pick(s)({ g, x: sx, w: span, W, H, hy, wb, t, u });
    }
  };
  layer(0.4, (s) => s.far);
  // Distance haze: far things fade toward the sky, like real air.
  const haze = g.createLinearGradient(0, H * WIN.top, 0, hy + 2);
  haze.addColorStop(0, "rgba(255,255,255,0.04)");
  haze.addColorStop(1, "rgba(255,255,255,0.32)");
  g.fillStyle = haze;
  g.fillRect(0, 0, W, hy + 2);

  // Ground, blended where one province turns into the next so there are no hard seams.
  const step = Math.max(4, 6 * u);
  for (let x = 0; x < W; x += step) {
    const wx = c + x;
    const j = Math.floor(wx / L) % N;
    const fr = (wx % L) / L;
    const k = smooth((fr - 0.82) / 0.18);
    g.fillStyle = k > 0 ? mixColor(scenes[j].ground, scenes[(j + 1) % N].ground, k) : scenes[j].ground;
    g.fillRect(x, hy, step + 1, wb - hy + 1);
  }
  layer(1, (s) => s.mid);
  const low = g.createLinearGradient(0, hy, 0, hy + H * 0.1);
  low.addColorStop(0, "rgba(255,255,255,0.22)");
  low.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = low;
  g.fillRect(0, hy, W, H * 0.1);

  // Roadside: grass, fence posts, then power poles with sagging lines.
  const roadside = mixColor(mixColor(a.ground, b.ground, f), "#1e2a16", 0.28);
  g.fillStyle = roadside;
  g.fillRect(0, wb - H * 0.05, W, H * 0.06);
  const postGap = 64 * u;
  const pOff = (c * 1.8) % postGap;
  g.fillStyle = "#8b7355";
  for (let x = -pOff; x < W + postGap; x += postGap) g.fillRect(x, wb - H * 0.085, 4 * u, H * 0.05);
  g.fillRect(0, wb - H * 0.08, W, 2 * u);

  const poleGap = 520 * u;
  const poleOff = (c * 1.8) % poleGap;
  const poles: number[] = [];
  for (let x = -poleOff - poleGap; x < W + poleGap * 2; x += poleGap) poles.push(x);
  const poleTop = Math.max(H * (WIN.top + 0.06), H * 0.07);
  g.fillStyle = "#5c4a3a";
  for (const x of poles) {
    g.fillRect(x - 3 * u, poleTop, 6 * u, wb - poleTop);
    g.fillRect(x - 22 * u, poleTop + 10 * u, 44 * u, 4 * u);
  }
  g.strokeStyle = "rgba(40,40,40,0.55)";
  g.lineWidth = 1.2 * u;
  for (let i = 0; i < poles.length - 1; i++) {
    for (const dx of [-18, 18]) {
      const x1 = poles[i] + dx * u;
      const x2 = poles[i + 1] + dx * u;
      const y = poleTop + 12 * u;
      g.beginPath();
      g.moveTo(x1, y);
      g.quadraticCurveTo((x1 + x2) / 2, y + 26 * u, x2, y);
      g.stroke();
    }
  }

  // A road sign for each province, passing just as its scene arrives.
  const sp = 1.3;
  const sOff = c * sp;
  const period = total * sp;
  for (let j = 0; j < N; j++) {
    const base = W / 2 + (j * L - W / 2 + 0.1 * L) * sp;
    for (const rep of [-1, 0, 1]) {
      const sx = base + rep * period - sOff;
      if (sx < -200 * u || sx > W + 200 * u) continue;
      const label = scenes[j].province;
      g.font = `600 ${15 * u}px ${font}`;
      const bw = g.measureText(label).width + 28 * u;
      const bh = 34 * u;
      const top = hy - H * 0.06;
      g.fillStyle = "#6b6b6b";
      g.fillRect(sx - 2 * u, top + bh, 4 * u, wb - top - bh);
      g.fillStyle = "#1f6b3a";
      g.beginPath();
      g.roundRect(sx - bw / 2, top, bw, bh, 5 * u);
      g.fill();
      g.strokeStyle = "#f4f4f4";
      g.lineWidth = 1.5 * u;
      g.beginPath();
      g.roundRect(sx - bw / 2 + 3 * u, top + 3 * u, bw - 6 * u, bh - 6 * u, 3 * u);
      g.stroke();
      g.fillStyle = "#ffffff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(label, sx, top + bh / 2 + 1 * u);
    }
  }
  return idx;
}

type Palette = { wall: string; tintDark: boolean };

/**
 * The hero scene: a car's side window on a road trip through Project 82 provinces.
 * On the sill sit a calico cat, a turtle bobblehead and a camera whose screen shows the
 * view; a folded map is tucked in the corner and travel stickers cover the door.
 */
export default function CarWindow({ overlay }: { overlay?: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // A real link laid over the framed portrait, moved into place on every draw.
  const portraitLink = useRef<HTMLAnchorElement>(null);
  // The other things on the table you can click: the map, the laptop, the cat and the coffee.
  const mapBtn = useRef<HTMLButtonElement>(null);
  const laptopLink = useRef<HTMLAnchorElement>(null);
  const catBtn = useRef<HTMLButtonElement>(null);
  const coffeeBtn = useRef<HTMLButtonElement>(null);
  const [worldOpen, setWorldOpen] = useState(false);
  // True once the mug is drunk dry; the next click refills it.
  const [mugEmpty, setMugEmpty] = useState(false);
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null); // the visitor's own pause or play
  const paused = choice ?? reduced;
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cv = canvas;
    const g = ctx;

    let W = 0;
    let H = 0;
    let cam = 0;
    let t = 0;
    let raf = 0;
    let last = 0;
    let visible = false;
    // "The car pulls away": on the first visit this session the curtains start nearly
    // closed and the car is parked, then the curtains open and the drive speeds up.
    let intro = 0;
    let introOn = shouldPlayIntro();
    let speedMul = introOn ? 0 : 1;
    let pal: Palette = { wall: "#fafafa", tintDark: false };
    // Little reactions to clicks, timed in real seconds so they still play while the drive is paused.
    const clockNow = () => performance.now() / 1000;
    const pokes = { cat: -9, coffee: -9, map: -9 };
    // The coffee goes down a quarter with every sip. When it's empty, the next click refills it.
    const SIP = 1.1;
    const POUR = 1.4;
    const cup = { from: 1, to: 1, refillAt: -9 };
    const cupLevel = (at: number) => (cup.refillAt > 0 && at >= cup.refillAt + POUR ? 1 : cup.to);
    let animUntil = 0;
    // Hovering the portrait makes her wave; the wave eases in and out.
    let hovered: string | null = null;
    let wave = 0;
    let lastClock = clockNow();
    const needFrames = () =>
      !pausedRef.current || clockNow() < animUntil || hovered === "portrait" || wave > 0.01;
    const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
    // The real map and the framed photo are small images; redraw once each one loads.
    const loadImg = (src: string) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => draw();
      img.src = src;
      return img;
    };
    const mapImg = loadImg("/images/hero/ph-map.png");

    const noiseCanvas = (size: number, fill: (d: Uint8ClampedArray, i: number) => void) => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const cx = c.getContext("2d");
      if (!cx) return null;
      const img = cx.createImageData(size, size);
      for (let i = 0; i < img.data.length; i += 4) fill(img.data, i);
      cx.putImageData(img, 0, 0);
      return c;
    };
    const makeNoise = (size: number, fill: (d: Uint8ClampedArray, i: number) => void) => {
      const c = noiseCanvas(size, fill);
      return c ? g.createPattern(c, "repeat") : null;
    };
    // Watercolor paper: soft blotches (small noise blown up and smoothed) with fine grain on top.
    const grain = (() => {
      const size = 256;
      const out = document.createElement("canvas");
      out.width = size;
      out.height = size;
      const oc = out.getContext("2d");
      const gray = (d: Uint8ClampedArray, i: number, spread: number) => {
        const v = 128 + (Math.random() - 0.5) * spread;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      };
      const blotch = noiseCanvas(32, (d, i) => gray(d, i, 70));
      const fine = noiseCanvas(size, (d, i) => gray(d, i, 95));
      if (!oc || !blotch || !fine) return null;
      oc.imageSmoothingEnabled = true;
      oc.drawImage(blotch, 0, 0, size, size);
      oc.globalAlpha = 0.5;
      oc.drawImage(fine, 0, 0);
      return g.createPattern(out, "repeat");
    })();
    // Sparse darker flecks, like pigment settling into the paper.
    const specks = makeNoise(240, (d, i) => {
      const on = Math.random() < 0.08;
      const v = on ? 150 + Math.random() * 60 : 255;
      d[i] = v;
      d[i + 1] = v - 4;
      d[i + 2] = v - 10;
      d[i + 3] = 255;
    });

    const readPalette = () => {
      const bg = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
      pal = { wall: bg || (isDark() ? "#1b1b1b" : "#fafafa"), tintDark: isDark() };
    };

    function draw() {
      // Nothing to draw while the canvas has no size (for example while the page is leaving).
      if (!W || !H) return;
      // Props scale with the canvas; on phones they're kept a bit larger so they still read.
      const u = W < 640 ? Math.min(W / 640, H / 400) : Math.min(W / 1000, H / 480);
      g.clearRect(0, 0, W, H);

      const pts: [number, number][] = [
        [WIN.left * W, WIN.top * H],
        [WIN.slantX * W, WIN.top * H],
        [WIN.right * W, WIN.slantY * H],
        [WIN.right * W, WIN.bottom * H],
        [WIN.left * W, WIN.bottom * H],
      ];

      // The window's surround: a thick, soft frame around the glass, nothing below it.
      const fw = 22 * u;
      const outer: [number, number][] = [
        [pts[0][0] - fw, pts[0][1] - fw],
        [pts[1][0] + fw * 0.4, pts[1][1] - fw],
        [pts[2][0] + fw, pts[2][1] - fw * 0.4],
        [pts[3][0] + fw, pts[3][1] + fw],
        [pts[4][0] - fw, pts[4][1] + fw],
      ];
      const tableTop = WIN.bottom * H + fw;
      g.save();
      g.shadowColor = pal.tintDark ? "rgba(0,0,0,0.45)" : "rgba(80,60,30,0.18)";
      g.shadowBlur = 30 * u;
      g.shadowOffsetY = 10 * u;
      g.fillStyle = pal.tintDark ? "#302e2b" : "#ece6db";
      roundedPoly(g, outer, 44 * u);
      g.fill();
      g.restore();

      // The table the window sits on: full width, fading out at the sides.
      g.fillStyle = pal.tintDark ? "#2a2826" : "#f1ece3";
      g.fillRect(0, tableTop, W, H - tableTop);
      const cast = g.createLinearGradient(0, tableTop, 0, tableTop + 70 * u);
      cast.addColorStop(0, pal.tintDark ? "rgba(0,0,0,0.35)" : "rgba(90,70,40,0.16)");
      cast.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = cast;
      g.fillRect(0, tableTop, W, 70 * u);
      // Let the table's left and right ends fade into the page.
      g.save();
      g.globalCompositeOperation = "destination-out";
      for (const [x0, x1] of [
        [0, W * 0.07],
        [W, W * 0.93],
      ]) {
        const side = g.createLinearGradient(x0, 0, x1, 0);
        side.addColorStop(0, "rgba(0,0,0,1)");
        side.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = side;
        g.fillRect(Math.min(x0, x1), tableTop + 1, Math.abs(x1 - x0), H - tableTop);
      }
      g.restore();

      g.fillStyle = pal.tintDark ? "#302e2b" : "#ece6db";
      roundedPoly(g, outer, 44 * u);
      g.fill();

      // The view.
      g.save();
      roundedPoly(g, pts, 26 * u);
      g.clip();
      const idx = drawWorld(g, W, H, cam, t, u, font);
      // Side mirror on the outside, near the front edge.
      const mx = WIN.right * W - 62 * u;
      const my = WIN.bottom * H - 52 * u;
      g.fillStyle = "#3d4248";
      g.fillRect(mx + 30 * u, my + 6 * u, 40 * u, 8 * u);
      g.beginPath();
      g.ellipse(mx, my, 40 * u, 26 * u, -0.08, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = mixColor(scenes[idx].sky[0], "#ffffff", 0.35);
      g.beginPath();
      g.ellipse(mx - 2 * u, my, 33 * u, 20 * u, -0.08, 0, Math.PI * 2);
      g.fill();
      if (pal.tintDark) {
        g.fillStyle = "rgba(10,16,36,0.3)";
        g.fillRect(0, 0, W, H);
      }
      // Faint glare across the glass.
      g.fillStyle = "rgba(255,255,255,0.07)";
      g.beginPath();
      g.moveTo(W * 0.18, H * WIN.top);
      g.lineTo(W * 0.3, H * WIN.top);
      g.lineTo(W * 0.16, H * WIN.bottom);
      g.lineTo(W * 0.04, H * WIN.bottom);
      g.fill();
      g.beginPath();
      g.moveTo(W * 0.34, H * WIN.top);
      g.lineTo(W * 0.37, H * WIN.top);
      g.lineTo(W * 0.23, H * WIN.bottom);
      g.lineTo(W * 0.2, H * WIN.bottom);
      g.fill();
      // A warm wash over the view and a soft shadow where the glass meets the frame.
      g.fillStyle = pal.tintDark ? "rgba(40,30,20,0.12)" : "rgba(255,244,225,0.14)";
      g.fillRect(0, 0, W, H);
      g.save();
      g.shadowColor = "rgba(0,0,0,0.3)";
      g.shadowBlur = 26 * u;
      g.strokeStyle = "rgba(0,0,0,0.1)";
      g.lineWidth = 16 * u;
      roundedPoly(g, pts, 26 * u);
      g.stroke();
      g.restore();
      g.restore();

      // Painted frame: soft, no hard outline.
      roundedPoly(g, pts, 26 * u);
      g.strokeStyle = pal.tintDark ? "#363431" : "#e7e0d4";
      g.lineWidth = 12 * u;
      g.stroke();
      roundedPoly(g, pts, 26 * u);
      g.strokeStyle = pal.tintDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.8)";
      g.lineWidth = 2 * u;
      g.stroke();

      drawCurtains(g, W, H, u, t, pal.tintDark, introOn ? 1 - smooth((intro - 0.35) / 1.2) : 0);


      // Things stand on the table a little in front of the window.
      const sillTop = tableTop + 30 * u;
      const bump = pausedRef.current ? 0 : (Math.sin(t * 9) * 0.5 + Math.sin(t * 3.3) * 0.6) * u * speedMul;

      const phone = W < 640;
      const ps = phone ? 0.95 : 0.82; // prop scale: smaller so the table isn't crowded
      // Places a prop at x on the table, scaled. Each prop draws itself around (0, 0).
      const at = (x: number, scale: number, draw: () => void, dy = 0) => {
        g.save();
        g.translate(x, sillTop + dy * u);
        g.scale(scale, scale);
        // Soft contact shadow under every prop.
        const sh = g.createRadialGradient(0, 0, 0, 0, 0, 70 * u);
        sh.addColorStop(0, pal.tintDark ? "rgba(0,0,0,0.4)" : "rgba(60,45,25,0.22)");
        sh.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = sh;
        g.save();
        g.scale(1, 0.14);
        g.beginPath();
        g.arc(0, 0, 70 * u, 0, Math.PI * 2);
        g.fill();
        g.restore();
        draw();
        g.restore();
      };
      const clock = clockNow();
      const step = Math.min(0.05, clock - lastClock);
      lastClock = clock;
      wave = Math.max(0, Math.min(1, wave + (hovered === "portrait" ? step : -step) * 5));
      // 0 to 1 while a reaction plays, otherwise -1.
      const prog = (start: number, dur: number) => {
        const p = (clock - start) / dur;
        return p >= 0 && p <= 1 ? p : -1;
      };
      const catP = prog(pokes.cat, 2);
      const sipP = prog(pokes.coffee, SIP);
      // How full the mug is now, and how far along a refill is (-1 when not pouring).
      let level = cupLevel(clock);
      let pourP = -1;
      if (sipP >= 0) level = cup.from + (cup.to - cup.from) * smooth(sipP / 0.7);
      else if (cup.refillAt > 0 && clock >= cup.refillAt && clock < cup.refillAt + POUR) {
        pourP = (clock - cup.refillAt) / POUR;
        level = smooth(pourP);
      }
      const flipP = prog(pokes.map, 0.55);
      // Positions a clickable box over a prop: centered on x, sitting on the prop's base.
      const place = (
        el: HTMLElement | null,
        x: number,
        scale: number,
        dy: number,
        w: number,
        h: number,
        ox = 0,
      ) => {
        if (!el) return;
        const k = u * scale;
        el.style.display = "";
        el.style.left = `${x + (ox - w / 2) * k}px`;
        el.style.top = `${sillTop + dy * u - h * k}px`;
        el.style.width = `${w * k}px`;
        el.style.height = `${h * k}px`;
      };
      const hide = (el: HTMLElement | null) => el && (el.style.display = "none");

      const mapX = W * (phone ? 0.11 : 0.085);
      at(mapX, ps, () => {
        // A quick flip of the paper: it folds to its edge and back.
        if (flipP >= 0) {
          g.translate(0, -Math.sin(flipP * Math.PI) * 10 * u);
          g.scale(Math.max(0.04, Math.abs(Math.cos(flipP * Math.PI))), 1);
        }
        drawMap(g, 0, 0, u, mapImg, scenes[idx], font);
      });
      place(mapBtn.current, mapX, ps, 0, 150, 205);

      g.save();
      g.translate(0, bump);
      const cameraScreen = (sx: number, sy: number, sw: number, sh: number) => {
        g.save();
        g.beginPath();
        g.rect(sx, sy, sw, sh);
        g.clip();
        const ww = (WIN.right - WIN.left) * W;
        const k = sw / (ww * 0.62);
        g.translate(sx - (WIN.left * W + ww * 0.2) * k, sy - (H * WIN.horizon - (sh / k) * 0.55) * k);
        g.scale(k, k);
        drawWorld(g, W, H, cam, t, u, font);
        g.restore();
      };
      const still = pausedRef.current || speedMul < 0.05;
      if (phone) {
        // Phones: one simple row along the back of the table.
        at(W * 0.29, ps * 1.2, () => drawCat(g, 0, 0, u, t, catP));
        place(catBtn.current, W * 0.29, ps * 1.2, 0, 125, 62);
        hide(laptopLink.current);
        hide(coffeeBtn.current);
        at(W * 0.47, ps, () => drawTurtle(g, 0, 0, u, t, still));
        at(W * 0.67, ps, () => drawCamera(g, 0, 0, u, cameraScreen));
        at(W * 0.88, ps, () => drawPortrait(g, 0, 0, u, font, wave, clock));
      }
      // Keep the link over the portrait (its frame plus the name tag).
      const pk = phone ? ps : ps * 1.45;
      const pX = W * (phone ? 0.88 : 0.89);
      const pY = sillTop + (phone ? 0 : 44) * u;
      const link = portraitLink.current;
      if (link) {
        link.style.left = `${pX - 60 * u * pk}px`;
        link.style.top = `${pY - 150 * u * pk}px`;
        link.style.width = `${120 * u * pk}px`;
        link.style.height = `${150 * u * pk}px`;
      }
      if (!phone) {
        // A still life in the bottom right, drawn back to front so nearer things overlap farther ones.
        // The left side of the table stays clear for the greeting.
        at(W * 0.4, ps * 1.75, () => drawCat(g, 0, 0, u, t, catP), 8);
        place(catBtn.current, W * 0.4, ps * 1.75, 8, 125, 62);
        place(laptopLink.current, W * 0.655, ps * 1.25, 34, 150, 100);
        place(coffeeBtn.current, W * 0.835, ps * 2.15, 132, 62, 52, 6);
        at(W * 0.89, ps * 1.45, () => drawPortrait(g, 0, 0, u, font, wave, clock), 44);
        at(W * 0.655, ps * 1.25, () => drawLaptop(g, 0, 0, u, t), 34);
        at(W * 0.55, ps * 1.65, () => drawTurtle(g, 0, 0, u, t, still), 104);
        at(W * 0.725, ps * 1.45, () => drawCamera(g, 0, 0, u, cameraScreen), 102);
        at(W * 0.835, ps * 2.15, () => drawCoffee(g, 0, 0, u, t, still, sipP, level, pourP), 132);
      }
      g.restore();

      // Paper grain over everything, so nothing is a perfectly flat color.
      // Only on the car itself, so the page around it stays clean.
      if (grain) {
        g.save();
        // The table's faded ends are left out, or the grain would show up as a grey block there.
        roundedPoly(g, outer, 44 * u);
        g.rect(W * 0.07, tableTop, W * 0.86, H - tableTop);
        g.clip();
        g.globalCompositeOperation = "overlay";
        g.globalAlpha = pal.tintDark ? 0.4 : 0.55;
        g.fillStyle = grain;
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = "multiply";
        g.globalAlpha = pal.tintDark ? 0.28 : 0.24;
        g.fillStyle = specks ?? grain;
        g.fillRect(0, 0, W, H);
        g.restore();
      }

      // Let the bottom of the table fade into the page.
      const fade = g.createLinearGradient(0, H * 0.86, 0, H);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, "rgba(0,0,0,1)");
      g.save();
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = fade;
      g.fillRect(0, H * 0.86, W, H * 0.14);
      g.restore();
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!pausedRef.current) {
        if (introOn) {
          intro += dt;
          speedMul = smooth((intro - 0.8) / 1.6);
          if (intro > 2.6) {
            introOn = false;
            speedMul = 1;
          }
        }
        cam += W * 0.09 * dt * speedMul;
        t += dt;
      }
      draw();
      const busy = needFrames();
      raf = visible && busy && !document.hidden ? requestAnimationFrame(frame) : 0;
    }
    const start = () => {
      if (raf || !visible || document.hidden || !needFrames()) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const rect = cv.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    readPalette();
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(cv);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    const recolor = () => {
      readPalette();
      draw();
    };
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", recolor);
    // Lets the pause button restart the loop.
    const onToggle = () => (pausedRef.current ? (stop(), draw()) : start());
    cv.addEventListener("carwindow:toggle", onToggle);
    // A click on a prop starts its reaction, and keeps frames coming until it ends.
    const onPoke = (e: Event) => {
      const what = (e as CustomEvent<keyof typeof pokes>).detail;
      const at = clockNow();
      if (what === "coffee") {
        // One sip at a time, and none while it's being refilled.
        const pouring = cup.refillAt > 0 && at < cup.refillAt + POUR;
        if (at < pokes.coffee + SIP || pouring) return;
        if (cupLevel(at) === 0) {
          // Empty: this click pours a fresh cup instead of sipping.
          cup.refillAt = at;
          playPour(0, POUR);
          setMugEmpty(false);
          animUntil = Math.max(animUntil, at + POUR + 0.1);
          start();
          return;
        }
        cup.from = cupLevel(at);
        cup.to = Math.max(0, Math.round((cup.from - 0.25) * 100) / 100);
        cup.refillAt = -9;
        playSip();
        // Change the label once the last sip is done.
        if (cup.to === 0) window.setTimeout(() => setMugEmpty(true), SIP * 1000);
      }
      pokes[what] = at;
      animUntil = Math.max(animUntil, clockNow() + 2.1);
      start();
    };
    cv.addEventListener("carwindow:poke", onPoke);
    const onHover = (e: Event) => {
      hovered = (e as CustomEvent<string | null>).detail;
      lastClock = clockNow();
      start();
    };
    cv.addEventListener("carwindow:hover", onHover);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", recolor);
      document.removeEventListener("visibilitychange", onVis);
      cv.removeEventListener("carwindow:toggle", onToggle);
      cv.removeEventListener("carwindow:poke", onPoke);
      cv.removeEventListener("carwindow:hover", onHover);
    };
  }, []);

  useEffect(() => {
    ref.current?.dispatchEvent(new Event("carwindow:toggle"));
  }, [paused]);

  const poke = (what: "cat" | "coffee" | "map") => {
    unlockAudio();
    ref.current?.dispatchEvent(new CustomEvent("carwindow:poke", { detail: what }));
    if (what === "cat") playMeow();
    if (what === "map") {
      playPaperFlip();
      // Let the paper finish flipping before the world map opens.
      window.setTimeout(() => setWorldOpen(true), 380);
    }
  };
  const hover = (what: string | null) => ref.current?.dispatchEvent(new CustomEvent("carwindow:hover", { detail: what }));
  const hit =
    "group focus-ring absolute rounded-xl transition-[background-color] duration-300 ease-out-soft hover:bg-white/10";
  // A small label above each clickable thing, shown on hover or keyboard focus.
  const hint = (text: string) => (
    <span
      aria-hidden
      className="caption-1 pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full bg-foreground px-2.5 py-1 text-background opacity-0 shadow-sm transition-[opacity,transform] duration-200 ease-out-soft group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
    >
      {text}
    </span>
  );

  return (
    <figure className="relative w-full">
      {/* Starts at the very top of the page, under the floating nav, and leaves room for the caption. Colors are muted a little for a painted look. */}
      <div className="relative">
      <canvas
        ref={ref}
        aria-hidden
        className="block aspect-[4/3] w-full [filter:saturate(0.82)_contrast(0.95)] sm:aspect-auto sm:h-[calc(100svh-64px)] sm:max-h-[960px] sm:min-h-[480px]"
      />
      <Link
        ref={portraitLink}
        href="/#about"
        aria-label="About Shaina"
        onPointerEnter={() => hover("portrait")}
        onPointerLeave={() => hover(null)}
        onFocus={() => hover("portrait")}
        onBlur={() => hover(null)}
        className={hit}
      >
        {hint("Hi! Read about me")}
      </Link>
      <Link ref={laptopLink} href="/projects" aria-label="See my projects" className={hit}>
        {hint("See my projects")}
      </Link>
      <button
        ref={mapBtn}
        type="button"
        data-no-sound
        onClick={() => poke("map")}
        aria-label="Open the map of places I've visited"
        className={hit}
      >
        {hint("Click to see where I've been")}
      </button>
      <button
        ref={catBtn}
        type="button"
        data-no-sound
        onClick={() => poke("cat")}
        aria-label="Wake the cat"
        className={hit}
      >
        {hint("Wake the cat")}
      </button>
      <button
        ref={coffeeBtn}
        type="button"
        data-no-sound
        onClick={() => poke("coffee")}
        aria-label={mugEmpty ? "Refill the coffee" : "Take a sip of coffee"}
        className={hit}
      >
        {hint(mugEmpty ? "Refill coffee" : "Take a sip")}
      </button>
      {/* The greeting sits on the door, under the sill, like a note in the scene. Below the window on phones. */}
      {overlay && (
        <div className="mt-6 px-2 sm:absolute sm:bottom-[3%] sm:left-[7%] sm:mt-0 sm:max-w-[52%] sm:px-0">{overlay}</div>
      )}
      </div>
      {/* Only the pause control stays: moving content needs a way to stop it. */}
      <figcaption className="mt-2 flex items-center justify-end sm:px-[5%]">
        <button
          type="button"
          onClick={() => setChoice(!paused)}
          aria-label={paused ? "Play the road trip" : "Pause the road trip"}
          className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground active:scale-[0.98]"
        >
          {paused ? <Play size={14} weight="fill" aria-hidden /> : <Pause size={14} weight="fill" aria-hidden />}
          {paused ? "Drive" : "Pause"}
        </button>
      </figcaption>
      <WorldMapDialog open={worldOpen} onClose={() => setWorldOpen(false)} />
    </figure>
  );
}

/**
 * A folded paper map of the Philippines tucked in the corner of the window. The map is the real
 * shape, with visited provinces shaded like the Project 82 map, and a pin with a tag on the
 * province the car is passing.
 */
function drawMap(g: Ctx, x: number, y: number, u: number, img: HTMLImageElement, scene: (typeof scenes)[number], font: string) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.12);
  const w = 128 * u;
  const h = 196 * u;
  g.fillStyle = "rgba(0,0,0,0.14)";
  g.fillRect(-w / 2 + 5 * u, -h + 6 * u, w, h);
  g.fillStyle = "#f3ecd9";
  g.fillRect(-w / 2, -h, w, h);
  const ix = -w / 2 + 6 * u;
  const iy = -h + 6 * u;
  const iw = w - 12 * u;
  const ih = h - 12 * u;
  g.fillStyle = "#d5e7ea";
  g.fillRect(ix, iy, iw, ih);
  // Fit the map image inside, keeping its shape.
  let mw = iw;
  let mh = iw / 0.583;
  if (mh > ih) {
    mh = ih;
    mw = ih * 0.583;
  }
  const mx = ix + (iw - mw) / 2;
  const my = iy + (ih - mh) / 2;
  if (img.complete && img.naturalWidth) g.drawImage(img, mx, my, mw, mh);
  // Folds: slightly darker creases with a light edge.
  for (const fx of [-w / 6, w / 6]) {
    g.fillStyle = "rgba(120,100,70,0.12)";
    g.fillRect(fx - 1 * u, -h, 2 * u, h);
    g.fillStyle = "rgba(255,255,255,0.35)";
    g.fillRect(fx + 1 * u, -h, 1 * u, h);
  }
  g.fillStyle = "rgba(120,100,70,0.1)";
  g.fillRect(-w / 2, -h / 2 - 1 * u, w, 2 * u);
  // Pin and tag on the province outside the window.
  const px = mx + mw * scene.mapPos[0];
  const py = my + mh * scene.mapPos[1];
  g.fillStyle = "rgba(214,69,69,0.25)";
  g.beginPath();
  g.arc(px, py, 6 * u, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#d64545";
  g.beginPath();
  g.arc(px, py, 3.2 * u, 0, Math.PI * 2);
  g.fill();
  g.font = `600 ${9 * u}px ${font}`;
  const label = scene.province;
  const tw = g.measureText(label).width + 10 * u;
  const tx = Math.min(Math.max(px - tw / 2, -w / 2 + 4 * u), w / 2 - 4 * u - tw);
  const ty = py - 22 * u;
  g.fillStyle = "rgba(0,0,0,0.12)";
  g.beginPath();
  g.roundRect(tx + 1 * u, ty + 1.5 * u, tw, 14 * u, 7 * u);
  g.fill();
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(tx, ty, tw, 14 * u, 7 * u);
  g.fill();
  g.fillStyle = "#3b3b3b";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, tx + tw / 2, ty + 7.5 * u);
  g.restore();
}

/** A drawn portrait of Shaina (cap, round glasses, long dark hair) in a wooden frame, with a clipped name tag. */
function drawPortrait(g: Ctx, cx: number, base: number, u: number, font: string, wave = 0, time = 0) {
  const w = 104 * u;
  const h = 128 * u;
  g.save();
  g.translate(cx, base);
  g.rotate(0.035);
  g.fillStyle = "rgba(0,0,0,0.16)";
  g.beginPath();
  g.ellipse(4 * u, 0, w * 0.6, 6 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#b98d5c";
  g.beginPath();
  g.roundRect(-w / 2, -h, w, h, 4 * u);
  g.fill();
  g.fillStyle = "#cfa576";
  g.beginPath();
  g.roundRect(-w / 2 + 3 * u, -h + 3 * u, w - 6 * u, h - 6 * u, 3 * u);
  g.fill();
  g.strokeStyle = "rgba(120,80,40,0.25)";
  g.lineWidth = 1 * u;
  for (let i = 0; i < 9; i++) {
    const yy = -h + 6 * u + (i * (h - 12 * u)) / 9;
    g.beginPath();
    g.moveTo(-w / 2 + 4 * u, yy);
    g.lineTo(-w / 2 + 10 * u, yy + 4 * u);
    g.stroke();
  }
  const pw = w - 22 * u;
  const ph = h - 22 * u;
  const px = -pw / 2;
  const py = -h + 11 * u;
  g.fillStyle = "#f6f1e7";
  g.fillRect(px - 2 * u, py - 2 * u, pw + 4 * u, ph + 4 * u);
  drawSelf(g, px, py, pw, ph, u, wave, time);
  // Name tag clipped to the middle of the frame's top edge with a small binder clip.
  g.rotate(-0.03);
  g.font = `600 ${9.5 * u}px ${font}`;
  const label = "Software Engineer";
  const tw = g.measureText(label).width + 14 * u;
  const th = 18 * u;
  const tx = -tw / 2;
  const ty = -h - 8 * u;
  g.fillStyle = "rgba(0,0,0,0.14)";
  g.fillRect(tx + 2 * u, ty + 2.5 * u, tw, th);
  g.fillStyle = "#f3ecd9";
  g.fillRect(tx, ty, tw, th);
  g.strokeStyle = "#b98d5c";
  g.lineWidth = 1 * u;
  g.strokeRect(tx + 2 * u, ty + 2 * u, tw - 4 * u, th - 4 * u);
  g.fillStyle = "#4a3b2a";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, 0, ty + 9.5 * u);
  // Binder clip: a dark body gripping the tag and frame, with a wire loop on top.
  const cw = 16 * u;
  const cy = ty - 5 * u;
  g.fillStyle = "rgba(0,0,0,0.18)";
  g.fillRect(-cw / 2 + 1.5 * u, cy + 1.5 * u, cw, 11 * u);
  g.fillStyle = "#2f2f2f";
  g.beginPath();
  g.moveTo(-cw / 2, cy + 11 * u);
  g.lineTo(-cw / 2 + 2 * u, cy);
  g.lineTo(cw / 2 - 2 * u, cy);
  g.lineTo(cw / 2, cy + 11 * u);
  g.closePath();
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.18)";
  g.fillRect(-cw / 2 + 3 * u, cy + 1.5 * u, cw - 6 * u, 1.5 * u);
  g.strokeStyle = "#9a9a9a";
  g.lineWidth = 1.3 * u;
  g.beginPath();
  g.moveTo(-cw / 2 + 3 * u, cy + 1 * u);
  g.lineTo(-cw / 2 + 4 * u, cy - 7 * u);
  g.lineTo(cw / 2 - 4 * u, cy - 7 * u);
  g.lineTo(cw / 2 - 3 * u, cy + 1 * u);
  g.stroke();
  g.restore();
}

/** An orange tabby curled up asleep, breathing slowly, with a little "z" drifting up. */
function drawCat(g: Ctx, cx: number, base: number, u: number, t: number, wakeP = -1) {
  // When clicked the cat lifts its head, opens its eyes and meows, then drifts back to sleep.
  const awake = wakeP < 0 ? 0 : Math.min(1, wakeP / 0.12, (1 - wakeP) / 0.2);
  const fur = "#e8944a";
  const stripe = "#c4702e";
  const light = "#f4c48f";
  const ink = "#7a4a22";
  const breath = 1 + Math.sin(t * 1.4) * 0.025;

  g.save();
  g.translate(cx, base);

  // Curled body, lying down, rising and falling a little.
  g.save();
  g.scale(1, breath);
  g.fillStyle = fur;
  g.beginPath();
  g.ellipse(4 * u, -20 * u, 44 * u, 21 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = light;
  g.beginPath();
  g.ellipse(-6 * u, -4 * u, 34 * u, 9 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = stripe;
  g.lineWidth = 4 * u;
  g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const x = -6 * u + i * 12 * u;
    g.beginPath();
    g.moveTo(x, -40 * u);
    g.quadraticCurveTo(x + 5 * u, -28 * u, x + 2 * u, -18 * u);
    g.stroke();
  }
  g.restore();
  // Front paws tucked under the chin.
  g.fillStyle = light;
  g.beginPath();
  g.ellipse(-30 * u, -5 * u, 11 * u, 5 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // A round pompom tail at the back.
  g.fillStyle = fur;
  g.beginPath();
  g.arc(46 * u, -14 * u * breath, 10 * u, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = light;
  g.beginPath();
  g.arc(43 * u, -17 * u * breath, 4 * u, 0, Math.PI * 2);
  g.fill();

  // Head resting on the paws, eyes closed.
  g.save();
  g.translate(-34 * u, -20 * u * breath - awake * 7 * u);
  g.rotate(-0.15 + awake * 0.12);
  g.fillStyle = fur;
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(side * 15 * u, -8 * u);
    g.lineTo(side * 14 * u, -27 * u);
    g.lineTo(side * 3 * u, -15 * u);
    g.fill();
  }
  g.beginPath();
  g.ellipse(0, 0, 19 * u, 16 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = light;
  g.beginPath();
  g.ellipse(0, 7 * u, 10 * u, 6 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = stripe;
  g.lineWidth = 3 * u;
  g.lineCap = "round";
  for (const dx of [-6, 0, 6]) {
    g.beginPath();
    g.moveTo(dx * u, -15 * u);
    g.lineTo(dx * 0.8 * u, -8 * u);
    g.stroke();
  }
  if (awake > 0.5) {
    for (const side of [-1, 1]) {
      g.fillStyle = "#b9c94a";
      g.beginPath();
      g.ellipse(side * 7 * u, -1 * u, 4.2 * u, 4.6 * u * awake, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#2a2a2a";
      g.beginPath();
      g.ellipse(side * 7 * u, -1 * u, 1.4 * u, 3.6 * u * awake, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(side * 7 * u + 1.2 * u, -2.6 * u, 0.9 * u, 0, Math.PI * 2);
      g.fill();
    }
    // Mouth open mid-meow.
    g.fillStyle = "#8a3d33";
    g.beginPath();
    g.ellipse(0, 10 * u, 2.6 * u, 2.4 * u * awake, 0, 0, Math.PI * 2);
    g.fill();
  } else {
    g.strokeStyle = ink;
    g.lineWidth = 1.6 * u;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.arc(side * 7 * u, 0, 3.5 * u, 0.2, Math.PI - 0.2);
      g.stroke();
    }
  }
  g.fillStyle = "#d97a6c";
  g.beginPath();
  g.moveTo(-2 * u, 5 * u);
  g.lineTo(2 * u, 5 * u);
  g.lineTo(0, 7.5 * u);
  g.fill();
  g.restore();

  if (awake > 0) {
    // A speech bubble instead of the "z".
    g.globalAlpha = awake;
    g.font = `700 ${12 * u}px system-ui, sans-serif`;
    const bw = g.measureText("meow!").width + 14 * u;
    const bx = -60 * u - bw / 2;
    const by = -78 * u - awake * 4 * u;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.roundRect(bx, by, bw, 20 * u, 10 * u);
    g.moveTo(bx + bw * 0.7, by + 19 * u);
    g.lineTo(bx + bw * 0.85, by + 27 * u);
    g.lineTo(bx + bw * 0.88, by + 19 * u);
    g.fill();
    g.fillStyle = "#7a4a22";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("meow!", bx + bw / 2, by + 10.5 * u);
    g.restore();
    return;
  }
  // A small "z" floating up and fading, on a loop.
  const f = (t * 0.35) % 1;
  g.fillStyle = `rgba(122,74,34,${0.55 * (1 - f)})`;
  g.font = `600 ${(10 + f * 6) * u}px system-ui, sans-serif`;
  g.textAlign = "center";
  g.fillText("z", -44 * u + f * 10 * u, -46 * u - f * 30 * u);
  g.restore();
}

/** A turtle bobblehead: the head sits on a spring and nods with every bump in the road. */
function drawTurtle(g: Ctx, cx: number, base: number, u: number, t: number, still: boolean) {
  g.fillStyle = "#3d3d3d";
  g.beginPath();
  g.roundRect(cx - 28 * u, base - 9 * u, 56 * u, 9 * u, 3 * u);
  g.fill();
  const skin = "#8fae5a";
  g.fillStyle = skin;
  for (const lx of [-20, -8, 8, 20]) {
    g.beginPath();
    g.ellipse(cx + lx * u, base - 11 * u, 6 * u, 4 * u, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#4f7a3a";
  g.beginPath();
  g.ellipse(cx, base - 14 * u, 30 * u, 24 * u, 0, Math.PI, 0);
  g.fill();
  g.strokeStyle = "#3b5c2b";
  g.lineWidth = 2 * u;
  g.stroke();
  g.beginPath();
  g.moveTo(cx - 10 * u, base - 14 * u);
  g.lineTo(cx - 6 * u, base - 30 * u);
  g.lineTo(cx + 6 * u, base - 30 * u);
  g.lineTo(cx + 10 * u, base - 14 * u);
  g.moveTo(cx - 6 * u, base - 30 * u);
  g.lineTo(cx - 20 * u, base - 30 * u);
  g.moveTo(cx + 6 * u, base - 30 * u);
  g.lineTo(cx + 20 * u, base - 30 * u);
  g.stroke();
  g.fillStyle = "#3b5c2b";
  g.fillRect(cx - 30 * u, base - 16 * u, 60 * u, 3 * u);

  const nod = still ? 0 : Math.sin(t * 6.2) * 4 * u;
  const tilt = still ? 0 : Math.sin(t * 5.1) * 3 * u;
  const hx = cx + 38 * u + tilt;
  const hy = base - 46 * u + nod;
  g.strokeStyle = "#9a9a9a";
  g.lineWidth = 1.5 * u;
  g.beginPath();
  const sx = cx + 24 * u;
  const sy = base - 24 * u;
  for (let i = 0; i <= 6; i++) {
    const f = i / 6;
    const px = sx + (hx - sx) * f + (i % 2 ? 4 : -4) * u;
    const py = sy + (hy + 10 * u - sy) * f;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.stroke();
  g.fillStyle = skin;
  g.beginPath();
  g.ellipse(hx, hy, 15 * u, 13 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#1e1e1e";
  g.beginPath();
  g.arc(hx + 6 * u, hy - 3 * u, 2.2 * u, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#3b5c2b";
  g.lineWidth = 1.5 * u;
  g.beginPath();
  g.arc(hx + 5 * u, hy + 3 * u, 5 * u, 0.2, 1.3);
  g.stroke();
}

/** A silver compact camera seen from the back; its screen shows the same view. */
function drawCamera(
  g: Ctx,
  cx: number,
  base: number,
  u: number,
  screen: (x: number, y: number, w: number, h: number) => void,
) {
  const w = 150 * u;
  const h = 92 * u;
  const x = cx - w / 2;
  const y = base - h;
  g.fillStyle = "rgba(0,0,0,0.15)";
  g.beginPath();
  g.ellipse(cx, base, w * 0.52, 6 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#b9bcc1";
  g.beginPath();
  g.roundRect(x + w * 0.62, y - 7 * u, 26 * u, 9 * u, 3 * u);
  g.fill();
  g.fillStyle = "#d9dbde";
  g.beginPath();
  g.roundRect(x, y, w, h, 12 * u);
  g.fill();
  g.strokeStyle = "#aeb2b7";
  g.lineWidth = 2 * u;
  g.stroke();
  g.fillStyle = "#1c1c1c";
  g.beginPath();
  g.roundRect(x + 8 * u, y + 9 * u, w * 0.64, h - 18 * u, 5 * u);
  g.fill();
  screen(x + 11 * u, y + 12 * u, w * 0.64 - 6 * u, h - 24 * u);
  const dx = x + w * 0.84;
  const dy = y + h * 0.58;
  g.strokeStyle = "#8f9398";
  g.lineWidth = 3 * u;
  g.beginPath();
  g.arc(dx, dy, 12 * u, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = "#8f9398";
  g.beginPath();
  g.arc(dx, dy, 4 * u, 0, Math.PI * 2);
  g.fill();
  for (const by of [0.2, 0.32]) {
    g.beginPath();
    g.arc(dx, y + h * by, 3.5 * u, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#e05a4f";
  g.beginPath();
  g.arc(x + w - 12 * u, y + 10 * u, 2.5 * u, 0, Math.PI * 2);
  g.fill();
}

/** An open laptop facing us, with code on the screen and a blinking cursor. */
function drawLaptop(g: Ctx, cx: number, base: number, u: number, t: number) {
  const sw = 132 * u;
  const sh = 84 * u;
  const x = cx - sw / 2;
  const y = base - 10 * u - sh;
  g.fillStyle = "rgba(0,0,0,0.15)";
  g.beginPath();
  g.ellipse(cx, base, sw * 0.6, 6 * u, 0, 0, Math.PI * 2);
  g.fill();
  // Keyboard deck, seen at an angle.
  g.fillStyle = "#c9ccd1";
  g.beginPath();
  g.moveTo(x - 10 * u, base);
  g.lineTo(x + sw + 10 * u, base);
  g.lineTo(x + sw, base - 10 * u);
  g.lineTo(x, base - 10 * u);
  g.closePath();
  g.fill();
  // Lid and screen.
  g.fillStyle = "#2b2d31";
  g.beginPath();
  g.roundRect(x, y, sw, sh, 6 * u);
  g.fill();
  g.fillStyle = "#16181c";
  g.fillRect(x + 5 * u, y + 5 * u, sw - 10 * u, sh - 12 * u);
  const colors = ["#7fc8a0", "#e5c07b", "#61afef", "#c678dd", "#abb2bf"];
  const widths = [0.5, 0.72, 0.38, 0.64, 0.3, 0.56, 0.44];
  const lineH = 8.5 * u;
  widths.forEach((wf, i) => {
    const indent = (i % 3) * 8 * u;
    g.fillStyle = colors[i % colors.length];
    g.beginPath();
    g.roundRect(x + 11 * u + indent, y + 11 * u + i * lineH, (sw - 30 * u) * wf, 3.5 * u, 2 * u);
    g.fill();
  });
  if (Math.floor(t * 2) % 2 === 0) {
    g.fillStyle = "#e6e6e6";
    g.fillRect(x + 11 * u + (sw - 30 * u) * 0.44 + 4 * u, y + 9 * u + 6 * lineH, 2 * u, 7 * u);
  }
}

/** A mug of coffee with steam curling up. */
function drawCoffee(
  g: Ctx,
  cx: number,
  base: number,
  u: number,
  t: number,
  still: boolean,
  sipP = -1,
  level = 1,
  pourP = -1,
) {
  // A sip: the mug lifts off the table, tips toward you and sets back down.
  const lift = sipP < 0 ? 0 : Math.sin(sipP * Math.PI);
  const w = 40 * u;
  const h = 46 * u;
  const x = cx - w / 2;
  const y = base - h;
  g.fillStyle = "rgba(0,0,0,0.15)";
  g.beginPath();
  g.ellipse(cx, base, w * 0.75, 5 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  if (lift > 0) {
    g.translate(cx, base - lift * 16 * u);
    g.rotate(-lift * 0.16);
    g.translate(-cx, -base);
  }
  g.strokeStyle = "#ece4d4";
  g.lineWidth = 6 * u;
  g.beginPath();
  g.arc(x + w + 2 * u, y + h * 0.45, 11 * u, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  g.fillStyle = "#f2ebdd";
  g.beginPath();
  g.roundRect(x, y, w, h, [3 * u, 3 * u, 10 * u, 10 * u]);
  g.fill();
  g.fillStyle = "#14532d";
  g.fillRect(x, y + h * 0.55, w, 5 * u);
  // The opening: the inside wall, then the coffee sinking lower as the level drops.
  const rx = w / 2 - 3 * u;
  const ry = 4.6 * u;
  const oy = y + 3.5 * u;
  g.fillStyle = "#cdbfa6";
  g.beginPath();
  g.ellipse(cx, oy, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  if (level > 0.01) {
    g.save();
    g.beginPath();
    g.ellipse(cx, oy, rx, ry, 0, 0, Math.PI * 2);
    g.clip();
    g.globalAlpha = Math.min(1, level * 5);
    g.fillStyle = "#6b4226";
    g.beginPath();
    g.ellipse(cx, oy + (1 - level) * ry * 1.6, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    // A little shine on the surface.
    g.fillStyle = "rgba(255,235,210,0.18)";
    g.beginPath();
    g.ellipse(cx - rx * 0.3, oy + (1 - level) * ry * 1.6 - ry * 0.25, rx * 0.35, ry * 0.3, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.strokeStyle = "rgba(120,100,70,0.25)";
  g.lineWidth = 1 * u;
  g.beginPath();
  g.ellipse(cx, oy, rx, ry, 0, 0, Math.PI * 2);
  g.stroke();

  // Refill: a stream of coffee pouring in from above.
  if (pourP >= 0) {
    const fade = Math.min(1, pourP / 0.1, (1 - pourP) / 0.12);
    const top = y - 70 * u;
    const bottom = oy + (1 - level) * ry;
    const grad = g.createLinearGradient(0, top, 0, bottom);
    grad.addColorStop(0, "rgba(107,66,38,0)");
    grad.addColorStop(0.35, "rgba(107,66,38,0.95)");
    grad.addColorStop(1, "rgba(107,66,38,1)");
    g.save();
    g.globalAlpha = fade;
    g.fillStyle = grad;
    const sw = 3.2 * u + Math.sin(t * 40) * 0.4 * u;
    g.beginPath();
    g.roundRect(cx + 4 * u - sw / 2, top, sw, bottom - top, sw / 2);
    g.fill();
    g.restore();
  }

  // Steam only while there's coffee to steam.
  g.globalAlpha = 1;
  const steam = Math.min(1, level * 3);
  g.strokeStyle = "rgba(255,255,255,0.55)";
  g.lineWidth = 2.5 * u;
  g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const phase = still ? i : t * 1.2 + i * 2;
    const sx = cx - 8 * u + i * 8 * u;
    g.globalAlpha = (0.5 + 0.3 * Math.sin(phase)) * steam;
    g.beginPath();
    g.moveTo(sx, y - 4 * u);
    g.bezierCurveTo(sx + 6 * u * Math.sin(phase), y - 14 * u, sx - 6 * u * Math.sin(phase), y - 22 * u, sx + 2 * u, y - 32 * u);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.restore();
}


/** Sheer curtains hanging on both sides of the window, swaying a little with the drive. */
/** `close` runs from 0 (curtains pulled to the sides) to 1 (drawn almost shut). */
function drawCurtains(g: Ctx, W: number, H: number, u: number, t: number, dark: boolean, close = 0) {
  const top = H * WIN.top - 18 * u;
  const bottom = H * WIN.bottom + 4 * u;
  g.fillStyle = dark ? "#4a4743" : "#d9d1c3";
  g.beginPath();
  g.roundRect(W * 0.02, top - 4 * u, W * 0.96, 6 * u, 3 * u);
  g.fill();
  const panel = (x0: number, x1: number, phase: number) => {
    const sway = Math.sin(t * 0.9 + phase) * 6 * u;
    const folds = 7;
    for (let i = 0; i < folds; i++) {
      const a = x0 + ((x1 - x0) * i) / folds;
      const b = x0 + ((x1 - x0) * (i + 1)) / folds;
      const light = i % 2 === 0;
      g.fillStyle = dark
        ? `rgba(230,225,215,${light ? 0.1 : 0.06})`
        : `rgba(255,255,255,${light ? 0.62 : 0.42})`;
      g.beginPath();
      g.moveTo(a, top);
      g.lineTo(b, top);
      g.lineTo(b + sway * ((i + 1) / folds), bottom + (light ? 2 : -2) * u);
      g.quadraticCurveTo((a + b) / 2 + sway, bottom + 6 * u, a + sway * (i / folds), bottom);
      g.closePath();
      g.fill();
    }
  };
  const mid = W * 0.5;
  panel(W * (WIN.left - 0.02), W * (WIN.left + 0.1) + (mid - 6 * u - W * (WIN.left + 0.1)) * close, 0);
  panel(W * (WIN.right - 0.1) - (W * (WIN.right - 0.1) - mid - 6 * u) * close, W * (WIN.right + 0.02), 1.7);
}

/** A simple line drawing of Shaina: navy cap, round glasses, long dark hair, grey tee, in a grassy field. */
function drawSelf(g: Ctx, px: number, py: number, pw: number, ph: number, u: number, wave = 0, time = 0) {
  const ink = "#4a3a32";
  const c = px + pw / 2;
  g.save();
  g.beginPath();
  g.rect(px, py, pw, ph);
  g.clip();
  g.fillStyle = "#eee6d2";
  g.fillRect(px, py, pw, ph);
  g.strokeStyle = "rgba(120,150,90,0.45)";
  g.lineWidth = 1 * u;
  for (let i = 0; i < 18; i++) {
    const gx = px + ((i * 37) % 100) / 100 * pw;
    const gy = py + 8 * u + ((i * 53) % 100) / 100 * ph * 0.6;
    g.beginPath();
    g.moveTo(gx, gy);
    g.lineTo(gx + 2 * u, gy - 6 * u);
    g.stroke();
  }

  // Hair behind the face, falling past the shoulders.
  g.fillStyle = "#2b2523";
  g.beginPath();
  g.moveTo(c - 22 * u, py + 40 * u);
  g.bezierCurveTo(c - 34 * u, py + 70 * u, c - 32 * u, py + 98 * u, c - 26 * u, py + ph);
  g.lineTo(c + 26 * u, py + ph);
  g.bezierCurveTo(c + 32 * u, py + 98 * u, c + 34 * u, py + 70 * u, c + 22 * u, py + 40 * u);
  g.closePath();
  g.fill();

  // Grey tee and shoulders.
  g.fillStyle = "#808386";
  g.beginPath();
  g.ellipse(c, py + ph + 10 * u, 38 * u, 26 * u, 0, Math.PI, 0);
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = 1.2 * u;
  g.stroke();

  // Neck and face.
  const skin = "#f0cfae";
  g.fillStyle = skin;
  g.fillRect(c - 6 * u, py + 64 * u, 12 * u, 16 * u);
  g.beginPath();
  g.ellipse(c, py + 52 * u, 16 * u, 20 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  // Hair framing the face in front.
  g.fillStyle = "#2b2523";
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(c + side * 15 * u, py + 38 * u);
    g.quadraticCurveTo(c + side * 22 * u, py + 62 * u, c + side * 20 * u, py + 92 * u);
    g.lineTo(c + side * 13 * u, py + 92 * u);
    g.quadraticCurveTo(c + side * 15 * u, py + 62 * u, c + side * 11 * u, py + 42 * u);
    g.closePath();
    g.fill();
  }

  // Cap.
  g.fillStyle = "#1f2a44";
  g.beginPath();
  g.ellipse(c, py + 38 * u, 21 * u, 17 * u, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = "#26324f";
  g.beginPath();
  g.ellipse(c, py + 39 * u, 24 * u, 4.5 * u, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#1f2a44";
  g.beginPath();
  g.arc(c, py + 21.5 * u, 1.8 * u, 0, Math.PI * 2);
  g.fill();

  // Brows, round glasses, eyes, nose, mouth, a little blush.
  g.strokeStyle = ink;
  g.lineWidth = 1 * u;
  g.lineCap = "round";
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(c + side * 4 * u, py + 45 * u);
    g.lineTo(c + side * 12 * u, py + 44.5 * u);
    g.stroke();
    g.fillStyle = "rgba(210,190,170,0.35)";
    g.beginPath();
    g.arc(c + side * 8.5 * u, py + 51 * u, 6.5 * u, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 1.3 * u;
    g.stroke();
    g.fillStyle = "#2b2523";
    g.beginPath();
    g.arc(c + side * 8.5 * u, py + 51.5 * u, 1.4 * u, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(230,140,130,0.3)";
    g.beginPath();
    g.arc(c + side * 10 * u, py + 60 * u, 3 * u, 0, Math.PI * 2);
    g.fill();
  }
  g.lineWidth = 1 * u;
  g.beginPath();
  g.moveTo(c - 2 * u, py + 51 * u);
  g.lineTo(c + 2 * u, py + 51 * u);
  g.moveTo(c, py + 55 * u);
  g.lineTo(c - 1 * u, py + 59 * u);
  g.stroke();
  g.strokeStyle = "#c27a72";
  g.lineWidth = 1.6 * u;
  g.beginPath();
  g.moveTo(c - 3.5 * u, py + 64 * u);
  g.quadraticCurveTo(c, py + 66 * u, c + 3.5 * u, py + 64 * u);
  g.stroke();

  // A raised hand waving hello, rising up from the shoulder while hovered.
  if (wave > 0) {
    const ease = wave * wave * (3 - 2 * wave);
    const sx = c + 21 * u;
    const sy = py + ph + 2 * u;
    g.save();
    g.translate(sx, sy + (1 - ease) * 30 * u);
    g.rotate(0.12 + Math.sin(time * 11) * 0.26 * ease);
    // Sleeve, then forearm and hand.
    g.fillStyle = "#808386";
    g.strokeStyle = ink;
    g.lineWidth = 1.2 * u;
    g.beginPath();
    g.roundRect(-6 * u, -18 * u, 12 * u, 20 * u, 5 * u);
    g.fill();
    g.stroke();
    g.fillStyle = skin;
    g.beginPath();
    g.roundRect(-4.5 * u, -36 * u, 9 * u, 20 * u, 4 * u);
    g.fill();
    g.stroke();
    // An open palm with spread fingers, so it reads as a wave and not a fist.
    for (const [fx, ang, len] of [[-4.5, -0.32, 9], [-1.5, -0.1, 11], [1.5, 0.1, 11], [4.5, 0.32, 9]]) {
      g.save();
      g.translate(fx * u, -42 * u);
      g.rotate(ang);
      g.beginPath();
      g.roundRect(-1.8 * u, -len * u, 3.6 * u, len * u + 2 * u, 1.8 * u);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.save();
    g.translate(-6 * u, -37 * u);
    g.rotate(-0.9);
    g.beginPath();
    g.roundRect(-1.8 * u, -8 * u, 3.6 * u, 9 * u, 1.8 * u);
    g.fill();
    g.stroke();
    g.restore();
    g.beginPath();
    g.ellipse(0, -39 * u, 7 * u, 6.5 * u, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.restore();
}
