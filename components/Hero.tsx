import Link from "next/link";
import { ArrowRight, GithubLogo, LinkedinLogo, FileText } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/data/portfolio";
import Reveal from "./Reveal";
import CarWindow from "./CarWindow";

const icons = { GitHub: GithubLogo, LinkedIn: LinkedinLogo } as const;

export default function Hero() {
  return (
    <section id="top" data-nav="top" className="w-full pb-16 sm:pb-24">
      {/* A road trip through Project 82 provinces, seen from the passenger seat. Nearly edge to edge. */}
      {/* No fade in: the window is the first thing people see, and it plays its own opening. */}
      <div className="px-2 sm:px-4 xl:-mx-44">
        <CarWindow
          overlay={
            <>
                {/* Where you work from. The role is on the portrait tag and in the line below. */}
                <p className="caption-1 text-muted">
                  {profile.location} <span aria-hidden>/</span> {profile.availability}
                </p>

                <h1 className="mt-2 max-w-[760px] pb-1">
                  {/* The one place the road trip shows up in words. */}
                  <span className="heading-5 sm:heading-4 block">Hi, I’m Shaina.</span>
                  <span className="heading-4 sm:heading-3 mt-1 block text-balance text-muted">
                    A <span className="text-foreground">full stack developer</span> along for the ride, from first commit
                    to real users.
                  </span>
                </h1>
            </>
          }
        />
      </div>
      {/* Same width and left edge as the greeting on the window, so the text lines up. */}
      <div className="mt-6 px-2 sm:px-4 xl:-mx-44">
      <div className="px-2 sm:px-[7%]">
      <Reveal>
        <p className="body-3 sm:title-2 max-w-[720px] text-pretty text-muted sm:font-normal">
          At my last role I was the only developer for a US home services company. I rebuilt their
          website from scratch, built the product catalog and admin page their staff use, and fixed
          the bugs that kept pages out of Google.
        </p>
      </Reveal>

      <Reveal delay={120} className="mt-8">
        <p className="body-5 text-foreground">Looking for a full time software engineering role. Also open to freelance projects.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            href="/contact"
            className="focus-ring button-md group inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
          >
            Let&rsquo;s talk
            <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/resume"
            className="focus-ring button-md inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 transition-colors duration-300 ease-out-soft hover:bg-surface"
          >
            <FileText size={18} aria-hidden />
            Resume
          </Link>
          {/* GitHub and LinkedIn as small icons; Instagram stays on the contact page. */}
          <ul className="ml-1 flex items-center gap-1">
            {profile.links
              .filter((link) => link.label in icons)
              .map((link) => {
                const Icon = icons[link.label as keyof typeof icons];
                return (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      title={link.label}
                      className="focus-ring inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground active:translate-y-px"
                    >
                      <Icon size={20} aria-hidden />
                    </a>
                  </li>
                );
              })}
          </ul>
        </div>
      </Reveal>
      </div>
      </div>
    </section>
  );
}
