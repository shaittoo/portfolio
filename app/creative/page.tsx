import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Folder } from "@phosphor-icons/react/dist/ssr";
import { campaigns, creativeIntro, type Campaign, type Media } from "@/data/creative";
import Reveal from "@/components/Reveal";
import FormatRow from "@/components/FormatRow";

export const metadata: Metadata = {
  title: "Creative and social media | Shaina Talisay",
  description: "Social media graphics, stories, and brand work by Shaina Talisay, grouped by brand and format.",
  alternates: { canonical: "/creative" },
};

type Img = Extract<Media, { type: "image" }>;
type Kind = "post" | "story" | "banner" | "logo";

// Hide anything empty or still marked [TODO], so visitors never see a placeholder.
const filled = (v?: string) => !!v && !v.startsWith("[TODO]");
const list = (v?: string[]) => (v ?? []).filter(filled);
const images = (c: Campaign) => c.media.filter((m): m is Img => m.type === "image");

/** Sorts an image into a format by its shape (and "logo" in its file name). */
function kindOf(m: Img): Kind {
  const w = m.width ?? 1080;
  const h = m.height ?? 1080;
  if (/logo/i.test(m.src)) return "logo";
  if (h > w * 1.5) return "story";
  if (w > h * 1.3) return "banner";
  return "post";
}

const GROUPS: { kind: Kind; title: string; height: number }[] = [
  { kind: "post", title: "Posts", height: 240 },
  { kind: "story", title: "Stories", height: 340 },
  { kind: "banner", title: "Covers and banners", height: 180 },
  { kind: "logo", title: "Logos", height: 160 },
];

// The italic serif accent with a yellow highlighter stroke, like the inspo's headings.
// In dark mode the accent words turn pale yellow with a faint band, since a solid yellow highlighter looks muddy on a dark page.
const accent =
  "font-serif italic font-normal bg-[linear-gradient(transparent_58%,#fde68a_58%,#fde68a_92%,transparent_92%)] dark:text-[#fde68a] dark:bg-[linear-gradient(transparent_70%,rgba(253,230,138,0.16)_70%,rgba(253,230,138,0.16)_94%,transparent_94%)] px-1";

export default function CreativePage() {
  return (
    <main id="main" className="flex flex-1 flex-col pb-24">
      {/* Header on a soft sky, edge to edge. */}
      <header className="relative overflow-hidden px-4 pb-20 pt-32 sm:px-6 sm:pt-40 xl:-mx-56 xl:px-56">
        {/* Day sky in light mode, night sky with a few stars in dark mode. Both fade into the page. */}
        <div aria-hidden className="creative-sky pointer-events-none absolute inset-0 -z-10" />
        <div className="mx-auto max-w-5xl text-center text-[#1b1b1b] dark:text-[#f2f2f2]">
          <Reveal>
            <p className="caption-4 font-mono uppercase tracking-[0.25em] opacity-70">Creative</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
              Creative and <span className={accent}>social media</span>
            </h1>
            <p className="body-3 sm:title-2 mx-auto mt-6 max-w-[620px] opacity-80 sm:font-normal">{creativeIntro}</p>
          </Reveal>
          {/* Folders that jump to each brand. */}
          <Reveal delay={120} className="mt-10 flex flex-wrap justify-center gap-3">
            {campaigns.map((c) => (
              <a
                key={c.slug}
                href={`#${c.slug}`}
                className="focus-ring caption-1 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 backdrop-blur dark:border-white/15 dark:bg-white/10 transition-transform duration-300 ease-out-soft hover:-translate-y-0.5"
              >
                <Folder size={16} weight="fill" className="text-[#6b9bd1]" aria-hidden />
                {c.title}
                <span className="opacity-50">{images(c).length}</span>
              </a>
            ))}
          </Reveal>
        </div>
      </header>

      {/* Full width: on desktop it runs from just past the icon sidebar to the right edge. */}
      <div className="w-full px-4 sm:px-8 xl:-mx-56 xl:w-auto xl:pl-28 xl:pr-12">
        <Reveal className="text-center">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            portfolio <span className={accent}>showcase</span>
          </h2>
          <p className="body-4 mt-3 text-muted">Grouped by brand, then by format.</p>
        </Reveal>

        <ol className="mt-16 flex flex-col gap-24">
          {campaigns.map((c, i) => (
            <li key={c.slug} id={c.slug} className="scroll-mt-24">
              <Brand c={c} n={i + 1} total={campaigns.length} />
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}

/** One brand: a photo banner, notes about the work, a feed grid preview, and the work by format. */
function Brand({ c, n, total }: { c: Campaign; n: number; total: number }) {
  const all = images(c);
  // How many of each format, for the header chips.
  const counts = GROUPS.map((g) => [g.title.toLowerCase(), all.filter((m) => kindOf(m) === g.kind).length] as const)
    .filter(([, count]) => count > 0)
    .map(([label, count]) => [count === 1 ? label.replace(/s$/, "").replace("covers and banner", "cover or banner") : label, count] as const);
  const posts = all.filter((m) => kindOf(m) === "post");
  // Header prints: a post, a story, and another post, so each brand shows its range.
  const stories = all.filter((m) => kindOf(m) === "story");
  const picks = [...new Set([posts[0], stories[0] ?? posts[2], posts[2] ?? all[1]].filter(Boolean))]
    .filter((m): m is Img => !!m)
    .slice(0, 3);
  const notes: { label: string; body: React.ReactNode }[] = [];
  if (filled(c.goal)) notes.push({ label: "Goal", body: c.goal });
  if (list(c.made).length) notes.push({ label: "What I made", body: list(c.made).join(", ") });
  if (list(c.results).length)
    notes.push({
      label: "Results",
      body: (
        <ul className="flex flex-col gap-1">
          {list(c.results).map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      ),
    });
  if (list(c.tools).length) notes.push({ label: "Tools", body: list(c.tools).join(", ") });
  const others = c.media.filter((m) => m.type !== "image");

  return (
    <article>
      {/* The brand header: a folder tab, the name and facts on grid paper, and a few real pieces pinned beside it. */}
      <Reveal>
        <div className="relative">
          <span className="caption-4 inline-flex items-center gap-2 rounded-t-xl border border-b-0 border-line bg-surface px-4 py-2 font-mono uppercase tracking-wider text-muted">
            <Folder size={14} weight="fill" className="text-[#6b9bd1]" aria-hidden />
            {String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <div
            className="relative grid items-center gap-8 overflow-hidden rounded-3xl rounded-tl-none border border-line bg-surface p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
            style={{
              backgroundImage:
                "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          >
            <div>
              <h2 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{c.title}</h2>
              {(filled(c.role) || filled(c.timeline)) && (
                <p className="body-4 mt-3 text-muted">
                  {[filled(c.role) ? c.role : "", filled(c.timeline) ? c.timeline : ""].filter(Boolean).join(" · ")}
                </p>
              )}
              <ul className="mt-6 flex flex-wrap gap-2">
                {counts.map(([label, count]) => (
                  <li key={label} className="caption-1 rounded-full border border-line bg-background px-3 py-1.5">
                    <span className="font-semibold">{count}</span> {label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Up to three pieces, fanned like prints taped to the page. */}
            {picks.length > 0 && (
              <div aria-hidden className="relative mx-auto h-56 w-full max-w-[380px] sm:h-64">
                {picks.map((m, i) => {
                  const spots = [
                    "left-[4%] top-6 -rotate-6 z-0",
                    "left-1/2 top-0 -translate-x-1/2 rotate-2 z-10",
                    "right-[4%] top-8 rotate-[7deg] z-0",
                  ];
                  const spot = picks.length === 1 ? spots[1] : spots[i];
                  const h = 200;
                  const w = Math.round((h * (m.width ?? 1080)) / (m.height ?? 1080));
                  return (
                    <span
                      key={m.src}
                      className={`absolute block rounded-md bg-white p-1.5 shadow-[0_18px_30px_-16px_rgba(0,0,0,0.45)] ${spot}`}
                    >
                      <span className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 rotate-[-4deg] bg-[#fde68a]/80" />
                      <Image
                        src={encodeURI(m.src)}
                        alt=""
                        width={m.width ?? 1080}
                        height={m.height ?? 1080}
                        sizes={`${Math.min(w, 220)}px`}
                        className="block rounded-[3px] object-cover"
                        style={{ height: Math.min(h, Math.round((220 * h) / w)), width: Math.min(w, 220) }}
                      />
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </Reveal>

      {/* Notes: the thinking behind the work, only when written. */}
      {notes.length > 0 && (
        <Reveal className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {notes.map((n, i) => (
            <div
              key={n.label}
              className={`rounded-sm bg-[#fdf3c4] p-4 text-[#3b3426] shadow-[0_10px_20px_-12px_rgba(0,0,0,0.35)] ${i % 2 ? "rotate-[0.8deg]" : "-rotate-[0.8deg]"}`}
            >
              <p className="caption-4 font-mono uppercase tracking-wider opacity-60">{n.label}</p>
              <div className="body-5 mt-2">{n.body}</div>
            </div>
          ))}
        </Reveal>
      )}

      <div className={`mt-10 grid gap-10 ${posts.length >= 9 ? "lg:grid-cols-[300px_minmax(0,1fr)]" : ""}`}>
        {/* A feed grid preview from the first nine posts, in a phone frame. */}
        {posts.length >= 9 && (
          <Reveal>
            <div className="mx-auto w-[280px] rounded-[38px] border-[10px] border-[#1b1b1b] bg-white p-3 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)]">
              <div className="flex items-center gap-2 px-1 pb-3 pt-1">
                <span className="relative size-9 overflow-hidden rounded-full ring-2 ring-[#e1306c]/70">
                  <Image src={encodeURI(posts[0].src)} alt="" fill sizes="36px" className="object-cover" />
                </span>
                <span className="text-[13px] font-semibold text-[#1b1b1b]">{c.title}</span>
              </div>
              <div className="grid grid-cols-3 gap-[2px]">
                {posts.slice(0, 9).map((m) => (
                  <span key={m.src} className="relative aspect-square overflow-hidden bg-[#eee]">
                    <Image src={encodeURI(m.src)} alt="" fill sizes="90px" className="object-cover" />
                  </span>
                ))}
              </div>
            </div>
            <p className="caption-2 mt-3 text-center text-muted">Grid preview: how the posts sit together</p>
          </Reveal>
        )}

        {/* The work, grouped by format. Each row scrolls sideways. */}
        <div className="flex min-w-0 flex-col gap-10">
          {GROUPS.map((g) => {
            const items = all.filter((m) => kindOf(m) === g.kind);
            if (items.length === 0) return null;
            return (
              <Reveal key={g.kind}>
                <FormatRow
                  title={g.title}
                  height={g.height}
                  items={items.map((m) => ({ src: m.src, alt: m.alt, width: m.width ?? 1080, height: m.height ?? 1080 }))}
                />
              </Reveal>
            );
          })}

          {others.length > 0 && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {others.map((m, i) => (
                <li key={i} className={m.type === "youtube" ? "sm:col-span-2" : ""}>
                  <MediaItem m={m} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}

function MediaItem({ m }: { m: Media }) {
  if (m.type === "youtube") {
    return (
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-surface">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${m.id}`}
          title={m.title}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
    );
  }
  if (m.type === "link") {
    return (
      <a
        href={m.href}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring flex items-center justify-between gap-4 rounded-2xl border border-line p-6 transition-colors duration-300 ease-out-soft hover:border-accent-text/50"
      >
        <span className="title-3">{m.label}</span>
        <ArrowUpRight size={20} aria-hidden />
      </a>
    );
  }
  return null;
}
