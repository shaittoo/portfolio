import { caseStudies, otherProjects, skills, type Skill } from "@/data/portfolio";
import { getAllProjects } from "@/lib/projects";
import { skillIcons } from "@/data/skillIcons";
import Section from "./Section";
import Reveal from "./Reveal";
import StickerBoard from "./StickerBoard";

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

// Names a tool appears under in project stacks, per sticker. Matching is exact on these names.
const STACK_NAMES: Record<string, string[]> = {
  typescript: ["TypeScript"],
  react: ["React"],
  nextdotjs: ["Next.js"],
  tailwindcss: ["Tailwind CSS"],
  nodedotjs: ["Node.js", "Node.js/Express"],
  python: ["Python"],
  fastapi: ["FastAPI"],
  javascript: ["JavaScript"],
  firebase: ["Firebase", "Firestore"],
  prisma: ["Prisma"],
  mysql: ["MySQL"],
  docker: ["Docker"],
  figma: ["Figma"],
  vercel: ["Vercel"],
  flutter: ["Flutter"],
  googleanalytics: ["GA4", "Google Analytics"],
};

// Tools that aren't in any single project's stack, described in words instead.
const USED_EVERYWHERE: Record<string, { lead: string; list?: string }> = {
  git: { lead: "is on", list: "every project, for version control" },
  claude: { lead: "is my daily", list: "coding assistant" },
};

/** For each sticker, the projects that list it in their stack (project pages and cards combined). */
function whereShipped(): Record<string, { lead: string; list?: string }> {
  const stacks = new Map<string, Set<string>>();
  const add = (title: string, stack: string[] = []) => {
    const set = stacks.get(title) ?? new Set<string>();
    stack.forEach((t) => set.add(t));
    stacks.set(title, set);
  };
  caseStudies.forEach((p) => add(p.title, p.stack));
  otherProjects.forEach((p) => add(p.title, p.stack));
  getAllProjects().forEach((p) => add(p.title, p.stack));

  const out: Record<string, { lead: string; list?: string }> = { ...USED_EVERYWHERE };
  for (const [key, names] of Object.entries(STACK_NAMES)) {
    const projects = [...stacks].filter(([, set]) => names.some((n) => set.has(n))).map(([title]) => title);
    if (projects.length) out[key] = { lead: "shipped in", list: projects.join(", ") };
  }
  return out;
}

export default function Skills({ index }: { index: string }) {
  return (
    <Section id="skills" nav="skills" index={index} title="Tech stack and skills">
      {/* Dotted rule under the heading */}
      <div
        aria-hidden
        className="-mt-4 mb-4 h-3 text-line"
        style={{ backgroundImage: "radial-gradient(currentColor 1px, transparent 1.5px)", backgroundSize: "8px 8px" }}
      />
      <div className="mb-10">
        <StickerBoard shipped={whereShipped()} />
      </div>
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
