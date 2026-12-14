import type { ComponentType } from "react";
import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import FeaturedProject from "@/components/FeaturedProject";
import CaseStudies, { hasCaseStudies } from "@/components/CaseStudies";
import Testimonials from "@/components/Testimonials";
import About from "@/components/About";
import Experience from "@/components/Experience";
import PersonSchema from "@/components/PersonSchema";

export default function Home() {
  // One job: get a software engineering interview. Services live on /work-with-me, skills on /about.
  // Only what a client or recruiter decides on. The personal side lives on /about and
  // the rest of the projects on /projects, then the closing call to action (added by the layout on every page).
  const sections: [string, ComponentType<{ index: string }>][] = [
    ["featured", FeaturedProject],
    ["work", SelectedWork],
    ["testimonials", Testimonials],
    ...(hasCaseStudies() ? ([["case-studies", CaseStudies]] as [string, ComponentType<{ index: string }>][]) : []),
    ["about", About],
    ["experience", Experience],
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
