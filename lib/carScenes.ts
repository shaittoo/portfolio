// Drawing code for the car window in the hero. Everything is plain canvas 2D, drawn
// from simple shapes, so there are no image files to load.

export type Ctx = CanvasRenderingContext2D;

/** Where the window sits on the canvas, as fractions of the canvas size. */
// The top runs past the top of the canvas, so only the lower part of the window shows
// and the table below has room for the greeting.
export const WIN = { left: 0.05, top: -0.14, slantX: 0.74, right: 0.95, slantY: 0.14, bottom: 0.56, horizon: 0.33 };

export type Scene = {
  province: string;
  /** Where the province sits on the map image (public/images/hero/ph-map.png), 0 to 1 across and down. */
  mapPos: [number, number];
  sky: [string, string];
  ground: string;
  far: (d: Draw) => void;
  mid: (d: Draw) => void;
};

/** What each scene gets: its span on screen (x to x + w), the horizon, and helpers. */
export type Draw = { g: Ctx; x: number; w: number; W: number; H: number; hy: number; wb: number; t: number; u: number };

// Small seeded random, so trees and huts land in the same spots every loop.
function rand(seed: number) {
  const s = Math.sin(seed * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

export function hills(d: Draw, base: number, amp: number, color: string, seed: number, bumps = 2) {
  const { g, x, w, wb } = d;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, wb);
  g.lineTo(x, base);
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const taper = Math.sin(Math.PI * f);
    const y = base - amp * taper * (0.7 + 0.3 * Math.sin(seed + f * bumps * Math.PI * 2));
    g.lineTo(x + w * f, y);
  }
  g.lineTo(x + w, wb);
  g.closePath();
  g.fill();
}

function pine(g: Ctx, x: number, y: number, h: number, color: string) {
  g.fillStyle = color;
  for (let k = 0; k < 3; k++) {
    const top = y - h + (k * h) / 3.4;
    const half = (h / 3.2) * (0.55 + k * 0.28);
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x - half, top + h / 2.4);
    g.lineTo(x + half, top + h / 2.4);
    g.closePath();
    g.fill();
  }
  g.fillRect(x - h * 0.03, y - h * 0.12, h * 0.06, h * 0.12);
}

function palm(g: Ctx, x: number, y: number, h: number, trunk: string, leaf: string, sway: number) {
  g.strokeStyle = trunk;
  g.lineWidth = h * 0.05;
  g.lineCap = "round";
  const tx = x + h * 0.18 + sway;
  const ty = y - h;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + h * 0.02, y - h * 0.6, tx, ty);
  g.stroke();
  g.strokeStyle = leaf;
  g.lineWidth = h * 0.06;
  for (const a of [-2.6, -2.0, -1.3, -0.7, -0.15]) {
    const len = h * 0.42;
    const ex = tx + Math.cos(a) * len;
    const ey = ty + Math.sin(a) * len * 0.55 + len * 0.25;
    g.beginPath();
    g.moveTo(tx, ty);
    g.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.6 - len * 0.1, ex, ey);
    g.stroke();
  }
}

function roundTree(g: Ctx, x: number, y: number, s: number, leaf: string) {
  g.fillStyle = "#6b4f35";
  g.fillRect(x - s * 0.06, y - s * 0.5, s * 0.12, s * 0.5);
  g.fillStyle = leaf;
  g.beginPath();
  g.arc(x, y - s * 0.65, s * 0.32, 0, Math.PI * 2);
  g.arc(x - s * 0.22, y - s * 0.5, s * 0.22, 0, Math.PI * 2);
  g.arc(x + s * 0.22, y - s * 0.52, s * 0.24, 0, Math.PI * 2);
  g.fill();
}

function hut(g: Ctx, x: number, y: number, s: number) {
  g.fillStyle = "#8a6a48";
  g.fillRect(x - s / 2, y - s * 0.55, s, s * 0.55);
  g.fillStyle = "#5c4430";
  g.beginPath();
  g.moveTo(x - s * 0.7, y - s * 0.5);
  g.lineTo(x, y - s * 1.15);
  g.lineTo(x + s * 0.7, y - s * 0.5);
  g.closePath();
  g.fill();
}

export function cloud(g: Ctx, x: number, y: number, s: number, color = "rgba(255,255,255,0.9)") {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, s * 0.5, 0, Math.PI * 2);
  g.arc(x + s * 0.55, y + s * 0.1, s * 0.4, 0, Math.PI * 2);
  g.arc(x - s * 0.55, y + s * 0.12, s * 0.36, 0, Math.PI * 2);
  g.arc(x + s * 0.15, y - s * 0.25, s * 0.38, 0, Math.PI * 2);
  g.fill();
}

function sparkles(d: Draw, color: string, seed: number) {
  const { g, x, w, hy, wb, t, u } = d;
  g.strokeStyle = color;
  g.lineWidth = 1.5 * u;
  for (let i = 0; i < 14; i++) {
    const sx = x + w * rand(seed + i);
    const sy = hy + (wb - hy) * (0.1 + 0.8 * rand(seed + i * 3.3));
    const len = (8 + 10 * rand(seed + i * 7)) * u * (0.6 + 0.4 * Math.sin(t * 2 + i));
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx + len, sy);
    g.stroke();
  }
}

/** The places the drive passes, all from Project 82. Keep province names exactly as in data/project82.ts. */
export const scenes: Scene[] = [
  {
    province: "South Cotabato",
    mapPos: [0.817, 0.899],
    sky: ["#8fc7ea", "#e2f2f7"],
    ground: "#6f9b4f",
    far: (d) => {
      hills(d, d.hy + 2, d.H * 0.13, "#8db08a", 1.2, 2);
      hills(d, d.hy + 2, d.H * 0.07, "#6f9a6b", 4.1, 3);
    },
    mid: (d) => {
      const { g, x, w, hy, H, u, t } = d;
      g.fillStyle = "#5aa3c4";
      g.beginPath();
      g.ellipse(x + w * 0.5, hy + H * 0.075, w * 0.4, H * 0.055, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#4b8c3c";
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.ellipse(x + w * (0.2 + 0.6 * rand(i + 3)), hy + H * (0.05 + 0.05 * rand(i + 9)), 7 * u, 3 * u, 0, 0, Math.PI * 2);
        g.fill();
      }
      const bob = Math.sin(t * 1.5) * 1.5 * u;
      g.fillStyle = "#8b6a45";
      g.fillRect(x + w * 0.62, hy + H * 0.07 + bob, 46 * u, 7 * u);
      hut(g, x + w * 0.62 + 23 * u, hy + H * 0.07 + bob, 16 * u);
      for (const f of [0.08, 0.16, 0.9, 0.96]) roundTree(g, x + w * f, hy + H * 0.11, 46 * u, "#4f7f3a");
    },
  },
  {
    province: "Iloilo",
    mapPos: [0.595, 0.604],
    sky: ["#9bd0ee", "#eef6f3"],
    ground: "#a6c86f",
    far: (d) => hills(d, d.hy + 2, d.H * 0.07, "#93b58c", 2.3, 2),
    mid: (d) => {
      const { g, x, w, hy, wb, H, u, t } = d;
      g.strokeStyle = "#8db45a";
      g.lineWidth = 2 * u;
      for (let k = 1; k < 6; k++) {
        const y = hy + ((wb - hy) * k) / 6;
        g.beginPath();
        g.moveTo(x + w * 0.04, y);
        g.lineTo(x + w * 0.96, y);
        g.stroke();
      }
      // A stone church with two bell towers.
      const cx = x + w * 0.55;
      const by = hy + H * 0.03;
      const cw = 120 * u;
      g.fillStyle = "#d4bc94";
      g.fillRect(cx - cw / 2, by - 62 * u, cw, 62 * u);
      g.fillStyle = "#c3a77c";
      for (const side of [-1, 1]) {
        const tx = cx + side * (cw / 2 + 4 * u) - 14 * u;
        g.fillRect(tx, by - 92 * u, 28 * u, 92 * u);
        g.fillRect(tx - 2 * u, by - 96 * u, 32 * u, 6 * u);
      }
      g.fillStyle = "#d4bc94";
      g.beginPath();
      g.moveTo(cx - cw / 2, by - 62 * u);
      g.lineTo(cx, by - 88 * u);
      g.lineTo(cx + cw / 2, by - 62 * u);
      g.closePath();
      g.fill();
      g.fillStyle = "#6e5636";
      g.beginPath();
      g.moveTo(cx - 12 * u, by);
      g.lineTo(cx - 12 * u, by - 22 * u);
      g.arc(cx, by - 22 * u, 12 * u, Math.PI, 0);
      g.lineTo(cx + 12 * u, by);
      g.fill();
      const sway = Math.sin(t * 1.2) * 2 * u;
      for (const f of [0.15, 0.25, 0.85]) palm(g, x + w * f, hy + H * 0.09, 80 * u, "#7a5a3a", "#3f7d3a", sway);
    },
  },
  {
    province: "Mountain Province",
    mapPos: [0.439, 0.234],
    sky: ["#a9c1d6", "#e6edf1"],
    ground: "#3f6b47",
    far: (d) => {
      hills(d, d.hy + 2, d.H * 0.24, "#8ea4b8", 0.4, 3);
      hills(d, d.hy + 2, d.H * 0.15, "#71889d", 2.9, 2);
      const { g, x, w, hy, H } = d;
      const mist = g.createLinearGradient(x, 0, x + w, 0);
      mist.addColorStop(0, "rgba(255,255,255,0)");
      mist.addColorStop(0.5, "rgba(255,255,255,0.4)");
      mist.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = mist;
      g.fillRect(x, hy - H * 0.05, w, H * 0.035);
    },
    mid: (d) => {
      const { g, x, w, hy, H, u } = d;
      for (let i = 0; i < 16; i++) {
        const px = x + (w * (i + rand(i + 20))) / 16;
        const py = hy + H * (0.03 + 0.09 * rand(i + 40));
        pine(g, px, py, (55 + 40 * rand(i + 60)) * u, i % 2 ? "#2d5236" : "#36603f");
      }
      const low = g.createLinearGradient(x, 0, x + w, 0);
      low.addColorStop(0, "rgba(255,255,255,0)");
      low.addColorStop(0.5, "rgba(255,255,255,0.25)");
      low.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = low;
      g.fillRect(x, hy + H * 0.02, w, H * 0.025);
    },
  },
  {
    province: "Kalinga",
    mapPos: [0.444, 0.208],
    sky: ["#93c4e2", "#e8f1ec"],
    ground: "#5f8f44",
    far: (d) => {
      hills(d, d.hy + 2, d.H * 0.22, "#7aa274", 5.2, 2);
      hills(d, d.hy + 2, d.H * 0.13, "#5f8a5b", 1.7, 3);
    },
    mid: (d) => {
      const { g, x, w, hy, H, u } = d;
      // Rice terraces: a hill cut into curved steps.
      const left = x + w * 0.12;
      const right = x + w * 0.88;
      const top = hy - H * 0.09;
      g.fillStyle = "#86b852";
      g.beginPath();
      g.moveTo(left, hy + H * 0.12);
      g.quadraticCurveTo(x + w * 0.5, top - H * 0.08, right, hy + H * 0.12);
      g.closePath();
      g.fill();
      g.strokeStyle = "#5e9a38";
      g.lineWidth = 2.5 * u;
      for (let k = 0; k < 8; k++) {
        const f = k / 8;
        const y = top + (hy + H * 0.12 - top) * f;
        const spread = 0.18 + f * 0.36;
        g.beginPath();
        g.moveTo(x + w * (0.5 - spread), y + H * 0.02);
        g.quadraticCurveTo(x + w * 0.5, y - H * 0.025, x + w * (0.5 + spread), y + H * 0.02);
        g.stroke();
      }
      hut(g, x + w * 0.42, top + H * 0.05, 14 * u);
      hut(g, x + w * 0.55, top + H * 0.035, 16 * u);
      hut(g, x + w * 0.63, top + H * 0.07, 13 * u);
    },
  },
  {
    province: "Albay",
    mapPos: [0.706, 0.468],
    sky: ["#9ccbe8", "#f0f4ee"],
    ground: "#7cb05a",
    far: (d) => {
      const { g, x, w, hy, H, t } = d;
      hills(d, hy + 2, H * 0.05, "#8fb48a", 3.3, 2);
      // A perfect cone volcano with a little smoke.
      const cx = x + w * 0.5;
      const half = Math.min(w * 0.45, d.W * 0.2);
      const peak = hy - H * 0.3;
      g.fillStyle = "#7f91a5";
      g.beginPath();
      g.moveTo(cx - half, hy + 2);
      g.quadraticCurveTo(cx - half * 0.2, hy - H * 0.1, cx - half * 0.06, peak);
      g.lineTo(cx + half * 0.06, peak);
      g.quadraticCurveTo(cx + half * 0.2, hy - H * 0.1, cx + half, hy + 2);
      g.closePath();
      g.fill();
      g.fillStyle = "#9aabbc";
      g.beginPath();
      g.moveTo(cx - half * 0.06, peak);
      g.lineTo(cx + half * 0.06, peak);
      g.lineTo(cx + half * 0.14, peak + H * 0.06);
      g.lineTo(cx - half * 0.12, peak + H * 0.06);
      g.closePath();
      g.fill();
      for (let i = 0; i < 4; i++) {
        const f = (t * 0.15 + i / 4) % 1;
        g.fillStyle = `rgba(240,240,240,${0.55 * (1 - f)})`;
        g.beginPath();
        g.arc(cx + f * half * 0.5, peak - f * H * 0.12, (6 + f * 18) * d.u, 0, Math.PI * 2);
        g.fill();
      }
    },
    mid: (d) => {
      const { g, x, w, hy, wb, H, u, t } = d;
      g.strokeStyle = "#6fa34f";
      g.lineWidth = 3 * u;
      for (let k = 1; k < 5; k++) {
        const y = hy + ((wb - hy) * k) / 5;
        g.beginPath();
        g.moveTo(x + w * 0.04, y);
        g.lineTo(x + w * 0.96, y);
        g.stroke();
      }
      const sway = Math.sin(t * 1.3) * 2 * u;
      for (const f of [0.06, 0.12, 0.78, 0.9]) palm(g, x + w * f, hy + H * 0.1, 86 * u, "#6f5436", "#3c7a37", sway);
    },
  },
  {
    province: "Palawan",
    mapPos: [0.222, 0.665],
    sky: ["#6fc2ea", "#d4f0f6"],
    ground: "#2aa7b5",
    far: (d) => {
      const { g, x, w, hy, H } = d;
      // Limestone islands rising out of the sea.
      const rocks = [
        [0.15, 0.12, 0.17],
        [0.32, 0.08, 0.22],
        [0.5, 0.14, 0.13],
        [0.72, 0.1, 0.2],
        [0.88, 0.07, 0.11],
      ];
      for (const [f, wf, hf] of rocks) {
        const cx = x + w * f;
        const rw = w * wf;
        const rh = H * hf;
        g.fillStyle = "#6f8d78";
        g.beginPath();
        g.moveTo(cx - rw / 2, hy + 1);
        g.bezierCurveTo(cx - rw * 0.6, hy - rh, cx + rw * 0.1, hy - rh * 1.15, cx + rw * 0.5, hy + 1);
        g.closePath();
        g.fill();
        g.fillStyle = "#5a7a62";
        g.beginPath();
        g.moveTo(cx - rw * 0.2, hy - rh * 0.75);
        g.quadraticCurveTo(cx, hy - rh * 0.95, cx + rw * 0.2, hy - rh * 0.7);
        g.quadraticCurveTo(cx, hy - rh * 0.8, cx - rw * 0.2, hy - rh * 0.75);
        g.fill();
      }
    },
    mid: (d) => {
      const { g, x, w, hy, H, u, t } = d;
      sparkles(d, "rgba(255,255,255,0.5)", 7);
      const bob = Math.sin(t * 1.6) * 2 * u;
      const bx = x + w * 0.45;
      const by = hy + H * 0.06 + bob;
      g.strokeStyle = "#5b4a3a";
      g.lineWidth = 2 * u;
      g.beginPath();
      g.moveTo(bx - 50 * u, by + 6 * u);
      g.lineTo(bx + 50 * u, by + 6 * u);
      g.stroke();
      g.fillStyle = "#f4f1e8";
      g.beginPath();
      g.moveTo(bx - 38 * u, by - 4 * u);
      g.quadraticCurveTo(bx, by + 10 * u, bx + 40 * u, by - 6 * u);
      g.lineTo(bx + 30 * u, by + 4 * u);
      g.lineTo(bx - 30 * u, by + 4 * u);
      g.closePath();
      g.fill();
      g.fillStyle = "#3f7fb5";
      g.fillRect(bx - 12 * u, by - 16 * u, 24 * u, 5 * u);
    },
  },
  {
    province: "Siquijor",
    mapPos: [0.688, 0.718],
    sky: ["#f0a05e", "#f9dcae"],
    ground: "#5d6688",
    far: (d) => {
      const { g, x, w, hy, H } = d;
      g.fillStyle = "#fde6a8";
      g.beginPath();
      g.arc(x + w * 0.5, hy - H * 0.04, H * 0.065, 0, Math.PI * 2);
      g.fill();
    },
    mid: (d) => {
      const { g, x, w, wb, hy, H, u, t } = d;
      g.strokeStyle = "rgba(253,214,140,0.7)";
      g.lineWidth = 2 * u;
      for (let k = 0; k < 6; k++) {
        const y = hy + 6 * u + k * 7 * u;
        const len = (60 - k * 8) * u * (0.8 + 0.2 * Math.sin(t * 2 + k));
        g.beginPath();
        g.moveTo(x + w * 0.5 - len / 2, y);
        g.lineTo(x + w * 0.5 + len / 2, y);
        g.stroke();
      }
      const sway = Math.sin(t * 1.1) * 2 * u;
      for (const f of [0.1, 0.2, 0.86]) palm(g, x + w * f, wb - H * 0.04, 95 * u, "#3b2f2f", "#3b2f2f", sway);
    },
  },
];

/** Blends two #rrggbb colors; f = 0 gives a, f = 1 gives b. */
export function mixColor(a: string, b: string, f: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * f);
  return `#${[m(16), m(8), m(0)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** A rounded polygon path, for the window opening. */
export function roundedPoly(g: Ctx, pts: [number, number][], r: number) {
  const n = pts.length;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    if (i === 0) g.moveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);
    g.arcTo(p1[0], p1[1], p2[0], p2[1], r);
  }
  g.closePath();
}
