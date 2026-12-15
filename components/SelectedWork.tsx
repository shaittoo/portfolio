import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { caseStudies } from "@/data/portfolio";
import { getAllProjects } from "@/lib/projects";
import Section from "./Section";
import WorkTrip, { type Stop } from "./WorkTrip";

/**
 * Selected work as a road trip: each project is a postcard, and a trip log beside them
 * shows the details of whichever stop you're looking at. eCASVote has its own Featured
 * project section above, so it's left out here.
 */
export default function SelectedWork({ index }: { index: string }) {
  const written = new Map(getAllProjects().map((p) => [p.slug, p]));

  // eCASVote has its own Featured project section above, so it's left out here.
  const stops: Stop[] = caseStudies
    .filter((study) => study.slug !== "ecasvote")
    .map((study) => {
      const mdx = written.get(study.slug);
      return {
        slug: study.slug,
        title: study.title,
        headline: study.headline,
        role: study.role,
        timeline: study.timeline,
        team: mdx?.team,
        stack: study.stack,
        description: study.description,
        cover: mdx?.cover ?? study.cover,
        contain: study.coverFit === "contain",
        href: mdx ? `/projects/${study.slug}` : undefined,
      };
    });

  return (
    <Section id="work" fill nav="work" index={index} title="Selected work"
      intro="Five projects, each with a full write-up."
      action={
        <Link
          href="/projects"
          className="focus-ring button-sm group inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground"
        >
          See all projects
          <ArrowRight size={14} weight="bold" aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
        </Link>
      }
    >
      <WorkTrip stops={stops} />
    </Section>
  );
}
