import { skills } from "@/data/portfolio";
import Section, { Chip } from "./Section";
import Reveal from "./Reveal";

export default function Skills() {
  return (
    <Section id="skills" nav="skills" index="07" title="Skills">
      <dl className="flex flex-col gap-8">
        {skills.map((s) => (
          <Reveal key={s.group} className="grid gap-3 sm:grid-cols-[200px_1fr] sm:gap-8">
            <dt className="title-4 pt-1">{s.group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {s.items.map((item) => (
                  <Chip key={item}>{item}</Chip>
                ))}
              </ul>
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}
