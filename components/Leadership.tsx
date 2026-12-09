import Image from "next/image";
import { leadership, otherRoles } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

const row = "grid gap-2 sm:grid-cols-[200px_1fr] sm:gap-8";

export default function Leadership({ index }: { index: string }) {
  return (
    <Section id="leadership" nav="experience" index={index} title="Leadership">
      <ol className="flex flex-col gap-12">
        {leadership.map((r, i) => (
          <li key={r.org}>
            <Reveal className={row}>
              <p className="caption-5 pt-1 font-mono text-muted">{r.timeline}</p>
              {/* min-w-0 lets the photo strip scroll inside the column instead of widening the page. */}
              <div className="min-w-0">
                <h3 className="title-1">{r.org}</h3>
                <p className="body-5 mt-1 text-muted">{r.role}</p>
                {r.previous && (
                  <p className="caption-2 mt-1 text-muted">
                    Previously {r.previous.role} · {r.previous.timeline}
                  </p>
                )}
                <ul className="mt-4 flex max-w-[680px] list-disc flex-col gap-2 pl-4 marker:text-muted">
                  {r.points.map((pt) => (
                    <li key={pt} className="body-6 text-muted">
                      {pt}
                    </li>
                  ))}
                </ul>
                {r.photos && r.photos.length > 0 && <PhotoStrip photos={r.photos} reverse={i % 2 === 1} />}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal className={`${row} mt-16`}>
        <p className="caption-5 pt-1 font-mono text-muted">Also</p>
        <ul className="flex flex-col gap-1">
          {otherRoles.map((r) => (
            <li key={r} className="body-6 text-muted">
              {r}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

type Photo = { src: string; alt: string };

/**
 * Photos drift sideways in a loop, alternating direction from one role to the next.
 * The set is drawn twice and slides by half its width, so the loop has no seam.
 * Hovering or tabbing into it pauses it. Reduced motion gets a plain swipeable row instead.
 */
function PhotoStrip({ photos, reverse }: { photos: Photo[]; reverse: boolean }) {
  // Short sets are repeated so one copy is always wider than the column.
  const set: Photo[] = [];
  while (set.length < 6) set.push(...photos);
  const seconds = set.length * 5;

  const item = (ph: Photo, k: number, copy: boolean) => (
    <li key={`${copy ? "b" : "a"}${k}`} className={`shrink-0 pr-2 ${copy || k >= photos.length ? "motion-reduce:hidden" : ""}`} aria-hidden={copy || k >= photos.length || undefined}>
      <a
        href={ph.src}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={copy || k >= photos.length ? -1 : undefined}
        className="focus-ring group relative block aspect-[4/3] w-44 overflow-hidden rounded-xl bg-surface sm:w-52"
      >
        <Image
          src={ph.src}
          alt={copy || k >= photos.length ? "" : ph.alt}
          fill
          sizes="208px"
          className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]"
        />
      </a>
    </li>
  );

  return (
    <div
      className="marquee-mask no-scrollbar -mx-4 mt-6 overflow-x-auto sm:mx-0 motion-safe:overflow-x-hidden"
    >
      <ul
        className={`flex w-max px-4 sm:px-0 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] ${
          reverse ? "marquee-right" : "marquee-left"
        }`}
        style={{ animationDuration: `${seconds}s` }}
      >
        {set.map((ph, k) => item(ph, k, false))}
        {set.map((ph, k) => item(ph, k, true))}
      </ul>
    </div>
  );
}
