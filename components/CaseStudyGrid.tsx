import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageSquare } from "@phosphor-icons/react/dist/ssr";
import { caseStudies } from "@/data/portfolio";
import { getAllProjects } from "@/lib/projects";
import Section, { Chip } from "./Section";
import Reveal from "./Reveal";

/** Every project with a full write-up, as cards. Used on /projects so it lists all of them. */
export default function CaseStudyGrid() {
  const written = new Map(getAllProjects().map((p) => [p.slug, p]));

  return (
    <Section id="case-study-list" nav="work" title="Case studies" intro="Projects with a full write-up: the problem, what I built, and what I'd change.">
      <ul className="grid gap-4 md:grid-cols-2">
        {caseStudies.map((study, i) => {
          const mdx = written.get(study.slug);
          const cover = mdx?.cover ?? study.cover;
          const contain = study.coverFit === "contain";
          const body = (
            <>
              <div className={`relative aspect-video overflow-hidden rounded-2xl ${contain ? "bg-white" : "bg-surface"}`}>
                {cover ? (
                  <Image
                    src={cover}
                    alt={`${study.title} cover`}
                    fill
                    sizes="(min-width: 768px) 500px, 100vw"
                    className={contain ? "object-contain p-6" : "object-cover object-top"}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted">
                    <ImageSquare size={32} aria-hidden />
                  </div>
                )}
              </div>
              <div className="px-3 pb-4 pt-5 sm:px-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="heading-5">{study.title}</h3>
                    <p className="caption-2 mt-1 text-muted">
                      {study.role} · {study.timeline}
                    </p>
                  </div>
                  {mdx && (
                    <ArrowUpRight
                      size={22}
                      aria-hidden
                      className="shrink-0 transition-transform duration-500 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  )}
                </div>
                <p className="body-4 mt-3 text-muted">{study.headline}</p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Stack">
                  {study.stack.map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </ul>
              </div>
            </>
          );
          const card = "block h-full rounded-3xl border border-line p-2";
          return (
            <li key={study.slug}>
              <Reveal delay={(i % 2) * 80} className="h-full">
                {mdx ? (
                  <Link
                    href={`/projects/${study.slug}`}
                    aria-label={`${study.title} case study`}
                    className={`${card} focus-ring group transition-[transform,border-color] duration-500 ease-out-soft hover:-translate-y-1 hover:border-accent-text/50`}
                  >
                    {body}
                  </Link>
                ) : (
                  <div className={card}>{body}</div>
                )}
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
