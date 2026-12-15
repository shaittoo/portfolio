import type { ComponentType } from "react";
import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import FeaturedProject from "@/components/FeaturedProject";
import AllProjects from "@/components/AllProjects";
import CaseStudies, { hasCaseStudies } from "@/components/CaseStudies";
import Testimonials from "@/components/Testimonials";
import About from "@/components/About";
import Experience from "@/components/Experience";
import PersonSchema from "@/components/PersonSchema";
import Skills from "@/components/Skills";
import Certifications from "@/components/Certifications";
import Project82 from "@/components/Project82";
import OffTheClock from "@/components/OffTheClock";

export default function Home() {
  // One job: get a software engineering interview. Services live on /work-with-me.
  // Only what a client or recruiter decides on. The personal side lives on /about and
  // the rest of the projects on /projects, then the closing call to action (added by the layout on every page).
  const sections: [string, ComponentType<{ index: string }>][] = [
    ["featured", FeaturedProject],
    ["work", SelectedWork],
    ["all-projects", AllProjects],
    ["testimonials", Testimonials],
    ...(hasCaseStudies() ? ([["case-studies", CaseStudies]] as [string, ComponentType<{ index: string }>][]) : []),
    ["about", About],
    ["experience", Experience],
    ["certifications", Certifications],
    ["skills", Skills],
    ["off-the-clock", OffClock],
  ];

  return (
    <>
      <PersonSchema />
      <main id="main" className="flex flex-1 flex-col">
        <Hero />
        {sections.map(([key, Component], i) => (
          <Component key={key} index={String(i + 1).padStart(2, "0")} />
        ))}
      </main>
    </>
  );
}

/** Project 82 and hobbies, without a section heading. The same pair also sits on /about. */
function OffClock() {
  return (
    <section id="off-the-clock" data-nav="about" aria-label="Off the clock" className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6 sm:pb-24">
      <Project82 />
      <OffTheClock />
    </section>
  );
}
