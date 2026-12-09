import { process, processNote } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

export default function Process({ index }: { index: string }) {
  return (
    <Section id="process" fill nav="services" index={index} title="How I work with you">
      <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {process.map((step, i) => (
          <li key={step.title}>
            <Reveal delay={i * 60}>
              <span className="caption-4 font-mono text-accent-text">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="title-1 mt-3">{step.title}</h3>
              <p className="body-5 mt-2 text-muted">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      <Reveal>
        <p className="body-5 mt-12 text-muted">{processNote}</p>
      </Reveal>
    </Section>
  );
}
