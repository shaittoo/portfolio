import { GithubLogo, LinkedinLogo, EnvelopeSimple, FileText } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/data/portfolio";
import Reveal from "./Reveal";

const icons = { GitHub: GithubLogo, LinkedIn: LinkedinLogo } as const;

export default function Hero() {
  return (
    <section
      id="top"
      data-nav="top"
      className="mx-auto flex min-h-[90svh] w-full max-w-5xl flex-col justify-center px-4 pb-16 pt-24 sm:px-6 sm:pb-24"
    >
      <Reveal>
        <p className="caption-1 text-muted">
          {profile.role} · {profile.location}
        </p>

        <h1 className="heading-3 sm:heading-1 hero-gradient mt-4 max-w-[680px] pb-1">
          Hi, I’m Shaina.
          <br />
          I build full stack web apps.
        </h1>

        <p className="body-3 sm:title-2 mt-6 max-w-[680px] text-muted sm:font-normal">
          I work mostly in Next.js, TypeScript, and Node.js. Most recently, I spent a year as the
          only developer for a US appliance company, and I led my thesis team in building a
          blockchain election system.
        </p>
      </Reveal>

      <Reveal delay={120} className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-4">
        <a
          href={profile.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring button-md inline-flex items-center gap-2 rounded-full bg-foreground px-3 py-2 text-background transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
        >
          <FileText size={18} weight="bold" aria-hidden />
          View resume
        </a>

        <ul className="flex items-center gap-1">
          {profile.links.map((link) => {
            const Icon = icons[link.label as keyof typeof icons];
            return (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring button-sm inline-flex items-center gap-2 rounded-full px-3 py-2 text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground active:translate-y-px"
                >
                  {Icon && <Icon size={18} aria-hidden />}
                  {link.label}
                </a>
              </li>
            );
          })}
          <li>
            <a
              href={`mailto:${profile.email}`}
              className="focus-ring button-sm inline-flex items-center gap-2 rounded-full px-3 py-2 text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground active:translate-y-px"
            >
              <EnvelopeSimple size={18} aria-hidden />
              Email
            </a>
          </li>
        </ul>
      </Reveal>
    </section>
  );
}
