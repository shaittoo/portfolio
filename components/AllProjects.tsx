import { caseStudies, designWork, otherProjects } from "@/data/portfolio";
import { getAllProjects } from "@/lib/projects";
import Section from "./Section";
import ProjectCarousel, { type CarouselItem } from "./ProjectCarousel";

const yearOf = (t?: string) => t?.match(/(\d{4})(?!.*\d{4})/)?.[1];

/** Every project in one 3D carousel, under Selected work, so visitors can browse them all. */
export default function AllProjects({ index }: { index: string }) {
  const written = new Map(getAllProjects().map((p) => [p.slug, p]));

  const items: CarouselItem[] = [
    ...caseStudies.map((s) => ({
      key: `cs-${s.slug}`,
      title: s.title,
      group: "Case studies",
      label: s.role,
      year: yearOf(s.timeline),
      cover: written.get(s.slug)?.cover ?? s.cover,
      contain: s.coverFit === "contain",
      href: written.has(s.slug) ? `/projects/${s.slug}` : "/projects",
      external: false,
    })),
    ...otherProjects.map((p) => ({
      key: `op-${p.title}`,
      title: p.title,
      group: "Other builds",
      label: p.role ?? p.stack.slice(0, 3).join(", "),
      year: yearOf(p.timeline),
      cover: p.images?.[0],
      contain: !!p.phone,
      href: p.links?.[0]?.href ?? "/projects#projects",
      external: !!p.links?.[0],
    })),
    ...designWork.map((d) => ({
      key: `dw-${d.title}`,
      title: d.title,
      group: "Design",
      label: d.role ?? "Design",
      year: yearOf(d.timeline),
      cover: d.image ?? d.phoneImages?.[0],
      contain: !d.image,
      href: d.href ?? "/projects",
      external: !!d.href,
    })),
  ];

  return (
    <Section id="all-projects" nav="work" index={index} title="All projects" intro="Every project in one place. Use the arrows, swipe, or click a card.">
      <ProjectCarousel items={items} />
    </Section>
  );
}
