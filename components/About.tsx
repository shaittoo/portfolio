import { about } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import WordReveal from "./WordReveal";
import Project82 from "./Project82";

export default function About() {
  return (
    <Section id="about" nav="about" index="08" title="About">
      <WordReveal text={about.statement} className="heading-4 sm:heading-3 max-w-[680px]" />
      <Reveal className="mt-10 flex max-w-[680px] flex-col gap-4">
        {about.paragraphs.map((p) => (
          <p key={p} className="body-3 text-muted">
            {p}
          </p>
        ))}
      </Reveal>
      <Project82 />
    </Section>
  );
}
