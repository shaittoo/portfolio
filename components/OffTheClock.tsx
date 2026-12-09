"use client";

import { useCallback, useState } from "react";
import { EnvelopeSimple, GameController } from "@phosphor-icons/react";
import SideQuestGame from "./SideQuestGame";
import { profile } from "@/data/portfolio";
import Reveal from "./Reveal";

/*
 * One pixel me on a little stage. Hovering a hobby (or tapping it on a phone) swaps the sprite
 * to that hobby; with nothing picked, she waves. Clicking a hobby keeps it on after the mouse leaves.
 * Sprite sheets live in public/sprites: frames side by side, 24 x 24 px each, drawn 5x bigger here.
 * Reduced motion shows the first frame only.
 */
const SCALE = 5;
const FRAME = 24 * SCALE;

type Hobby = { label: string; sprite: string; frames: 4 | 6; caption: string };

const idle: Hobby = { label: "Hi", sprite: "/sprites/hobby-idle.png", frames: 4, caption: "Pick a hobby" };

const hobbies: Hobby[] = [
  { label: "Singing", sprite: "/sprites/hobby-singing.png", frames: 4, caption: "Singing" },
  { label: "Softball", sprite: "/sprites/hobby-softball.png", frames: 4, caption: "Softball (team captain)" },
  { label: "Volleyball", sprite: "/sprites/hobby-volleyball.png", frames: 4, caption: "Volleyball" },
  { label: "Pickleball", sprite: "/sprites/hobby-pickleball.png", frames: 4, caption: "Pickleball" },
  { label: "Badminton", sprite: "/sprites/hobby-badminton.png", frames: 4, caption: "Badminton" },
  { label: "Basketball", sprite: "/sprites/hobby-basketball.png", frames: 4, caption: "Basketball" },
  { label: "Hiking", sprite: "/sprites/hobby-hiking.png", frames: 6, caption: "Hiking" },
  { label: "Running", sprite: "/sprites/hobby-running.png", frames: 6, caption: "Running" },
  { label: "Movies", sprite: "/sprites/hobby-movies.png", frames: 4, caption: "Watching movies and films" },
];

// Tailwind only sees class names written out in full, so both frame counts are spelled out.
const play = {
  4: "motion-safe:animate-[sprite-slide_0.8s_steps(4)_infinite]",
  6: "motion-safe:animate-[sprite-slide_0.7s_steps(6)_infinite]",
};

export default function OffTheClock() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const exitGame = useCallback(() => setPlaying(false), []);
  const current = hovered ?? picked;
  const shown = current === null ? idle : hobbies[current];

  return (
    <div className="mt-16">
      <Reveal>
        <h3 className="heading-5">When I&rsquo;m not coding</h3>
        <p className="body-3 mt-3 max-w-[560px] text-muted">
          I sing, I play just about any sport with a ball, I hike and run, and I never say no to a good film. Hover over or tap a hobby to see pixel
          me in action.
        </p>
      </Reveal>

      <Reveal className="mt-8 rounded-3xl border border-line p-4 sm:p-6">
        <ul className="flex flex-wrap gap-2" onMouseLeave={() => setHovered(null)}>
          {hobbies.map((h, i) => {
            const on = current === i;
            return (
              <li key={h.label}>
                <button
                  type="button"
                  aria-pressed={picked === i}
                  onMouseEnter={() => setHovered(i)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  onClick={() => setPicked((p) => (p === i ? null : i))}
                  className={`focus-ring body-5 rounded-full border px-4 py-2 transition-colors duration-300 ease-out-soft ${
                    on
                      ? "border-accent bg-accent text-on-accent"
                      : "border-line text-muted hover:border-accent-text/40 hover:text-foreground"
                  }`}
                >
                  {h.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* The stage: dotted floor, one sprite, and a caption that follows along. */}
        <div
          className="relative mt-4 flex flex-col items-center overflow-hidden rounded-2xl bg-surface/50 pb-6 pt-8"
          style={{ backgroundImage: "radial-gradient(var(--line) 1px, transparent 1.5px)", backgroundSize: "16px 16px" }}
        >
          {playing ? (
            <SideQuestGame onExit={exitGame} />
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="focus-ring caption-2 absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1.5 text-muted transition-colors duration-300 ease-out-soft hover:bg-accent hover:text-on-accent"
              >
                <GameController size={14} weight="bold" aria-hidden />
                Play a side quest
              </button>
              {/* In dark mode a faint light outline keeps dark outfits (like the all-black singing look) visible. */}
              <span
                aria-hidden
                className="block overflow-hidden dark:[filter:drop-shadow(1px_0_0_rgba(255,255,255,0.35))_drop-shadow(-1px_0_0_rgba(255,255,255,0.35))_drop-shadow(0_1px_0_rgba(255,255,255,0.35))_drop-shadow(0_-1px_0_rgba(255,255,255,0.35))]"
                style={{ width: FRAME, height: FRAME }}
              >
                <span
                  key={shown.sprite}
                  className={`block h-full [image-rendering:pixelated] ${play[shown.frames]}`}
                  style={{ width: FRAME * shown.frames, backgroundImage: `url(${shown.sprite})`, backgroundSize: "100% 100%" }}
                />
              </span>
              <div aria-hidden className="h-px w-48 bg-line" />
              <p aria-live="polite" className="caption-3 mt-4 font-mono uppercase tracking-widest text-muted">
                {shown.caption}
              </p>
            </>
          )}
        </div>
      </Reveal>

      <Reveal className="mt-3 flex flex-col items-start justify-between gap-3 rounded-2xl bg-accent/10 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <p className="title-3 text-accent-text">Always down for a side quest</p>
          <p className="body-6 mt-1 text-muted">
            A spontaneous hike, a pickup game, or a trip to a province I haven&rsquo;t been to yet. Invite me anytime.
          </p>
        </div>
        <a
          href={`mailto:${profile.email}?subject=${encodeURIComponent("Side quest invite")}`}
          className="focus-ring button-sm inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
        >
          <EnvelopeSimple size={14} weight="bold" aria-hidden />
          Invite me
        </a>
      </Reveal>
    </div>
  );
}
