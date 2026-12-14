import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import OtherProjects from "@/components/OtherProjects";
import DesignWork from "@/components/DesignWork";

export const metadata: Metadata = {
  title: "Projects | Shaina Talisay",
  description: "More projects by Shaina Talisay, plus design work and prototypes.",
  alternates: { canonical: "/projects" },
};

/** Everything beyond the selected work on the homepage. */
export default function ProjectsPage() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-5xl px-4 pt-32 sm:px-6 sm:pt-36">
        <Reveal>
          <Link
            href="/#work"
            className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
          >
            <ArrowLeft size={14} aria-hidden />
            Back to selected work
          </Link>
          <h1 className="heading-3 sm:heading-2 mt-6 max-w-[760px] text-balance">Projects</h1>
          <p className="body-3 sm:title-2 mt-5 max-w-[680px] text-pretty text-muted sm:font-normal">
            The rest of what I&rsquo;ve built, plus design work and prototypes.
          </p>
        </Reveal>
      </div>
      <OtherProjects index="" />
      <DesignWork index="" />
    </main>
  );
}
