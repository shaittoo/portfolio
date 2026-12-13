import Image from "next/image";
import { about } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import WordReveal from "./WordReveal";
import Project82 from "./Project82";
import OffTheClock from "./OffTheClock";
import GitHubActivity from "./GitHubActivity";

export default function About({ index }: { index: string }) {
  return (
    <Section id="about" fill nav="about" index={index} title="About">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
        {/* Left: who I am, then the GitHub graph */}
        <div className="min-w-0">
          <WordReveal text={about.statement} className="heading-5 sm:heading-4 max-w-[620px]" />
          <Reveal className="mt-6 flex max-w-[620px] flex-col gap-4">
            {about.paragraphs.map((p) => (
              <p key={p} className="body-4 text-muted">
                {p}
              </p>
            ))}
          </Reveal>
          <GitHubActivity />
        </div>

        {/* Right: photo and quick facts */}
        <Reveal delay={100} className="flex min-w-0 flex-col">
          {/* On laptops the photo fills whatever height is left, so the facts below it line up
              with the bottom of the GitHub graph on the left. On phones it keeps a 4:5 shape. */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-surface lg:aspect-auto lg:min-h-[260px] lg:flex-1">
            <Image
              src={about.photo}
              alt={about.photoAlt}
              fill
              sizes="(min-width: 1024px) 380px, 100vw"
              className="object-cover object-[50%_45%]"
            />
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <dt className="caption-1 text-muted">Location</dt>
              <dd className="body-5 mt-1">{about.location}</dd>
            </div>
            <div>
              <dt className="caption-1 text-muted">Currently</dt>
              <dd className="body-5 mt-1">{about.status}</dd>
            </div>
            <div className="col-span-2">
              <dt className="caption-1 text-muted">Education</dt>
              <dd className="body-5 mt-1">{about.educationLine}</dd>
            </div>
          </dl>
        </Reveal>
      </div>

      <Project82 />
      <OffTheClock />
    </Section>
  );
}
