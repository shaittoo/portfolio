import { about } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import WordReveal from "./WordReveal";
import IdBadge from "./IdBadge";
import GitHubActivity from "./GitHubActivity";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

export default function About({ index }: { index: string }) {
  return (
    <Section id="about" fill nav="about" index={index} title="About">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
        {/* Left: who I am, quick facts, and a way to read more. */}
        <div className="min-w-0 lg:pt-6">
          <WordReveal text={about.statement} className="heading-4 sm:heading-3 max-w-[720px]" />
          <Reveal className="mt-8 flex max-w-[680px] flex-col gap-5">
            {about.paragraphs.map((p) => (
              <p key={p} className="body-3 text-muted">
                {p}
              </p>
            ))}
            <Link
              href="/about"
              className="focus-ring button-md group mt-2 inline-flex w-fit items-center gap-1.5 rounded-full text-accent-text underline decoration-accent-text/40 underline-offset-4 transition-colors duration-300 ease-out-soft hover:decoration-accent-text"
            >
              More about me
              <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
          {/* What I've been building lately, from GitHub: small, under the text. */}
          <div className="max-w-[560px]">
            <GitHubActivity />
          </div>
        </div>

        {/* Right: the hanging ID badge with my photo. Swing it, or tap to flip it over. */}
        {/* Pulled up on laptops so the lanyard hangs from beside the section title. */}
        <Reveal delay={100} className="flex min-w-0 justify-center lg:-mt-40">
          <IdBadge />
        </Reveal>
      </div>
    </Section>
  );
}
