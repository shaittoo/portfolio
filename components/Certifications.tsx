import { Certificate } from "@phosphor-icons/react/dist/ssr";
import { certifications } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

export default function Certifications() {
  return (
    <Section id="certifications" nav="experience" index="05" title="Certifications">
      <ul className="grid gap-4 sm:grid-cols-2">
        {certifications.map((c, i) => (
          <li key={c.title}>
            <Reveal delay={i * 80} className="flex h-full gap-4 rounded-2xl border border-line p-6">
              <Certificate size={24} aria-hidden className="shrink-0 text-muted" />
              <div>
                <h3 className="title-3">{c.title}</h3>
                <p className="caption-2 mt-1 text-muted">
                  {c.issuer} · {c.date}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
