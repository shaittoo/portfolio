import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { caseStudies } from "@/data/portfolio";
import { getAllProjects } from "@/lib/projects";
import Section, { Chip } from "./Section";
import Reveal from "./Reveal";
import EcasvoteFigure from "./EcasvoteFigure";

/**
 * eCASVote gets its own section: the interactive ballot machine shown full width and open,
 * not inside a card, with the project details and a link to the case study under it.
 */
export default function FeaturedProject({ index }: { index: string }) {
  const study = caseStudies.find((s) => s.slug === "ecasvote");
  if (!study) return null;
  const written = getAllProjects().some((p) => p.slug === study.slug);

  return (
    <Section id="featured" fill nav="work" index={index} title="Featured project" intro={study.headline}>
      {/* No plate behind the figure here: the machine sits right on the page. */}
      <Reveal className="ecv-open">
        <EcasvoteFigure />
      </Reveal>

      <Reveal className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-12">
        <div>
          <h3 className="heading-4">{study.title}</h3>
          <p className="caption-2 mt-1 text-muted">
            {study.role} · {study.timeline}
          </p>
          <p className="body-3 mt-4 max-w-[640px] text-muted">{study.description}</p>
        </div>
        <div className="flex flex-col gap-6 md:pt-1">
          <div>
            <p className="caption-1 text-muted">Built with</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Stack">
              {study.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </ul>
          </div>
          {written && (
            <Link
              href={`/projects/${study.slug}`}
              className="focus-ring button-md group inline-flex w-fit items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-on-accent transition-transform duration-300 ease-out-soft hover:-translate-y-0.5 active:scale-[0.98]"
            >
              Read how we built it
              <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      </Reveal>
    </Section>
  );
}
