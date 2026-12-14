/*
 * Faint drawn landscapes behind homepage sections, so scrolling down feels like driving
 * through different places: dawn hills, a pine forest, the sea, a golden-hour lake,
 * mountains and a sky of clouds. Drawn in code like the car window, so there are no photos
 * to load. Everything is kept pale (and darker at night) and fades at the top and bottom,
 * so text stays easy to read and sections blend into each other.
 */
export type SceneryKind = "dawn" | "forest" | "sea" | "lake" | "mountains" | "sky";

const W = 1440;
const H = 800;

// A small seeded random, so the trees and sparkles land in the same place on every render.
function rng(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** A pine tree: stacked triangles with the tip at (x, base - h). */
function pine(x: number, base: number, h: number) {
  const w = h * 0.42;
  const tiers = 3;
  let d = "";
  for (let i = 0; i < tiers; i++) {
    const top = base - h + (i * h) / (tiers + 0.6);
    const bottom = top + h * 0.48;
    const half = (w / 2) * (0.6 + (i / tiers) * 0.55);
    d += `M${x},${top} L${x + half},${bottom} L${x - half},${bottom}Z `;
  }
  d += `M${x - w * 0.05},${base - h * 0.2} h${w * 0.1} v${h * 0.2} h${-w * 0.1}Z`;
  return d;
}

/** A soft rolling ridge line across the width, filled down to the bottom. */
function ridge(seed: number, y: number, amp: number, peaks: number) {
  const r = rng(seed);
  const pts: [number, number][] = [];
  for (let i = 0; i <= peaks; i++) pts.push([(i / peaks) * W, y - r() * amp]);
  let d = `M0,${H} L0,${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, yy] = pts[i];
    d += ` Q${(px + x) / 2 + (r() - 0.5) * 40},${Math.min(py, yy) - amp * 0.4} ${x},${yy}`;
  }
  return `${d} L${W},${H}Z`;
}

/** Sharp mountain peaks. */
function peaks(seed: number, y: number, amp: number, count: number) {
  const r = rng(seed);
  let d = `M0,${H} L0,${y}`;
  for (let i = 0; i < count; i++) {
    const x0 = (i / count) * W;
    const x1 = ((i + 1) / count) * W;
    d += ` L${x0 + (x1 - x0) * (0.35 + r() * 0.3)},${y - amp * (0.5 + r() * 0.5)} L${x1},${y - r() * amp * 0.2}`;
  }
  return `${d} L${W},${H}Z`;
}

function cloud(cx: number, cy: number, s: number) {
  return (
    <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="70" ry="24" />
      <ellipse cx="-34" cy="-14" rx="34" ry="26" />
      <ellipse cx="18" cy="-22" rx="40" ry="32" />
      <ellipse cx="54" cy="-6" rx="28" ry="20" />
    </g>
  );
}

function Forest() {
  const r = rng(7);
  const back: string[] = [];
  const front: string[] = [];
  for (let x = -20; x < W + 40; x += 26 + r() * 18) back.push(pine(x, H - 40, 110 + r() * 110));
  for (let x = -10; x < W + 40; x += 34 + r() * 26) front.push(pine(x, H + 4, 90 + r() * 140));
  return (
    <>
      <rect width={W} height={H} className="fill-[url(#scn-forest-wash)]" />
      <path d={back.join(" ")} className="fill-[#c9dcc4] dark:fill-[#203026]" />
      <path d={front.join(" ")} className="fill-[#aac7a3] dark:fill-[#1a2a20]" />
    </>
  );
}

function Sea() {
  const r = rng(3);
  // Kept low, on the water below the content, so they never twinkle over text.
  const sparkles = Array.from({ length: 28 }, () => ({
    x: r() * W,
    y: H * 0.86 + r() * H * 0.11,
    s: 3 + r() * 6,
    d: r() * 4,
  }));
  return (
    <>
      <rect width={W} height={H} className="fill-[url(#scn-sea-wash)]" />
      <path d={ridge(11, H * 0.72, 22, 9)} className="fill-[#d5e8ec] dark:fill-[#1c2b31]" />
      <path d={ridge(12, H * 0.82, 18, 11)} className="fill-[#c2dde3] dark:fill-[#18262c]" />
      <path d={ridge(13, H * 0.92, 14, 13)} className="fill-[#b0d2d9] dark:fill-[#152228]" />
      {sparkles.map((p, i) => (
        <path
          key={i}
          d={`M${p.x},${p.y - p.s} L${p.x + p.s * 0.22},${p.y - p.s * 0.22} L${p.x + p.s},${p.y} L${p.x + p.s * 0.22},${p.y + p.s * 0.22} L${p.x},${p.y + p.s} L${p.x - p.s * 0.22},${p.y + p.s * 0.22} L${p.x - p.s},${p.y} L${p.x - p.s * 0.22},${p.y - p.s * 0.22}Z`}
          className="fill-white motion-safe:animate-[twinkle_3.2s_ease-in-out_infinite] dark:fill-[#cfe3e8]/50"
          style={{ animationDelay: `${p.d}s`, transformOrigin: `${p.x}px ${p.y}px` }}
        />
      ))}
    </>
  );
}

function Lake() {
  const r = rng(21);
  const trunks = [W - 70, W - 130, W - 185];
  return (
    <>
      <rect width={W} height={H} className="fill-[url(#scn-lake-wash)]" />
      <circle cx={W - 260} cy={120} r={260} className="fill-[url(#scn-sun)]" />
      <path d={ridge(22, H * 0.86, 12, 8)} className="fill-[#d9e7e4] dark:fill-[#1c2a28]" />
      {/* Light on the water. */}
      {Array.from({ length: 22 }, (_, i) => {
        const x = W * 0.45 + r() * W * 0.5;
        const y = H * 0.88 + r() * H * 0.1;
        return <rect key={i} x={x} y={y} width={20 + r() * 50} height={2} rx={1} className="fill-white/80 dark:fill-[#e9d9b0]/30" />;
      })}
      {/* Pine trunks and boughs at the right edge, like looking through the trees. */}
      {trunks.map((x, i) => (
        <g key={x} className="fill-[#d8cbb0] dark:fill-[#2b2a22]">
          <rect x={x} y={0} width={10 + i * 2} height={H} />
          <ellipse cx={x + 6} cy={80 + i * 60} rx={70} ry={26} />
          <ellipse cx={x - 20} cy={150 + i * 50} rx={50} ry={20} />
        </g>
      ))}
    </>
  );
}

function Mountains() {
  return (
    <>
      <rect width={W} height={H} className="fill-[url(#scn-mtn-wash)]" />
      <path d={peaks(31, H * 0.62, 220, 7)} className="fill-[#e1e7ec] dark:fill-[#20252b]" />
      <path d={peaks(32, H * 0.74, 160, 9)} className="fill-[#d1dbe2] dark:fill-[#1c2127]" />
      <path d={ridge(33, H * 0.86, 40, 10)} className="fill-[#c2d4c4] dark:fill-[#19211c]" />
    </>
  );
}

function Sky() {
  return (
    <>
      <rect width={W} height={H} className="fill-[url(#scn-sky-wash)]" />
      <g className="fill-white motion-safe:animate-[drift_60s_linear_infinite_alternate] dark:fill-[#2a2f35]">
        {cloud(180, 150, 1.1)}
        {cloud(620, 90, 0.8)}
        {cloud(1050, 170, 1.25)}
        {cloud(1330, 80, 0.7)}
      </g>
    </>
  );
}

function Dawn() {
  return (
    <>
      <rect width={W} height={H} className="fill-[url(#scn-dawn-wash)]" />
      <path d={ridge(41, H * 0.84, 60, 6)} className="fill-[#ece3d6] dark:fill-[#25231f]" />
      <path d={ridge(42, H * 0.92, 40, 8)} className="fill-[#e0e6d6] dark:fill-[#1f2420]" />
    </>
  );
}

const SCENES = { forest: Forest, sea: Sea, lake: Lake, mountains: Mountains, sky: Sky, dawn: Dawn };

export default function Scenery({ kind }: { kind: SceneryKind }) {
  const Scene = SCENES[kind];
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)]"
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="size-full">
        <defs>
          {/* Washes: a light tint toward one edge. The dark: versions swap in through CSS variables. */}
          <linearGradient id="scn-forest-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--scn-forest-a)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--scn-forest-a)" />
          </linearGradient>
          <linearGradient id="scn-sea-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--scn-sea-a)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--scn-sea-a)" />
          </linearGradient>
          <linearGradient id="scn-lake-wash" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--scn-lake-a)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--scn-lake-a)" />
          </linearGradient>
          <radialGradient id="scn-sun">
            <stop offset="0" stopColor="var(--scn-sun)" stopOpacity="0.9" />
            <stop offset="1" stopColor="var(--scn-sun)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="scn-mtn-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--scn-mtn-a)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--scn-mtn-a)" />
          </linearGradient>
          <linearGradient id="scn-sky-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--scn-sky-a)" />
            <stop offset="1" stopColor="var(--scn-sky-a)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="scn-dawn-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--scn-dawn-a)" />
            <stop offset="0.6" stopColor="var(--scn-dawn-a)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <Scene />
      </svg>
    </div>
  );
}
