import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import OtherProjects from "@/components/OtherProjects";
import DesignWork from "@/components/DesignWork";
import Experience from "@/components/Experience";
import Certifications from "@/components/Certifications";
import Leadership from "@/components/Leadership";
import Skills from "@/components/Skills";
import About from "@/components/About";
import Contact from "@/components/Contact";
import { profile } from "@/data/portfolio";

export default function Home() {
  return (
    <>
      <main id="main" className="flex flex-1 flex-col">
        <Hero />
        <SelectedWork />
        <OtherProjects />
        <DesignWork />
        <Experience />
        <Certifications />
        <Leadership />
        <Skills />
        <About />
        <Contact />
      </main>
      <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
        <p className="caption-2 text-muted">{profile.name}</p>
        <a
          href="#top"
          className="focus-ring caption-1 rounded-full px-3 py-2 text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground"
        >
          Back to top
        </a>
      </footer>
    </>
  );
}
