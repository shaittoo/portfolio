import Image from "next/image";
import { GithubLogo, LinkedinLogo, InstagramLogo, EnvelopeSimple, FileText } from "@phosphor-icons/react/dist/ssr";
import { profile, heroTitles } from "@/data/portfolio";
import RotatingTitle from "./RotatingTitle";
import HeroDots from "./HeroDots";
import Reveal from "./Reveal";
import IdBadge from "./IdBadge";

const icons = { GitHub: GithubLogo, LinkedIn: LinkedinLogo, Instagram: InstagramLogo } as const;

export default function Hero() {
  return (
    <section
      id="top"
      data-nav="top"
      className="mx-auto grid min-h-[90svh] w-full max-w-5xl items-center gap-12 px-4 pb-16 pt-24 sm:px-6 sm:pb-24 md:grid-cols-[1fr_auto]"
    >
      {/* Dot grid behind the top of the page; dots near the cursor drift away and turn green. */}
      <HeroDots />
      {/* Badge hangs from the top of the page; on phones it sits above the text. */}
      <div className="-mt-24 md:order-last md:self-start">
        <IdBadge />
      </div>
      <div>
      <Reveal>
        {/* Sleeping pixel cat napping on top of the title line. */}
        <Image
          src="/cat-sleeping.webp"
          alt=""
          width={56}
          height={44}
          unoptimized
          priority
          className="mb-1 h-11 w-14 [image-rendering:pixelated]"
        />
        {/* The role lives in the rotating headline now, so this line only says where you work from. */}
        <p className="caption-1 text-muted">
          {profile.location} <span aria-hidden>/</span> {profile.availability}
        </p>

        <h1 className="heading-3 sm:heading-1 mt-4 max-w-[680px] pb-1">
          {/* Screen readers and search engines get one plain sentence; the animation is visual only. */}
          <span className="sr-only">Hi, I’m Shaina, a {heroTitles[0].toLowerCase()}.</span>
          <span aria-hidden className="hero-gradient">
            Hi, I’m Shaina.
          </span>
          <br />
          <RotatingTitle titles={heroTitles} className="hero-gradient pb-1" />
        </h1>

        <p className="body-3 sm:title-2 mt-6 max-w-[680px] text-muted sm:font-normal">
          I build full-stack web apps and the tools teams rely on every day, then make sure you can
          measure whether they&rsquo;re working. Most recently, I was the only developer for a US home
          services company.
        </p>
      </Reveal>

      <Reveal delay={120} className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-4">
        <a
          href={`mailto:${profile.email}?subject=${encodeURIComponent("Let's talk")}`}
          className="focus-ring button-md inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
        >
          <EnvelopeSimple size={18} weight="bold" aria-hidden />
          Let&rsquo;s talk
        </a>
        <a
          href={profile.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring button-md inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 transition-colors duration-300 ease-out-soft hover:bg-surface"
        >
          <FileText size={18} aria-hidden />
          Resume
        </a>

        <ul className="flex flex-wrap items-center gap-1">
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
      </div>
    </section>
  );
}
