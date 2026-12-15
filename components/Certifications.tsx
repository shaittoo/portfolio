import Image from "next/image";
import { Airplane, ArrowUpRight, Trophy } from "@phosphor-icons/react/dist/ssr";
import { certifications, competitions, education, type Credential } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import InView from "./InView";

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
      <Reveal>
        <EducationTicket />
      </Reveal>

      <h3 className="title-2 mt-16">Certifications</h3>
      <div className="mt-6">
        <CredentialGrid items={certifications} />
      </div>

      <h3 className="title-2 mt-16">Hackathons and competitions</h3>
      <div className="mt-6">
        <CredentialGrid items={competitions} />
      </div>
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
              <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-2xl bg-accent/10 text-accent-text">
                <Trophy size={40} weight="duotone" aria-hidden />
                <span className="caption-1">Participant</span>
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

/**
 * Education as a boarding pass: from senior high in General Santos to college in Iloilo,
 * the same trip as on the world map. A little plane flies the route when it scrolls into view.
 */
function EducationTicket() {
  const from = education.find((e) => /General Santos/i.test(e.school)) ?? education[education.length - 1];
  const to = education.find((e) => /Visayas/i.test(e.school)) ?? education[0];
  const stop = (code: string, city: string, e: (typeof education)[number], align: "left" | "right") => (
    <div className={align === "right" ? "text-right" : ""}>
      <p className="font-mono text-4xl font-bold tracking-tight sm:text-5xl">{code}</p>
      <p className="caption-4 mt-1 uppercase tracking-[0.18em] text-muted">{city}</p>
      <p className="title-3 mt-4">{e.school}</p>
      <p className="body-5 mt-1 text-muted">{e.degree}</p>
      <p className="caption-5 mt-2 font-mono text-muted">{e.timeline}</p>
    </div>
  );
  return (
    <InView className="relative grid overflow-hidden rounded-3xl border border-line bg-surface md:grid-cols-[minmax(0,1fr)_200px]">
      <div className="p-6 sm:p-8">
        <p className="caption-4 font-mono uppercase tracking-[0.2em] text-muted">Boarding pass · Education</p>
        <div className="mt-6 grid items-start gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(80px,0.6fr)_minmax(0,1fr)] sm:gap-4">
          {stop("GES", "General Santos", from, "left")}
          {/* The route: a dashed flight path the plane flies along, leaving a solid trail. */}
          <div aria-hidden className="relative mx-2 h-10 self-center sm:mt-4">
            <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-line" />
            <span className="ticket-trail absolute left-0 top-1/2 -mt-px block h-0.5 bg-accent" />
            <span className="ticket-plane absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background p-1.5 text-accent-text shadow-sm ring-1 ring-line">
              <Airplane size={18} weight="fill" className="rotate-90" />
            </span>
          </div>
          {stop("ILO", "Miagao, Iloilo", to, "right")}
        </div>
      </div>
      {/* The tear-off stub, behind a perforated edge. */}
      <div className="relative flex flex-col justify-between gap-6 border-t-2 border-dashed border-line p-6 md:border-l-2 md:border-t-0">
        <span aria-hidden className="absolute -left-3 -top-3 hidden size-6 rounded-full bg-background md:block" />
        <span aria-hidden className="absolute -bottom-3 -left-3 hidden size-6 rounded-full bg-background md:block" />
        <div>
          <p className="caption-5 font-mono uppercase tracking-[0.18em] text-muted">Passenger</p>
          <p className="title-3 mt-1">Shaina Talisay</p>
          <p className="caption-5 mt-4 font-mono uppercase tracking-[0.18em] text-muted">Next stop</p>
          <p className="title-3 mt-1">Your team</p>
        </div>
        <span
          aria-hidden
          className="block h-10 w-full opacity-70"
          style={{ background: "repeating-linear-gradient(90deg, var(--foreground) 0 2px, transparent 2px 4px, var(--foreground) 4px 5px, transparent 5px 9px)" }}
        />
      </div>
    </InView>
  );
}
