import type { ComponentType } from "react";
import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import CaseStudies, { hasCaseStudies } from "@/components/CaseStudies";
import Offers from "@/components/Offers";
import Process from "@/components/Process";
import Testimonials from "@/components/Testimonials";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import OtherProjects from "@/components/OtherProjects";
import DesignWork from "@/components/DesignWork";
import Leadership from "@/components/Leadership";
import Certifications from "@/components/Certifications";
import Contact from "@/components/Contact";
import { Heart } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/data/portfolio";
import VisitorStats from "@/components/VisitorStats";
import Year from "@/components/Year";
import PixelIntro from "@/components/PixelIntro";
import PersonSchema from "@/components/PersonSchema";

export default function Home() {
  // Pitch first (what you can do for them, proof, how you work), then the full detail
  // for readers who want it, then contact.
  const sections: [string, ComponentType<{ index: string }>][] = [
    ["services", Offers],
    ["work", SelectedWork],
    ["testimonials", Testimonials],
    ...(hasCaseStudies() ? ([["case-studies", CaseStudies]] as [string, ComponentType<{ index: string }>][]) : []),
    ["process", Process],
    ["about", About],
    ["experience", Experience],
    ["skills", Skills],
    ["projects", OtherProjects],
    ["design", DesignWork],
    ["leadership", Leadership],
    ["learning", Certifications],
    ["contact", Contact],
  ];

  return (
    <>
      <PersonSchema />
      <PixelIntro />
      <main id="main" className="flex flex-1 flex-col">
        <Hero />
        {sections.map(([key, Component], i) => (
          <Component key={key} index={String(i + 1).padStart(2, "0")} />
        ))}
      </main>
      <footer className="mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6">
        <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="caption-1 inline-flex flex-wrap items-center gap-1.5 text-muted">
            © <Year /> {profile.name}. Designed and built by yours truly
            <Heart size={13} weight="fill" aria-label="with love" className="text-accent-text" />
          </p>
          <VisitorStats />
        </div>
      </footer>
    </>
  );
}
