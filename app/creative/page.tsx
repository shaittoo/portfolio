import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { campaigns, creativeIntro, type Media } from "@/data/creative";
import Reveal from "@/components/Reveal";
import { Chip } from "@/components/Section";

export const metadata: Metadata = {
  title: "Creative and social media | Shaina Talisay",
  description: "Campaigns, graphics, photos, and videos by Shaina Talisay.",
  alternates: { canonical: "/creative" },
};

const row = "grid gap-2 sm:grid-cols-[200px_1fr] sm:gap-8";

export default function CreativePage() {
  return (
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-32 sm:px-6">
      <Reveal>
        <p className="caption-4 font-mono text-muted">Creative</p>
        <h1 className="heading-3 sm:heading-2 hero-gradient mt-2 max-w-[680px] pb-1">
          Creative and social media
        </h1>
        <p className="body-3 sm:title-2 mt-6 max-w-[680px] text-muted sm:font-normal">{creativeIntro}</p>
      </Reveal>

      <ol className="mt-16 flex flex-col gap-24 sm:mt-24">
        {campaigns.map((c) => (
          <li key={c.slug} id={c.slug} className="scroll-mt-24">
            <Reveal>
              <p className="caption-5 font-mono text-muted">
                {c.org} · {c.timeline}
              </p>
              <h2 className="heading-4 mt-2">{c.title}</h2>
              <p className="body-5 mt-1 text-muted">{c.role}</p>
            </Reveal>

            <Reveal className="mt-8 flex flex-col gap-6">
              <Field label="Goal">
                <p className="body-3 max-w-[680px]">{c.goal}</p>
              </Field>
              <Field label="Channels">
                <Chips items={c.channels} />
              </Field>
              <Field label="What I made">
                <Chips items={c.made} />
              </Field>
              <Field label="Results">
                <ul className="flex list-disc flex-col gap-1 pl-4 marker:text-muted">
                  {c.results.map((r) => (
                    <li key={r} className="body-3">{r}</li>
                  ))}
                </ul>
              </Field>
              <Field label="Tools">
                <Chips items={c.tools} />
              </Field>
            </Reveal>

            <Reveal className="mt-10">
              {c.media.length > 0 ? (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {c.media.map((m, i) => (
                    <li key={i} className={m.type === "youtube" ? "sm:col-span-2" : ""}>
                      <MediaItem m={m} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center rounded-2xl border border-dashed border-line text-muted">
                  <span className="caption-5">[TODO] Add graphics, photos, or videos in data/creative.ts</span>
                </div>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={row}>
      <p className="caption-5 pt-1 font-mono text-muted">{label}</p>
      <div>{children}</div>
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((t) => (
        <Chip key={t}>{t}</Chip>
      ))}
    </ul>
  );
}

function MediaItem({ m }: { m: Media }) {
  if (m.type === "image") {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
        <Image src={m.src} alt={m.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
    );
  }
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
