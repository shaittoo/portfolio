import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import Leadership from "@/components/Leadership";
import { about } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "About | Shaina Talisay",
  description:
    "More about Shaina Talisay: her story and her leadership roles in student organizations and sports.",
  alternates: { canonical: "/about" },
};

/** The longer story and leadership. Travels, hobbies, skills and learning live on the homepage, so they aren't repeated here. */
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

      <Leadership index="" />
    </main>
  );
}
