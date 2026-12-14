import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import Contact from "@/components/Contact";

export const metadata: Metadata = {
  title: "Contact | Shaina Talisay",
  description:
    "Send Shaina a note about a project, a full time role, or anything else, and book a 30 minute call if you'd like to talk it through.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-24 pt-32 sm:px-6 sm:pt-36">
      <Reveal className="flex justify-center">
        <Link
          href="/"
          className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
        >
          <ArrowLeft size={14} aria-hidden />
          Back to home
        </Link>
        {/* The letter speaks for itself; this heading is for screen readers and search engines. */}
        <h1 className="sr-only">Contact Shaina Talisay</h1>
      </Reveal>
      <Contact />
    </main>
  );
}
