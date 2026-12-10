"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { profile } from "@/data/portfolio";
import ThemeToggle from "./ThemeToggle";
import SoundToggle from "./SoundToggle";
import Sidebar from "./Sidebar";

// Hash links are prefixed with "/" so they also work from /creative and case study pages.
const items = [
  { id: "services", label: "What I can do", href: "/#services" },
  { id: "work-with-me", label: "Work with me", href: "/work-with-me" },
  { id: "work", label: "Projects", href: "/#work" },
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "about", label: "About", href: "/#about" },
  { id: "creative", label: "Creative", href: "/creative" },
  { id: "gear", label: "Gear", href: "/gear" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

const linkBase =
  "focus-ring rounded-full px-3 py-2 transition-colors duration-300 ease-out-soft";

export default function Nav({ hasCaseStudies = false }: { hasCaseStudies?: boolean }) {
  const [current, setCurrent] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Scroll spy: every section carries data-nav with the item it belongs to.
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-nav]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(entry.target.getAttribute("data-nav"));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
    <Sidebar current={current} hasCaseStudies={hasCaseStudies} />
    {/* Below 1280px the top bar is used; wider screens get the sidebar. */}
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4 xl:hidden">
      <nav
        aria-label="Main"
        className="relative z-10 flex w-full items-center justify-between gap-2 rounded-full border border-line bg-background/70 p-2 backdrop-blur-md sm:w-auto sm:justify-center"
      >
        <Link
          href="/#top"
          className={`${linkBase} title-4 inline-flex items-center gap-2 hover:bg-surface`}
          onClick={() => setOpen(false)}
        >
          {/* ST monogram. Black artwork, flipped to white in dark mode. */}
          <Image src="/logo.svg" alt="" width={24} height={24} priority unoptimized className="size-6 dark:invert" />
          {profile.name}
        </Link>

        {/* Too many links to fit in the bar below 1280px, so they live in the menu panel there. */}
        <ul className="hidden items-center gap-1">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={current === item.id ? "location" : undefined}
                className={`${linkBase} title-4 ${
                  current === item.id ? "bg-accent/10 text-accent-text" : "text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <SoundToggle />
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring button-sm hidden rounded-full bg-accent px-3 py-2 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98] sm:inline-block"
          >
            Resume
          </a>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="focus-ring relative size-10 rounded-full transition-colors duration-300 ease-out-soft hover:bg-surface"
          >
            <span
              className={`absolute left-3 top-1/2 h-0.5 w-4 rounded-full bg-foreground transition-transform duration-500 ease-out-soft ${
                open ? "rotate-45" : "-translate-y-1"
              }`}
            />
            <span
              className={`absolute left-3 top-1/2 h-0.5 w-4 rounded-full bg-foreground transition-transform duration-500 ease-out-soft ${
                open ? "-rotate-45" : "translate-y-1"
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile panel: full height, strong blur, staggered link entrance. */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`fixed inset-0 bg-background/90 backdrop-blur-xl transition-opacity duration-500 ease-out-soft ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex h-full flex-col justify-center gap-2 px-6">
          {[...items, { id: "resume", label: "Resume", href: profile.resume }].map((item, i) => {
            const isResume = item.id === "resume";
            const Comp = isResume ? "a" : Link;
            return (
              <li
                key={item.id}
                style={{ transitionDelay: open ? `${Math.min(i * 60, 400)}ms` : "0ms" }}
                className={`transition-[opacity,transform] duration-500 ease-out-soft motion-reduce:translate-y-0 ${
                  open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                }`}
              >
                <Comp
                  href={item.href}
                  {...(isResume ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  aria-current={current === item.id ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  className={`focus-ring heading-4 block rounded-lg py-2 ${
                    current === item.id ? "text-foreground" : "text-muted"
                  }`}
                >
                  {item.label}
                </Comp>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
    </>
  );
}
