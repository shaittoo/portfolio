"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { offers } from "@/data/portfolio";
import OfferScene, { type SceneKind } from "./OfferScene";
import Reveal from "./Reveal";

const scenes: SceneKind[] = ["stack", "tools", "site", "ads"];
const PAPER = "#f4efe2";
const PIN = "#d64545";

/**
 * What I can do, as one dark forest-green band on the work-with-me page: four kinds of work you
 * can pick, and the picked one opens below with what you get and a real result.
 */
export default function Hats() {
  const [picked, setPicked] = useState(0);
  const offer = offers[picked];

  return (
    <section id="services" data-nav="services" aria-labelledby="services-title" className="w-full xl:-mx-56 xl:w-auto">
      {/* A full-width band, edge to edge (it reaches past the page padding kept for the sidebar on wide screens). The content inside stays centered. */}
      <div
        className="relative overflow-hidden px-5 py-16 sm:px-10 sm:py-24"
        style={{ backgroundColor: "#16301f", color: PAPER }}
      >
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

        <div className="relative mx-auto max-w-6xl">
          <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 id="services-title" className="text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl">
              What I can do
              <br />
              for you<span style={{ color: PIN }}>.</span>
            </h2>
            <p className="body-3 max-w-[360px] opacity-75">
              Four kinds of work I&rsquo;ve done for real clients and teams. Pick the one you need, or a mix.
            </p>
          </Reveal>

          {/* The four hats. Picking one opens its details below. */}
          <div role="tablist" aria-label="What I can do" className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {offers.map((o, i) => {
              const on = i === picked;
              return (
                <button
                  key={o.hat}
                  type="button"
                  role="tab"
                  id={`hat-${i}`}
                  aria-selected={on}
                  aria-controls="hat-panel"
                  onClick={() => setPicked(i)}
                  className={`group focus-ring relative flex flex-col rounded-2xl p-2 text-left transition-[transform,background-color,box-shadow] duration-300 ease-out-soft hover:-translate-y-1 ${
                    on ? "bg-white/10 shadow-[0_0_0_2px_#d64545]" : "bg-white/[0.04] hover:bg-white/[0.08]"
                  }`}
                >
                  {/* The result animation, on paper like a photo print. */}
                  {/* zoom gives the animation the room it was drawn for, then shrinks it to fit four across. */}
                  <span className="pointer-events-none block overflow-hidden rounded-xl bg-background text-foreground [zoom:0.55] sm:[zoom:0.8] lg:[zoom:0.68]">
                    <OfferScene kind={scenes[i % scenes.length]} />
                  </span>
                  <span className="px-2 pb-2 pt-4">
                    <span className="flex items-baseline gap-2">
                      <span className="caption-4 font-mono" style={{ color: PIN }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-lg font-semibold tracking-tight sm:text-xl">{o.hat}</span>
                    </span>
                    <span className="caption-2 mt-1 block opacity-60">{o.hatLine}</span>
                  </span>
                  {/* "Pick me" on hover, "Picked" once chosen. */}
                  <span
                    aria-hidden
                    className={`caption-4 absolute right-4 top-4 rounded-full px-2.5 py-1 transition-opacity duration-200 ${
                      on ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                    style={{ backgroundColor: on ? PIN : PAPER, color: on ? "#fff" : "#16301f" }}
                  >
                    {on ? "Picked" : "Pick me"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* The picked hat. */}
          <div
            id="hat-panel"
            role="tabpanel"
            aria-labelledby={`hat-${picked}`}
            key={offer.hat}
            className="mt-12 grid gap-8 border-t border-white/15 pt-10 motion-safe:animate-[log-in_420ms_cubic-bezier(0.22,1,0.36,1)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14"
          >
            <div>
              <p className="text-5xl font-semibold leading-none tracking-tight sm:text-6xl">
                {offer.hat}
                <span style={{ color: PIN }}>.</span>
              </p>
              <p className="caption-2 mt-3 opacity-60">{offer.hatLine}</p>
            </div>
            <div>
              <p className="caption-1" style={{ color: PIN }}>
                {offer.need}
              </p>
              <p className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{offer.title}</p>
              <p className="body-3 mt-3 opacity-75">{offer.pitch}</p>
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {offer.includes.map((item) => (
                  <li key={item} className="body-5 flex items-start gap-2">
                    <Check size={16} weight="bold" aria-hidden className="mt-1 shrink-0" style={{ color: PIN }} />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-6 rounded-xl bg-white/[0.06] p-4">
                <span className="caption-4 block uppercase tracking-wider opacity-60">Result from {offer.proofSource}</span>
                <span className="body-4 mt-1 block">{offer.proof}</span>
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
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
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
