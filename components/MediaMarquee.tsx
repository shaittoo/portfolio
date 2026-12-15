import Image from "next/image";
import type { Media } from "@/data/creative";

type Img = Extract<Media, { type: "image" }>;

const ROW_H = 260; // px, every image in a row shares this height and keeps its own shape

/** One image at the row's height, linking to the full-size file. */
function Tile({ m, hidden }: { m: Img; hidden?: boolean }) {
  const w = m.width ?? 1080;
  const h = m.height ?? 1080;
  const src = encodeURI(m.src);
  return (
    <a
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      // The second copy of each row is only there to make the loop seamless, so it's hidden from screen readers and Tab.
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className="focus-ring block shrink-0 overflow-hidden rounded-xl bg-surface ring-1 ring-line transition-transform duration-300 ease-out-soft hover:-translate-y-1"
      style={{ height: ROW_H, width: Math.round((ROW_H * w) / h) }}
    >
      <Image src={src} alt={hidden ? "" : m.alt} width={w} height={h} sizes={`${Math.round((ROW_H * w) / h)}px`} className="block size-full object-cover" />
    </a>
  );
}

/** A row that drifts sideways forever. The images are listed twice so the loop has no seam. */
function Row({ items, reverse, seconds }: { items: Img[]; reverse?: boolean; seconds: number }) {
  return (
    <div className="group/row overflow-hidden motion-reduce:overflow-x-auto [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]">
      <div
        className="flex w-max gap-3 motion-safe:animate-[marquee_var(--dur)_linear_infinite] group-hover/row:[animation-play-state:paused]"
        style={{ "--dur": `${seconds}s`, animationDirection: reverse ? "reverse" : "normal" } as React.CSSProperties}
      >
        {items.map((m, i) => (
          <Tile key={`a${i}`} m={m} />
        ))}
        {/* Second copy for the loop; not shown when motion is reduced. */}
        <div className="flex gap-3 motion-reduce:hidden">
          {items.map((m, i) => (
            <Tile key={`b${i}`} m={m} hidden />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * A brand's images as moving rows instead of a long stack: two rows drifting in opposite
 * directions (one row for small sets). Hovering a row pauses it. With reduced motion the rows
 * stay still and scroll sideways.
 */
export default function MediaMarquee({ media }: { media: Media[] }) {
  const images = media.filter((m): m is Img => m.type === "image");
  if (images.length === 0) return null;

  // A handful of images: just show them, still.
  if (images.length < 4) {
    return (
      <div className="flex flex-wrap gap-3">
        {images.map((m, i) => (
          <Tile key={i} m={m} />
        ))}
      </div>
    );
  }

  const rows = images.length >= 10 ? [images.filter((_, i) => i % 2 === 0), images.filter((_, i) => i % 2 === 1)] : [images];
  return (
    <div className="flex flex-col gap-3 xl:-mx-56 xl:px-0">
      {rows.map((row, i) => (
        // About 4 seconds per image, so long rows don't race.
        <Row key={i} items={row} reverse={i === 1} seconds={Math.max(24, row.length * 4)} />
      ))}
    </div>
  );
}
