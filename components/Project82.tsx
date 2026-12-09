import { MAP_VIEWBOX, provinces } from "@/data/provinces";
import { abroad, levels, visited } from "@/data/project82";
import Reveal from "./Reveal";
import Project82Map from "./Project82Map";

const TOTAL = 82;
const MAX_LEVEL = TOTAL * 5;

export default function Project82() {
  const byName = new Map(visited.map((v) => [v.province, v]));
  const info = new Map(levels.map((l) => [l.level, l]));

  if (process.env.NODE_ENV !== "production") {
    const known = new Set(provinces.map((p) => p.name));
    for (const v of visited) {
      if (!known.has(v.province)) console.warn(`Project 82: "${v.province}" is not a province name in data/provinces.ts`);
    }
  }

  const counted = provinces.filter((p) => p.counted !== false);
  const levelOf = (name: string) => byName.get(name)?.level ?? 0;
  // Project 82 counts a province once you set foot in it (level 2 and up).
  const setFoot = counted.filter((p) => levelOf(p.name) >= 2).length;
  const score = counted.reduce((sum, p) => sum + levelOf(p.name), 0);
  const perLevel = (lvl: number) => counted.filter((p) => levelOf(p.name) === lvl).length;
  const pct = Math.round((setFoot / TOTAL) * 100);

  return (
    <Reveal className="relative mt-16 grid gap-10 overflow-hidden rounded-3xl border border-line p-6 pb-28 sm:p-8 sm:pb-28 md:grid-cols-[1fr_minmax(0,320px)] md:items-center">
      <div>
        <p className="caption-4 font-mono uppercase tracking-widest text-accent-text">Off the clock</p>
        <h3 className="heading-5 mt-2">Project 82</h3>
        <p className="body-3 mt-3 max-w-[440px] text-muted">
          My goal is to set foot in every one of the Philippines&rsquo; 82 provinces. The darker the green, the better I know
          the place. Hover or tap the map to see each one.
        </p>

        <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-4">
          <p>
            <span className="caption-4 block font-mono uppercase tracking-widest text-muted">Philippines level</span>
            <span className="heading-3 text-accent-text">{score}</span>
            <span className="caption-2 text-muted"> / {MAX_LEVEL}</span>
          </p>
          <p>
            <span className="caption-4 block font-mono uppercase tracking-widest text-muted">Set foot in</span>
            <span className="heading-3">{setFoot}</span>
            <span className="caption-2 text-muted"> of {TOTAL} provinces</span>
          </p>
        </div>
        <div
          className="mt-3 h-2 max-w-[440px] overflow-hidden rounded-full bg-surface"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={setFoot}
          aria-label="Provinces set foot in"
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>

        <ul className="mt-8 grid max-w-[440px] gap-2">
          {levels.map((l) => (
            <li key={l.level} className="caption-2 grid grid-cols-[14px_1fr_auto] items-center gap-3">
              <span className="size-3.5 rounded-[4px]" style={{ backgroundColor: l.color }} aria-hidden />
              <span>
                <span className="text-foreground">{l.label}</span>
                <span className="text-muted"> · {l.meaning}</span>
              </span>
              <span className="font-mono text-muted">{perLevel(l.level)}</span>
            </li>
          ))}
          <li className="caption-2 grid grid-cols-[14px_1fr_auto] items-center gap-3">
            <span className="size-3.5 rounded-[4px] border border-line bg-surface" aria-hidden />
            <span className="text-muted">Never been there</span>
            <span className="font-mono text-muted">{perLevel(0)}</span>
          </li>
        </ul>

        {abroad.length > 0 && (
          <div className="mt-8 max-w-[440px] border-t border-line pt-6">
            <p className="caption-4 font-mono uppercase tracking-widest text-muted">Beyond the Philippines</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {abroad.map((c) => (
                <li
                  key={c.country}
                  title={c.places}
                  className="body-5 inline-flex items-center gap-2 rounded-lg border border-line bg-surface/60 px-3 py-1.5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/flags/${c.code}.svg`}
                    alt=""
                    width={20}
                    height={15}
                    className="h-[15px] w-5 rounded-[3px] object-cover ring-1 ring-line"
                  />
                  {c.country}
                  {c.year && <span className="caption-5 font-mono text-muted">{c.year}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Screen readers get the list instead of the map. */}
        <ul className="sr-only">
          {visited.map((v) => (
            <li key={v.province}>
              {v.province}: {info.get(v.level)?.label}
              {v.year ? `, ${v.year}` : ""}
            </li>
          ))}
        </ul>
      </div>

      <Project82Map>
        <svg
          viewBox={MAP_VIEWBOX}
          className="mx-auto h-auto max-h-[600px] w-full"
          aria-label={`Map of the Philippines: set foot in ${setFoot} of ${TOTAL} provinces, Philippines level ${score}`}
          role="img"
        >
          {provinces.map((p) => {
            const v = byName.get(p.name);
            const l = v ? info.get(v.level) : undefined;
            const detail = l
              ? `${l.label}${v?.year ? ` · ${v.year}` : ""}${p.counted === false ? " · region, not counted" : ` · Level ${l.level}`}`
              : p.counted === false
                ? "A region, not a province. Not counted."
                : `Never been there · ${p.region}`;
            return (
              <path
                key={p.id}
                d={p.d}
                data-name={p.name}
                data-detail={detail}
                style={l ? { fill: l.color } : undefined}
                className={`stroke-background transition-opacity duration-300 ease-out-soft hover:opacity-75 ${
                  l ? "" : p.counted === false ? "fill-surface" : "fill-line"
                }`}
                strokeWidth={0.4}
              />
            );
          })}
        </svg>
      </Project82Map>
      {/* A tiny pixel me walking along the bottom of the card. The sprite sheet holds 6 frames
          side by side; steps(6) flips through them while the whole figure slides across.
          Swap public/sprites/walker.png for your own drawing (same 6 frames, 16 x 24 px each). */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24">
        <div className="absolute inset-x-6 bottom-6 h-px bg-line sm:inset-x-8" />
        <div className="absolute bottom-6 left-[8%] motion-safe:animate-[walk-across_16s_linear_infinite]">
          <div
            className="h-[72px] w-12 [image-rendering:pixelated] motion-safe:animate-[walk-frames_0.7s_steps(6)_infinite]"
            style={{ backgroundImage: "url(/sprites/walker.png)", backgroundSize: "288px 72px" }}
          />
        </div>
      </div>
    </Reveal>
  );
}
