import { ArrowUpRight, Quotes } from "@phosphor-icons/react/dist/ssr";
import { testimonials } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

/** What people I've worked with say. Real recommendations only, each linked to where it was posted. */
export default function Testimonials({ index }: { index: string }) {
  if (testimonials.length === 0) return null;
  return (
    <Section id="testimonials" nav="work" index={index} title="What people say">
      <ul className="grid gap-4">
        {testimonials.map((t) => {
          // First and last initial, like "KG".
          // Ignore credentials after a comma ("John Deeds, CPA" gives "JD").
          const words = t.name.split(",")[0].split(" ").filter(Boolean);
          const initials = `${words[0][0]}${words.length > 1 ? words[words.length - 1][0] : ""}`;
          return (
            <li key={t.name}>
              <Reveal>
                <figure className="rounded-3xl border border-line p-6 sm:p-10">
                  <Quotes size={32} weight="fill" aria-hidden className="text-accent-text/40" />
                  <blockquote className="body-3 sm:title-3 mt-4 max-w-[760px] text-pretty sm:font-normal">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className="title-4 flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent"
                      >
                        {initials}
                      </span>
                      <div>
                        <p className="title-3">{t.name}</p>
                        <p className="caption-1 text-muted">{t.role}</p>
                        <p className="caption-2 text-muted">{t.relation}</p>
                      </div>
                    </div>
                    <a
                      href={t.source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring caption-1 inline-flex items-center gap-1 rounded py-1 font-medium text-accent-text underline decoration-accent-text/30 decoration-2 underline-offset-4 transition-colors duration-300 ease-out-soft hover:decoration-accent-text"
                    >
                      {t.source.label}
                      <ArrowUpRight size={12} weight="bold" aria-hidden />
                    </a>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
