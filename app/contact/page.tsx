import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import Contact from "@/components/Contact";
import CopyEmail from "@/components/CopyEmail";
import { profile } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Contact | Shaina Talisay",
  description:
    "Send Shaina a note about a project, a full time role, or anything else, and book a 30 minute call if you'd like to talk it through.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-24 pt-32 sm:px-6 sm:pt-36">
      <Reveal className="flex flex-col items-center text-center">
        <Link
          href="/"
          className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
        >
          <ArrowLeft size={14} aria-hidden />
          Back to home
        </Link>
        <h1 className="heading-3 sm:heading-1 mt-8 max-w-[760px] text-balance pb-1">
          Tell me <span className="hero-gradient">what you&rsquo;re building</span>
        </h1>
        <p className="body-3 sm:title-2 mt-4 max-w-[560px] text-pretty text-muted sm:font-normal">
          I read every message and reply with how I&rsquo;d approach it.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <p className="body-5 text-muted">
            You can also email{" "}
            <a
              href={`mailto:${profile.email}`}
              className="text-foreground underline decoration-dotted decoration-muted underline-offset-4 transition-colors duration-300 ease-out-soft hover:decoration-accent-text"
            >
              {profile.email}
            </a>
          </p>
          <CopyEmail email={profile.email} />
        </div>
      </Reveal>
      <Contact />
    </main>
  );
}
