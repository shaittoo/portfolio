"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { offers } from "@/data/portfolio";
import OfferScene, { type SceneKind } from "./OfferScene";
import Reveal from "./Reveal";

const scenes: SceneKind[] = ["stack", "tools", "site", "ads"];
const PAPER = "#f4efe2";
const PIN = "#d64545";

/**
 * What I can do, as a dark forest-green band on the work-with-me page, told by scrolling.
 * The four kinds of work stack down the right; each animation plays as it comes into view.
 * On wide screens the four names stay pinned on the left and the one you're reading lights up.
 */
export default function Hats() {
  const [active, setActive] = useState(0);
  const blocks = useRef<(HTMLElement | null)[]>([]);

  // The name that lights up is the last block whose top has passed the middle of the screen.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let next = 0;
      blocks.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < mid) next = i;
      });
      setActive(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="services" data-nav="services" aria-labelledby="services-title" className="mt-16 w-full sm:mt-24 xl:-mx-56 xl:w-auto">
      {/* A full-width band, edge to edge. overflow: clip (not hidden) so the pinned names can stick. */}
      <div className="relative py-16 [overflow:clip] sm:py-24 xl:px-56" style={{ backgroundColor: "#16301f", color: PAPER }}>
        {/* Faint paper grain over the green. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.5) 0.6px, transparent 0.6px), radial-gradient(rgba(0,0,0,0.5) 0.6px, transparent 0.6px)",
            backgroundSize: "5px 5px, 7px 7px",
            backgroundPosition: "0 0, 2px 3px",
          }}
        />

        {/* Same width and side padding as the rest of the page, so the left edges line up. */}
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 id="services-title" className="text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl">
              What I can do
              <br />
              for you<span style={{ color: PIN }}>.</span>
            </h2>
            <p className="body-3 max-w-[360px] opacity-75">
              Four kinds of work I&rsquo;ve done for real clients and teams. Need one, or a mix? Let&rsquo;s talk.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            {/* Wide screens: the four names, pinned, with the current one lit. */}
            <div className="hidden lg:block">
              <ol className="sticky top-32 flex flex-col gap-5" aria-hidden>
                {offers.map((o, i) => {
                  const on = i === active;
                  return (
                    <li key={o.hat} className="flex items-baseline gap-3">
                      <span className="caption-4 w-6 font-mono" style={{ color: on ? PIN : "rgba(244,239,226,0.35)" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`origin-left font-semibold tracking-tight transition-[opacity,transform,font-size] duration-500 ease-out-soft ${
                          on ? "text-4xl opacity-100" : "text-2xl opacity-35"
                        }`}
                      >
                        {o.hat}
                        <span className={`transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} style={{ color: PIN }}>
                          .
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* The four kinds of work, one after another. */}
            <div className="flex flex-col gap-20 lg:gap-32 lg:pb-16">
              {offers.map((o, i) => (
                <article
                  key={o.hat}
                  ref={(el) => {
                    blocks.current[i] = el;
                  }}
                  aria-labelledby={`hat-${i}`}
                >
                  <Reveal>
                    {/* On phones the name sits above each block instead of pinned beside it. */}
                    <p className="mb-4 flex items-baseline gap-2 lg:hidden">
                      <span className="caption-4 font-mono" style={{ color: PIN }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-3xl font-semibold tracking-tight">
                        {o.hat}
                        <span style={{ color: PIN }}>.</span>
                      </span>
                    </p>
                    {/* The result animation, on paper like a photo print. It plays when it scrolls into view. */}
                    <div className="overflow-hidden rounded-2xl bg-background p-1.5 text-foreground shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)] [zoom:0.8] sm:[zoom:1]">
                      <OfferScene kind={scenes[i % scenes.length]} />
                    </div>
                  </Reveal>
                  <Reveal delay={120} className="mt-7">
                    <p className="caption-1" style={{ color: PIN }}>
                      {o.need}
                    </p>
                    <h3 id={`hat-${i}`} className="mt-1 text-2xl font-semibold tracking-tight">
                      {o.title}
                    </h3>
                    <p className="body-3 mt-3 opacity-75">{o.pitch}</p>
                    <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                      {o.includes.map((item) => (
                        <li key={item} className="body-5 flex items-start gap-2">
                          <Check size={16} weight="bold" aria-hidden className="mt-1 shrink-0" style={{ color: PIN }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 rounded-xl bg-white/[0.06] p-4">
                      <span className="caption-4 block uppercase tracking-wider opacity-60">Result from {o.proofSource}</span>
                      <span className="body-4 mt-1 block">{o.proof}</span>
                    </p>
                  </Reveal>
                </article>
              ))}

              <Reveal className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="focus-ring button-md group/btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-white transition-transform duration-300 ease-out-soft hover:-translate-y-0.5 active:scale-[0.98]"
                  style={{ backgroundColor: PIN }}
                >
                  Let&rsquo;s talk
                  <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 ease-out-soft group-hover/btn:translate-x-0.5" />
                </Link>
                <Link
                  href="#packages"
                  className="focus-ring button-md inline-flex items-center rounded-full border border-white/30 px-5 py-2.5 transition-colors duration-300 ease-out-soft hover:bg-white/10"
                >
                  Packages and prices
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
