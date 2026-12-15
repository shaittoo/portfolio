"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowsIn, MapPin, Minus, Plus, X } from "@phosphor-icons/react";
import { Caveat } from "next/font/google";

const hand = Caveat({ weight: ["600"], subsets: ["latin"], display: "swap" });

type Pt = [number, number];
type MapData = {
  w: number;
  h: number;
  countries: { n: string; d: string }[];
  mine: { id: string; label: string; note: string; n: number; at: Pt }[];
  trips: { id: string; label: string; at: Pt }[];
  oceans: { label: string; at: Pt }[];
};
type View = { k: number; x: number; y: number };

const MIN_K = 1;
const MAX_K = 10;
const LAND = "#a9c4a5";
const INK = "#2b3034";
const RED = "#d64545";

// A map pin with its tip at (0, 0).
const PIN_PATH = "M0,0 C-1.6,-4 -5.5,-6.5 -5.5,-10.5 A5.5,5.5 0 1 1 5.5,-10.5 C5.5,-6.5 1.6,-4 0,0Z";

let cached: Promise<MapData> | null = null;
const loadMap = () => (cached ??= fetch("/data/world-map.json").then((r) => r.json() as Promise<MapData>));


/** A curved dotted line between two places, bowed upward like a flight path. */
function arc(a: Pt, b: Pt, bend = 0.25) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return `M${a[0]},${a[1]} Q${mx + dy * bend},${my - dx * bend} ${b[0]},${b[1]}`;
}

/**
 * A folded paper world map that opens from the map on the hero table.
 * Drag to move, and scroll or pinch to zoom.
 */
export default function WorldMapDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<MapData | null>(null);
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  const [hover, setHover] = useState<{ x: number; y: number; text: string } | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  // Open and close the native dialog, and load the map the first time.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      loadMap().then(setData).catch(() => setStatus("The map didn't load. Try again in a moment."));
    }
    if (!open && d.open) d.close();
  }, [open]);

  const W = data?.w ?? 1000;
  const H = data?.h ?? 520;

  // The part of the map's coordinate space that is visible. On narrow screens the map is
  // cropped to fill a taller box, so the edges can only be reached by dragging.
  const visible = useCallback(() => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x0: 0, y0: 0, x1: W, y1: H };
    const r = svg.getBoundingClientRect();
    const inv = m.inverse();
    const a = new DOMPoint(r.left, r.top).matrixTransform(inv);
    const b = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
    return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
  }, [W, H]);

  // Keeps the map covering the visible area, so you can't drag it off the paper.
  const clamp = useCallback(
    (v: View): View => {
      const k = Math.min(MAX_K, Math.max(MIN_K, v.k));
      const b = visible();
      const fit = (t: number, lo: number, hi: number, size: number) => {
        const min = hi - size * k;
        const max = lo;
        return min > max ? (min + max) / 2 : Math.min(max, Math.max(min, t));
      };
      return { k, x: fit(v.x, b.x0, b.x1, W), y: fit(v.y, b.y0, b.y1, H) };
    },
    [visible, W, H],
  );

  // Screen point to map coordinates (before zoom and pan).
  const toSvg = (cx: number, cy: number) => {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  const zoomAt = useCallback(
    (factor: number, sx: number, sy: number) => {
      setView((v) => {
        const k = Math.min(MAX_K, Math.max(MIN_K, v.k * factor));
        const f = k / v.k;
        return clamp({ k, x: sx - (sx - v.x) * f, y: sy - (sy - v.y) * f });
      });
    },
    [clamp],
  );

  const zoomCenter = (factor: number) => {
    const b = visible();
    zoomAt(factor, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
  };

  // Scroll to zoom. Added by hand because React's wheel listener can't stop the page scrolling.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !data) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const m = svg.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      zoomAt(Math.exp(-e.deltaY * 0.0018), p.x, p.y);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [data, zoomAt]);

  // Re-fit when the window changes size.
  useEffect(() => {
    if (!data) return;
    const ro = new ResizeObserver(() => setView((v) => clamp(v)));
    if (boxRef.current) ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, [data, clamp]);

  // Drag to pan, two fingers to pinch. A press that barely moves counts as a click.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: boolean; start: { x: number; y: number }; dist: number }>({
    moved: false,
    start: { x: 0, y: 0 },
    dist: 0,
  });

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) gesture.current = { moved: false, start: { x: e.clientX, y: e.clientY }, dist: 0 };
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current.dist = Math.hypot(a.x - b.x, a.y - b.y);
      gesture.current.moved = true;
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, now);
    const m = svgRef.current?.getScreenCTM();
    if (!m) return;
    const scale = m.a || 1; // screen pixels per map unit
    if (pointers.current.size === 1) {
      const g = gesture.current;
      if (!g.moved && Math.hypot(now.x - g.start.x, now.y - g.start.y) < 5) return;
      g.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHover(null);
      const dx = (now.x - prev.x) / scale;
      const dy = (now.y - prev.y) / scale;
      setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy }));
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
      if (gesture.current.dist) zoomAt(dist / gesture.current.dist, mid.x, mid.y);
      gesture.current.dist = dist;
    }
  };

  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
  };

  // Map coordinates to where they are on screen now, inside the SVG.
  const place = (p: Pt): Pt => {
    return [p[0] * view.k + view.x, p[1] * view.k + view.y];
  };

  // The land is the heaviest part, so it only re-renders when the data changes.
  const land = useMemo(
    () =>
      data?.countries.map((c, i) => (
        <path key={i} d={c.d} data-country={c.n}>
          <title>{c.n}</title>
        </path>
      )),
    [data],
  );
  const shore = useMemo(() => data?.countries.map((c, i) => <path key={i} d={c.d} />), [data]);

  const mine = data?.mine ?? [];
  const trips = data?.trips ?? [];
  const home = mine.find((m) => m.id === "iloilo")?.at;
  const labelSize = 11 / Math.sqrt(view.k);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="world-map-title"
      className="m-auto w-[min(1120px,calc(100vw-24px))] max-w-none overflow-visible bg-transparent p-0 text-foreground backdrop:bg-black/40 backdrop:backdrop-blur-[3px] open:animate-[world-in_320ms_cubic-bezier(0.22,1,0.36,1)]"
    >
      <h2 id="world-map-title" className="sr-only">
        Where I&rsquo;ve been
      </h2>

      {/* Top bar: a label on the left, close on the right. */}
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="caption-1 inline-flex items-center gap-1.5 rounded-full bg-[#f6f6f3]/95 px-3 py-1.5 text-[#2f3437] shadow-sm">
          <MapPin size={14} weight="fill" className="text-[#d64545]" aria-hidden />
          Places I&rsquo;ve been
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the map"
          className="focus-ring grid size-9 shrink-0 place-items-center rounded-full bg-[#f6f6f3]/95 text-[#2f3437] shadow-sm transition-transform duration-200 ease-out-soft hover:scale-105 active:scale-95"
        >
          <X size={16} aria-hidden />
        </button>
      </div>

      {/* The paper. Folds and a curled corner are drawn on top and let clicks through. */}
      <div className="[filter:drop-shadow(0_24px_30px_rgba(0,0,0,0.3))_drop-shadow(0_2px_3px_rgba(0,0,0,0.12))]">
      <div
        ref={boxRef}
        className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-[#f6f6f3] [--curl:40px] [clip-path:polygon(0_0,100%_0,100%_calc(100%-var(--curl)),calc(100%-var(--curl))_100%,0_100%)] sm:aspect-[1000/520] sm:[--curl:64px]"
      >
        {!data && (
          <div className="caption-1 absolute inset-0 grid place-items-center text-[#2f3437]/60">
            {status ?? "Unfolding the map…"}
          </div>
        )}
        {data && (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full touch-none select-none"
            style={{ cursor: "grab" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
            onPointerLeave={() => setHover(null)}
            role="img"
            aria-label="World map. Drag to move, scroll or pinch to zoom."
          >
            <defs>
              <filter id="wm-glow" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {/* Pale blue shallows around every coast, like the inspo's printed map. */}
              <g
                fill="#cfe4ec"
                stroke="#cfe4ec"
                strokeWidth={7 / view.k}
                strokeLinejoin="round"
                filter="url(#wm-glow)"
                opacity={0.9}
                pointerEvents="none"
              >
                {shore}
              </g>
              <g
                fill={LAND}
                stroke="#f6f6f3"
                strokeWidth={0.5 / view.k}
                strokeLinejoin="round"
                className="[&>path]:transition-[fill] [&>path]:duration-150 [&>path:hover]:fill-[#8aae86]"
              >
                {land}
              </g>
              {data.oceans.map((o, i) => (
                <text
                  key={i}
                  x={o.at[0]}
                  y={o.at[1]}
                  textAnchor="middle"
                  fontSize={labelSize}
                  letterSpacing={labelSize * 0.35}
                  fill="#7d9aa0"
                  fontStyle="italic"
                  fontFamily="Georgia, 'Times New Roman', serif"
                  pointerEvents="none"
                >
                  {o.label}
                </text>
              ))}
            </g>

            {/* My route: from home to where I live, and out to the trips. Drawn in screen space so lines stay thin. */}
            <g fill="none" stroke={INK} strokeWidth={1.2} strokeDasharray="2 4" strokeLinecap="round" pointerEvents="none" opacity={0.75}>
              {mine.length === 2 && <path d={arc(place(mine[0].at), place(mine[1].at), 0.6)} />}
              {home && trips.map((t) => <path key={t.id} d={arc(place(home), place(t.at), 0.3)} />)}
            </g>

            {/* Places I've been. */}
            {trips.map((t) => {
              const [x, y] = place(t.at);
              return (
                <g
                  key={t.id}
                  transform={`translate(${x} ${y})`}
                  onPointerEnter={() => setHover({ x, y: y - 16, text: `I've been here · ${t.label}` })}
                  onPointerLeave={() => setHover(null)}
                >
                  <path d={PIN_PATH} fill={RED} stroke="#fff" strokeWidth={1} />
                  <circle cy={-10.5} r={2.2} fill="#fff" />
                </g>
              );
            })}

            {/* Numbered stops: where I'm from and where I live. */}
            {mine.map((m) => {
              const [x, y] = place(m.at);
              const below = m.n === 1; // "where I'm from" sits under, "where I live now" above, both out over the sea
              return (
                <g key={m.id} transform={`translate(${x} ${y})`} pointerEvents="none">
                  <circle r={7} fill={INK} stroke="#f6f6f3" strokeWidth={1.5} />
                  <text textAnchor="middle" dy={3.2} fontSize={9} fontWeight={700} fill="#fff">
                    {m.n}
                  </text>
                  <text
                    x={10}
                    y={below ? 16 : -6}
                    textAnchor="start"
                    fontSize={15}
                    fill={INK}
                    className={hand.className}
                  >
                    {m.note}
                  </text>
                </g>
              );
            })}

            {/* Hover label. */}
            {hover && (
              <g transform={`translate(${hover.x} ${hover.y})`} pointerEvents="none">
                <rect
                  x={-(hover.text.length * 3.1 + 10)}
                  y={-22}
                  width={hover.text.length * 6.2 + 20}
                  height={18}
                  rx={9}
                  fill={INK}
                />
                <text textAnchor="middle" y={-10} fontSize={10} fill="#fff">
                  {hover.text}
                </text>
              </g>
            )}
          </svg>
        )}

        {/* Folds: three columns and two rows, with soft shading on alternate panels. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(0,0,0,0.035) 0 33.33%, rgba(255,255,255,0) 33.33% 66.66%, rgba(0,0,0,0.035) 66.66%)," +
              "linear-gradient(90deg, transparent calc(33.33% - 1px), rgba(90,96,102,0.22) 33.33%, transparent calc(33.33% + 1px), transparent calc(66.66% - 1px), rgba(90,96,102,0.22) 66.66%, transparent calc(66.66% + 1px))," +
              "linear-gradient(180deg, transparent calc(50% - 1px), rgba(90,96,102,0.2) 50%, transparent calc(50% + 1px))",
          }}
        />
        {/* Curled bottom-right corner: the corner is cut off the paper and folded back over it. */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 right-0 size-[var(--curl)] [filter:drop-shadow(-2px_-2px_3px_rgba(0,0,0,0.18))]"
        >
          <div
            className="size-full"
            style={{
              background: "linear-gradient(135deg, #dcdedb 0%, #f4f5f3 55%, #ffffff 100%)",
              clipPath: "polygon(0 0, 100% 0, 0 100%)",
            }}
          />
        </div>

        {/* Zoom controls. */}
        {data && (
          <div className="absolute bottom-3 left-3 flex flex-col overflow-hidden rounded-xl bg-[#f6f6f3]/95 text-[#2f3437] shadow-sm">
            <button type="button" onClick={() => zoomCenter(1.6)} aria-label="Zoom in" className="focus-ring grid size-9 place-items-center hover:bg-black/5">
              <Plus size={16} aria-hidden />
            </button>
            <button type="button" onClick={() => zoomCenter(1 / 1.6)} aria-label="Zoom out" className="focus-ring grid size-9 place-items-center hover:bg-black/5">
              <Minus size={16} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setView(clamp({ k: 1, x: 0, y: 0 }))}
              aria-label="Reset the map"
              className="focus-ring grid size-9 place-items-center hover:bg-black/5"
            >
              <ArrowsIn size={16} aria-hidden />
            </button>
          </div>
        )}

      </div>
      </div>

      {/* Hints and the link to the Philippines map. */}
      <div className="caption-1 mt-2 flex flex-wrap items-center justify-between gap-2 text-[#2f3437]">
        <span className="rounded-full bg-[#f6f6f3]/95 px-3 py-1.5 shadow-sm">
          <span className="pointer-coarse:hidden">Drag to move · scroll to zoom</span>
          <span className="hidden pointer-coarse:inline">Drag to move · pinch to zoom</span>
        </span>
        <Link
          href="/#off-the-clock"
          onClick={onClose}
          className="focus-ring inline-flex items-center gap-1 rounded-full bg-[#f6f6f3]/95 px-3 py-1.5 font-medium shadow-sm transition-transform duration-200 ease-out-soft hover:-translate-y-px"
        >
          My Project 82 map of the Philippines <ArrowRight size={13} aria-hidden />
        </Link>
      </div>
    </dialog>
  );
}
