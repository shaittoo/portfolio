"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Code,
  EnvelopeSimple,
  FileText,
  FolderSimple,
  Handshake,
  Laptop,
  Notebook,
  PaintBrush,
  User,
  type Icon,
} from "@phosphor-icons/react";
import { profile } from "@/data/portfolio";
import ThemeToggle from "./ThemeToggle";
import SoundToggle from "./SoundToggle";

type Item = { id: string; label: string; href: string; icon: Icon; external?: boolean };

// Labels are collapsed to zero width and slide out, one after another, while any link
// in the menu is hovered or focused. Nothing is drawn behind them: no panel, no shadow.
const label =
  "overflow-hidden whitespace-nowrap max-w-0 -translate-x-1 opacity-0 transition-[max-width,opacity,transform] duration-300 ease-out-soft motion-reduce:transition-none group-has-[a:hover]/menu:max-w-48 group-has-[a:hover]/menu:translate-x-0 group-has-[a:hover]/menu:opacity-100 group-has-[button:hover]/menu:max-w-48 group-has-[button:hover]/menu:translate-x-0 group-has-[button:hover]/menu:opacity-100 group-focus-within/menu:max-w-48 group-focus-within/menu:translate-x-0 group-focus-within/menu:opacity-100";

/**
 * Desktop navigation: a transparent column with the logo in the top-left corner and
 * icon links centered vertically. The page leaves this column empty, so labels never cover content.
 */
export default function Sidebar({ current, hasCaseStudies }: { current: string | null; hasCaseStudies: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  // The name next to the logo grows in once the visitor scrolls past the hero.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const showName = scrolled || pathname !== "/";

  const primary: Item[] = [
    { id: "work", label: "Projects", href: "/#work", icon: FolderSimple },
    { id: "work-with-me", label: "Work with me", href: "/work-with-me", icon: Handshake },
    { id: "experience", label: "Experience", href: "/#experience", icon: Briefcase },
    { id: "skills", label: "Skills", href: "/about#skills", icon: Code },
    { id: "about", label: "About me", href: "/about", icon: User },
    { id: "contact", label: "Contact", href: "/contact", icon: EnvelopeSimple },
  ];
  const secondary: Item[] = [
    ...(hasCaseStudies ? [{ id: "case-studies", label: "Case studies", href: "/case-studies", icon: Notebook }] : []),
    { id: "creative", label: "Creative", href: "/creative", icon: PaintBrush },
    { id: "gear", label: "Gear", href: "/gear", icon: Laptop },
    { id: "resume", label: "Resume", href: "/resume", icon: FileText },
  ];

  // On other pages, highlight by route instead of by scroll position.
  const active =
    pathname === "/"
      ? current
      : pathname.startsWith("/case-studies")
        ? "case-studies"
        : pathname.startsWith("/creative")
          ? "creative"
          : pathname.startsWith("/gear")
            ? "gear"
          : pathname.startsWith("/work-with-me")
            ? "work-with-me"
          : pathname.startsWith("/contact")
            ? "contact"
          : pathname.startsWith("/about")
            ? "about"
          : pathname.startsWith("/projects")
            ? "work"
            : null;

  const all = [...primary, ...secondary];

  function renderLink(item: Item) {
    const on = active === item.id;
    const Icon = item.icon;
    const order = all.indexOf(item);
    const className = `focus-ring group/link flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-[color,transform] duration-200 ease-out-soft hover:translate-x-0.5 motion-reduce:hover:translate-x-0 ${
      on ? "text-accent-text" : "text-muted hover:text-accent-text"
    }`;
    const inner = (
      <>
        <Icon
          size={18}
          weight={on ? "fill" : "regular"}
          aria-hidden
          className="shrink-0 transition-transform duration-200 group-hover/link:scale-115 group-focus-visible/link:scale-115 motion-reduce:transition-none"
        />
        <span className={label} style={{ transitionDelay: `${order * 30}ms` }}>
          {item.label}
        </span>
      </>
    );
    return (
      <li key={item.id}>
        {item.external ? (
          <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
            {inner}
          </a>
        ) : (
          <Link href={item.href} aria-current={on ? "location" : undefined} className={className}>
            {inner}
          </Link>
        )}
      </li>
    );
  }

  // The empty parts of the sidebar let clicks through, so the hero map under it still works.
  return (
    <aside className="pointer-events-none fixed inset-y-0 left-0 z-50 hidden w-56 flex-col px-6 py-7 xl:flex">
      <Link
        href="/#top"
        aria-label={`${profile.name}, back to top`}
        className="focus-ring pointer-events-auto -m-1.5 flex w-fit items-center gap-2 rounded-full bg-background/85 p-1.5 backdrop-blur transition-colors duration-300 hover:text-accent-text"
      >
        <Image src="/logo.svg" alt="" width={28} height={28} priority unoptimized className="size-7 shrink-0 dark:invert" />
        <span
          className={`grid text-xs font-semibold transition-[grid-template-columns,opacity] duration-500 ease-out-soft motion-reduce:transition-none ${
            showName ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0"
          }`}
        >
          <span className="overflow-hidden whitespace-nowrap">{profile.name}</span>
        </span>
      </Link>

      <div className="group/menu flex min-h-0 flex-1 flex-col justify-center">
        {/* A soft backing so the menu stays readable over the dark and scenic sections. */}
        <nav aria-label="Main" className="pointer-events-auto -ml-1.5 w-fit rounded-2xl bg-background/85 p-1.5 backdrop-blur">
          <ul className="flex flex-col gap-0.5">{primary.map(renderLink)}</ul>
          <hr className="my-3 ml-2 w-5 border-line transition-[width] duration-300 ease-out-soft group-has-[a:hover]/menu:w-[calc(100%-1.5rem)] group-focus-within/menu:w-[calc(100%-1.5rem)]" />
          <ul className="flex flex-col gap-0.5">{secondary.map(renderLink)}</ul>
        </nav>
      </div>

      <div className="pointer-events-auto -ml-1.5 flex w-fit items-center rounded-full bg-background/85 px-1 backdrop-blur">
        <ThemeToggle className="-ml-1.5 size-9 shrink-0" />
        <SoundToggle className="size-9 shrink-0" />
      </div>
    </aside>
  );
}
