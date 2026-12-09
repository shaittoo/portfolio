import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { otherProjects } from "@/data/portfolio";
import Section, { Chip } from "./Section";
import Reveal from "./Reveal";

export default function OtherProjects({ index }: { index: string }) {
  return (
    <Section id="projects" nav="work" index={index} title="Other projects">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {otherProjects.map((p, i) => {
          const inner = (
            <>
              {p.images && p.images.length > 0 && (
                <div
                  className={`mb-6 aspect-video overflow-hidden rounded-xl bg-surface ${
                    p.phone ? "flex items-center justify-center gap-2 p-3" : "relative"
                  }`}
                >
                  {p.phone ? (
                    p.images.slice(0, 3).map((src, k) => (
                      <div key={src} className="relative h-full w-1/4">
                        <Image
                          src={src}
                          alt={`${p.title} screen ${k + 1}`}
                          fill
                          sizes="120px"
                          className="rounded-md object-contain"
                        />
                      </div>
                    ))
                  ) : (
                    <Image
                      src={p.images[0]}
                      alt={`${p.title} preview`}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-top"
                    />
                  )}
                </div>
              )}
              <div className="flex items-start justify-between gap-4">
                <h3 className="title-2">{p.title}</h3>
              </div>
              {(p.role || p.timeline) && (
                <p className="caption-2 mt-1 text-muted">{[p.role, p.timeline].filter(Boolean).join(" · ")}</p>
              )}
              <p className="body-6 mt-3 text-muted">{p.description}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                {p.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </ul>
              {p.links && p.links.length > 0 && (
                <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-6">
                  {p.links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring caption-1 inline-flex items-center gap-1 rounded-full underline-offset-4 hover:text-accent-text hover:underline"
                      >
                        {l.label}
                        <ArrowUpRight size={14} aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
          const card = "flex h-full flex-col rounded-2xl border border-line p-6";
          return (
            <li key={p.title}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <div className={card}>{inner}</div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
