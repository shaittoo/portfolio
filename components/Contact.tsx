import { GithubLogo, LinkedinLogo, InstagramLogo } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/data/portfolio";
import Reveal from "./Reveal";
import CopyEmail from "./CopyEmail";
import LetterForm from "./LetterForm";

const icons = { GitHub: GithubLogo, LinkedIn: LinkedinLogo, Instagram: InstagramLogo } as const;

/** The body of the /contact page: the letter form, then email and socials for people who prefer those. */
export default function Contact() {
  return (
    <>
      <Reveal>
        <LetterForm />
      </Reveal>

      <Reveal className="mx-auto mt-8 flex w-full max-w-[640px] flex-col items-center gap-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <p className="body-5 text-muted">
            Or email me at{" "}
            <a
              href={`mailto:${profile.email}`}
              className="text-foreground underline decoration-line underline-offset-4 transition-colors duration-300 ease-out-soft hover:decoration-accent-text"
            >
              {profile.email}
            </a>
          </p>
          <CopyEmail email={profile.email} />
        </div>
        <ul className="flex flex-wrap justify-center gap-1">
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
    </>
  );
}
