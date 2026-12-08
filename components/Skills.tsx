import { skills, type Skill } from "@/data/portfolio";
import { skillIcons } from "@/data/skillIcons";
import Section from "./Section";
import Reveal from "./Reveal";

function SkillChip({ skill }: { skill: Skill }) {
  const icon = skill.icon ? skillIcons[skill.icon] : undefined;
  return (
    <li className="body-5 inline-flex items-center gap-2 rounded-lg border border-line bg-surface/60 px-3 py-1.5 transition-colors duration-300 ease-out-soft hover:border-accent-text/40">
      {icon && (
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-4 shrink-0"
          style={{ fill: icon.color ?? "currentColor" }}
        >
          <path d={icon.path} />
        </svg>
      )}
      {skill.name}
    </li>
  );
}

export default function Skills() {
  return (
    <Section id="skills" nav="skills" index="07" title="Tech stack and skills">
      {/* Dotted rule under the heading */}
      <div
        aria-hidden
        className="-mt-4 mb-4 h-3 text-line"
        style={{ backgroundImage: "radial-gradient(currentColor 1px, transparent 1.5px)", backgroundSize: "8px 8px" }}
      />
      <dl className="divide-y divide-line">
        {skills.map((s) => (
          <Reveal key={s.group} className="grid gap-3 py-6 sm:grid-cols-[220px_1fr] sm:gap-8">
            <dt className="caption-3 pt-2 font-mono uppercase tracking-widest text-muted">{s.group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {s.items.map((item) => (
                  <SkillChip key={item.name} skill={item} />
                ))}
              </ul>
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}
