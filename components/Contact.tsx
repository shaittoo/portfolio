import { GithubLogo, LinkedinLogo, InstagramLogo } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/data/portfolio";
import Reveal from "./Reveal";
import LetterForm from "./LetterForm";

const icons = { GitHub: GithubLogo, LinkedIn: LinkedinLogo, Instagram: InstagramLogo } as const;

/** The body of the /contact page: the letter form, then socials for people who prefer those. */
export default function Contact() {
  return (
    <>
      <Reveal>
        <LetterForm />
      </Reveal>

      <Reveal className="mx-auto mt-8 flex w-full max-w-[640px] flex-col items-center gap-3 text-center">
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
