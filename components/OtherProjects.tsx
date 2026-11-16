import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { otherProjects } from "@/data/portfolio";
import Section, { Chip } from "./Section";
import Reveal from "./Reveal";

export default function OtherProjects() {
  return (
    <Section id="projects" nav="work" index="02" title="Other projects">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {otherProjects.map((p, i) => {
          const inner = (
            <>
              <div className="flex items-start justify-between gap-4">
                <h3 className="title-2">{p.title}</h3>
                {p.href && (
                  <ArrowUpRight
                    size={20}
                    aria-hidden
                    className="shrink-0 transition-transform duration-500 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                )}
              </div>
              <p className="body-6 mt-2 text-muted">{p.description}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                {p.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </ul>
            </>
          );
          const card = "flex h-full flex-col rounded-2xl border border-line p-6";
          return (
            <li key={i}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                {p.href ? (
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${card} focus-ring group transition-[transform,border-color] duration-500 ease-out-soft hover:-translate-y-1 hover:border-foreground/25 active:scale-[0.98]`}
                  >
                    {inner}
                  </a>
                ) : (
                  <div className={card}>{inner}</div>
                )}
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
