import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageSquare } from "@phosphor-icons/react/dist/ssr";
import { caseStudies } from "@/data/portfolio";
import { getAllProjects } from "@/lib/projects";
import Section, { Chip } from "./Section";
import Reveal from "./Reveal";
import EcasvoteFigure from "./EcasvoteFigure";

export default function SelectedWork({ index }: { index: string }) {
  // A card links to its project page only once content/projects/<slug>.mdx exists.
  const written = new Map(getAllProjects().map((p) => [p.slug, p]));

  return (
    <Section id="work" fill nav="work" index={index} title="Selected work">
      <div className="grid gap-4 md:grid-cols-2">
        {caseStudies.map((study, i) => {
          const mdx = written.get(study.slug);
          const featured = i === 0;
          const cover = mdx?.cover ?? study.cover;
          const contain = study.coverFit === "contain";

          // eCASVote shows its interactive figure where other cards show a cover image.
          const hasFigure = study.slug === "ecasvote";

          const media = (
            <>
              {/* Card is rounded-3xl (24px) with p-2 (8px), so the frame is 24 − 8 = 16px. */}
              <div
                className={`relative overflow-hidden rounded-2xl ${contain ? "bg-white" : "bg-surface"} ${
                  featured ? "aspect-video md:aspect-[21/9]" : "aspect-video"
                }`}
              >
                {cover ? (
                  <Image
                    src={cover}
                    alt={`${study.title} cover`}
                    fill
                    sizes={featured ? "(min-width: 768px) 1000px, 100vw" : "(min-width: 768px) 500px, 100vw"}
                    className={contain ? "object-contain p-6" : "object-cover object-top"}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
                    <ImageSquare size={32} aria-hidden />
                  </div>
                )}
              </div>
            </>
          );

          const details = (
              <div className="px-4 pb-4 pt-6 sm:px-6 sm:pb-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="heading-5">{study.title}</h3>
                    <p className="caption-2 mt-1 text-muted">
                      {study.role} · {study.timeline}
                    </p>
                  </div>
                  {mdx ? (
                    <ArrowUpRight
                      size={24}
                      aria-hidden
                      className="shrink-0 transition-transform duration-500 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  ) : (
                    <span className="caption-4 shrink-0 rounded-full bg-surface px-2 py-1 text-muted">In progress</span>
                  )}
                </div>
                <p className="body-3 mt-4 max-w-[680px] text-muted">{study.description}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                  {study.stack.map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </ul>
              </div>
          );

          const body = (
            <>
              {media}
              {details}
            </>
          );

          const card = "block h-full rounded-3xl border border-line p-2";

          return (
            <Reveal key={study.slug} delay={featured ? 0 : (i % 2) * 80} className={featured ? "md:col-span-2" : ""}>
              <article className="h-full">
                {hasFigure ? (
                  // The figure has its own buttons, so it sits outside the link; the text below links to the project page.
                  <div className={card}>
                    <EcasvoteFigure />
                    {mdx ? (
                      <Link
                        href={`/projects/${study.slug}`}
                        aria-label={`${study.title} project details`}
                        className="focus-ring group mt-2 block rounded-2xl transition-colors duration-500 ease-out-soft hover:bg-surface"
                      >
                        {details}
                      </Link>
                    ) : (
                      details
                    )}
                  </div>
                ) : mdx ? (
                  <Link
                    href={`/projects/${study.slug}`}
                    aria-label={`${study.title} project details`}
                    className={`${card} focus-ring group transition-[transform,border-color] duration-500 ease-out-soft hover:-translate-y-1 hover:border-accent-text/50 active:translate-y-0 active:scale-[0.98]`}
                  >
                    {body}
                  </Link>
                ) : (
                  <div className={card}>{body}</div>
                )}
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
