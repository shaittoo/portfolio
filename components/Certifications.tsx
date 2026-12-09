import Image from "next/image";
import { ArrowUpRight, Trophy } from "@phosphor-icons/react/dist/ssr";
import { certifications, competitions, education, learningNow, type Credential } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

/** Education, certifications, competitions, and what you're learning now, as one "still learning" story. */
export default function Certifications({ index }: { index: string }) {
  return (
    <Section
      id="learning"
      nav="experience"
      index={index}
      title="Always learning"
      intro="A CS degree was the start. Courses, hackathons, and new languages keep it going."
    >
      <h3 className="caption-3 font-mono uppercase tracking-widest text-muted">Education</h3>
      <ol className="mt-6 flex flex-col gap-8">
        {education.map((e) => (
          <li key={e.school}>
            <Reveal className="grid gap-2 sm:grid-cols-[200px_1fr] sm:gap-8">
              <p className="caption-5 pt-1 font-mono text-muted">{e.timeline}</p>
              <div>
                <p className="title-1">{e.school}</p>
                <p className="body-5 mt-1 text-muted">{e.degree}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <h3 className="caption-3 mt-16 font-mono uppercase tracking-widest text-muted">Certifications</h3>
      <div className="mt-6">
        <CredentialGrid items={certifications} />
      </div>

      <h3 className="caption-3 mt-16 font-mono uppercase tracking-widest text-muted">Hackathons and competitions</h3>
      <div className="mt-6">
        <CredentialGrid items={competitions} />
      </div>

      {learningNow.length > 0 && (
        <Reveal className="mt-16 rounded-3xl border border-line p-6 sm:p-8">
          <h3 className="caption-3 font-mono uppercase tracking-widest text-muted">Learning now</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {learningNow.map((item) => (
              <li key={item} className="body-5 inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1.5 text-accent-text">
                <span className="size-1.5 rounded-full bg-accent-text motion-safe:animate-pulse" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}

function CredentialGrid({ items }: { items: Credential[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c, i) => (
        <li key={c.title}>
          <Reveal delay={(i % 3) * 80} className="flex h-full flex-col rounded-3xl border border-line p-2">
            {/* The image opens the full-size certificate in a new tab. No certificate: a simple badge. */}
            {c.image ? (
              <a
                href={c.image}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-surface"
              >
                <Image
                  src={c.image}
                  alt={c.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover object-top transition-transform duration-500 ease-out-soft group-hover:scale-[1.02]"
                />
              </a>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-2xl bg-accent/10 text-accent-text">
                <Trophy size={40} weight="duotone" aria-hidden />
                <span className="caption-4 font-mono uppercase tracking-widest">Participant</span>
              </div>
            )}
            <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
              <h4 className="title-3">{c.title}</h4>
              <p className="caption-2 mt-1 text-muted">
                {c.issuer} · {c.date}
              </p>
              {c.note && <p className="body-6 mt-3 text-muted">{c.note}</p>}
              {c.link && (
                <a
                  href={c.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring caption-1 mt-auto inline-flex w-fit items-center gap-1 rounded-full pt-4 text-foreground underline-offset-4 hover:text-accent-text hover:underline"
                >
                  {c.link.label}
                  <ArrowUpRight size={14} aria-hidden />
                </a>
              )}
              {c.verify && (
                <a
                  href={c.verify}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring caption-1 mt-auto inline-flex w-fit items-center gap-1 rounded-full pt-4 text-foreground underline-offset-4 hover:text-accent-text hover:underline"
                >
                  Verify
                  <ArrowUpRight size={14} aria-hidden />
                </a>
              )}
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
