import { EnvelopeSimple, GithubLogo, LinkedinLogo, InstagramLogo } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import CopyEmail from "./CopyEmail";
import BookCall from "./BookCall";

const icons = { GitHub: GithubLogo, LinkedIn: LinkedinLogo, Instagram: InstagramLogo } as const;

export default function Contact({ index }: { index: string }) {
  return (
    <Section id="contact" nav="contact" index={index} title="Let's work together">
      <Reveal className="rounded-3xl border border-line p-6 sm:p-12">
        <p className="heading-5 sm:heading-4 max-w-[680px]">Tell me what you&rsquo;re building or trying to fix.</p>
        <p className="body-3 mt-3 max-w-[680px] text-muted">
          A few lines about your team or business and what you need is enough. I&rsquo;ll reply with
          how I&rsquo;d approach it.
        </p>
        <p className="body-5 mt-4 font-mono text-muted">{profile.email}</p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${profile.email}`}
            className="focus-ring button-md inline-flex items-center gap-2 rounded-full bg-accent px-3 py-2 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
          >
            <EnvelopeSimple size={18} weight="bold" aria-hidden />
            Send an email
          </a>
          <CopyEmail email={profile.email} />
        </div>

        <ul className="mt-8 flex flex-wrap gap-1">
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
        </ul>
      </Reveal>
      <BookCall />
    </Section>
  );
}
