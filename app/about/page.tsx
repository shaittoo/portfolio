import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import Project82 from "@/components/Project82";
import OffTheClock from "@/components/OffTheClock";
import Leadership from "@/components/Leadership";
import Certifications from "@/components/Certifications";
import Skills from "@/components/Skills";
import { about } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "About | Shaina Talisay",
  description:
    "More about Shaina Talisay: her Project 82 travels, life off the clock, skills, leadership, and certifications.",
  alternates: { canonical: "/about" },
};

/** The personal side: travels, hobbies, skills, leadership, and learning. The homepage keeps the short version. */
export default function AboutPage() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-5xl px-4 pt-32 sm:px-6 sm:pt-36">
        <Reveal>
          <Link
            href="/#about"
            className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
          >
            <ArrowLeft size={14} aria-hidden />
            Back to home
          </Link>
          <h1 className="heading-3 sm:heading-2 mt-6 max-w-[760px] text-balance">About me</h1>
          <p className="body-3 sm:title-2 mt-5 max-w-[680px] text-pretty text-muted sm:font-normal">{about.statement}</p>
        </Reveal>
      </div>

      {/* Project 82 and hobbies, without a section heading. */}
      <section id="off-the-clock" data-nav="about" aria-label="Off the clock" className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <Project82 />
        <OffTheClock />
      </section>


      <Skills index="" />
      <Leadership index="" />
      <Certifications index="" />
    </main>
  );
}
