"use client";

import { useEffect, useRef, useState } from "react";
import {
  CaretLeft,
  CaretRight,
  MusicNotes,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  SpotifyLogo,
} from "@phosphor-icons/react";
import { tracks } from "@/data/portfolio";
import { fetchArt, loadSpotifyApi, toUri, type EmbedController, type PlaybackUpdate } from "./spotify";

function time(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Three bouncing bars. Frozen when nothing is playing. */
function Bars({ playing }: { playing: boolean }) {
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden>
      {[0, 200, 400].map((d) => (
        <span
          key={d}
          style={{ animationDelay: `${d}ms` }}
          className={`h-full w-[3px] origin-bottom rounded-full bg-accent-text animate-[eq_0.9s_ease-in-out_infinite] motion-reduce:animate-none ${
            playing ? "" : "[animation-play-state:paused]"
          }`}
        />
      ))}
    </span>
  );
}

/**
 * Custom music player built on Spotify's iFrame API. Our buttons control a
 * Spotify embed that is hidden from view; the footer credits Spotify and links to each song.
 * Nothing loads or plays until the visitor opens the drawer and presses play.
 */
export default function MusicPlayer() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [art, setArt] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);

  const controller = useRef<EmbedController | null>(null);
  const embedHost = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const ended = useRef(false);
  const indexRef = useRef(0);
  const repeatRef = useRef(false);

  const track = tracks[index];
  const playing = !isPaused;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function playIndex(i: number) {
    const c = controller.current;
    if (!c) return;
    ended.current = false;
    indexRef.current = i;
    setIndex(i);
    setPosition(0);
    c.loadUri(toUri(tracks[i].url));
    c.play();
  }

  function onUpdate(e: PlaybackUpdate) {
    const { isPaused: paused, position: pos, duration: dur } = e.data;
    setIsPaused(paused);
    setPosition(pos);
    setDuration(dur);
    // End of song: repeat it, or move to the next one.
    if (dur > 0 && pos >= dur - 800 && !ended.current) {
      ended.current = true;
      if (repeatRef.current) {
        controller.current?.seek(0);
        controller.current?.resume();
        ended.current = false;
      } else {
        playIndex((indexRef.current + 1) % tracks.length);
      }
    }
  }

  /** First open: load album art and the Spotify player. */
  function start() {
    if (started.current) return;
    started.current = true;

    tracks.forEach((t) =>
      fetchArt(t.url).then((src) => src && setArt((a) => ({ ...a, [t.url]: src })))
    );

    loadSpotifyApi().then((api) => {
      const host = embedHost.current;
      if (!host) return;
      // Spotify replaces this element with its iframe, so React never owns it.
      const el = document.createElement("div");
      host.appendChild(el);
      api.createController(el, { uri: toUri(tracks[0].url), width: "100%", height: 80 }, (c) => {
        controller.current = c;
        c.addListener("playback_update", onUpdate);
        setReady(true);
      });
    });
  }

  function toggle() {
    setOpen((o) => !o);
    start();
  }

  function prev() {
    if (position > 3000) {
      controller.current?.seek(0);
      return;
    }
    playIndex((index - 1 + tracks.length) % tracks.length);
  }

  const btn =
    "focus-ring inline-flex items-center justify-center rounded-full transition-colors duration-300 ease-out-soft disabled:opacity-40";

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-auto sm:right-0 sm:top-1/2 sm:-translate-y-1/2">
      {/* Tab */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="music-player"
        aria-label={open ? "Close music player" : "Open music player"}
        className={`focus-ring flex items-center justify-center gap-3 border border-line bg-background/85 text-muted shadow-sm backdrop-blur-md transition-[color,opacity] duration-300 ease-out-soft hover:text-accent-text
          size-12 rounded-full
          sm:size-auto sm:flex-col sm:rounded-r-none sm:rounded-l-2xl sm:border-r-0 sm:px-3 sm:py-4
          ${open ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        <MusicNotes size={22} aria-hidden />
        <span className="hidden sm:block">
          {playing ? <Bars playing /> : <span className="flex gap-[3px]" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="size-1 rounded-full bg-current opacity-60" />)}</span>}
        </span>
        <span className="caption-3 hidden font-mono uppercase tracking-widest sm:block [writing-mode:vertical-rl]">
          Music
        </span>
        <CaretLeft size={14} aria-hidden className="hidden sm:block" />
      </button>

      {/* Panel */}
      <div
        id="music-player"
        role="dialog"
        aria-label="Music player"
        inert={!open}
        className={`absolute bottom-0 right-0 w-[calc(100vw-2rem)] max-w-[340px] rounded-3xl border border-line bg-background/92 p-3 shadow-xl backdrop-blur-xl transition-[opacity,transform] duration-500 ease-out-soft
          sm:bottom-auto sm:right-4 sm:top-1/2 sm:-translate-y-1/2
          ${open ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-4 opacity-0"}`}
      >
        <div className="flex items-center justify-between px-1 pb-2">
          <p className="caption-3 flex items-center gap-2 font-mono uppercase tracking-widest text-muted">
            <span className={`size-2 rounded-full ${playing ? "bg-accent-text" : "bg-muted/50"}`} aria-hidden />
            {playing ? "Now playing" : "Music"}
          </p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close music player" className={`${btn} size-8 text-muted hover:bg-surface hover:text-foreground`}>
            <CaretRight size={16} aria-hidden />
          </button>
        </div>

        {/* Now playing */}
        <div className="grid grid-cols-[88px_1fr] gap-3 rounded-2xl border border-line bg-surface/60 p-2.5">
          <div className="relative aspect-square rounded-xl bg-surface">
            <div
              className={`absolute inset-[8%] rounded-full shadow-inner animate-[spin_6s_linear_infinite] motion-reduce:animate-none ${playing ? "" : "[animation-play-state:paused]"}`}
              style={{ backgroundImage: "repeating-radial-gradient(circle at center, #1c1c1c 0 2px, #0b0b0b 2px 4px)" }}
            >
              <div className="absolute inset-[30%] overflow-hidden rounded-full bg-accent">
                {track && art[track.url] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={art[track.url]} alt="" className="size-full object-cover" />
                )}
              </div>
              <div className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface" />
            </div>
            {/* Tonearm swings onto the record while playing */}
            <div
              className={`absolute right-[12%] top-[8%] h-[58%] w-[3px] origin-top rounded-full bg-muted transition-transform duration-700 ease-out-soft motion-reduce:transition-none ${
                playing ? "rotate-[22deg]" : "rotate-[6deg]"
              }`}
            >
              <span className="absolute -left-[7px] -top-[7px] size-4 rounded-full border-2 border-muted bg-surface" />
              <span className="absolute -bottom-1 -left-[3px] h-3 w-[9px] rounded-sm bg-muted" />
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-center">
            <p className="caption-3 font-mono uppercase tracking-widest text-accent-text">
              {playing ? "Playing" : "Paused"}
            </p>
            <p className="title-4 mt-0.5 truncate">{track?.title}</p>
            <p className="caption-5 truncate text-muted">{track?.artist}</p>

            <input
              type="range"
              min={0}
              max={duration || 1}
              value={Math.min(position, duration || 1)}
              onChange={(e) => {
                const ms = Number(e.target.value);
                setPosition(ms);
                controller.current?.seek(ms / 1000);
              }}
              disabled={!ready}
              aria-label="Seek"
              className="mt-2 h-1 w-full accent-accent-text"
            />
            <div className="caption-5 flex justify-between font-mono text-muted">
              <span>{time(position)}</span>
              <span>{time(duration)}</span>
            </div>

            <div className="mt-1 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  repeatRef.current = !repeat;
                  setRepeat(!repeat);
                }}
                aria-pressed={repeat}
                aria-label="Repeat song"
                className={`${btn} size-7 ${repeat ? "text-accent-text" : "text-muted hover:text-foreground"}`}
              >
                <Repeat size={15} aria-hidden />
              </button>
              <button type="button" onClick={prev} disabled={!ready} aria-label="Previous song" className={`${btn} size-7 hover:bg-surface`}>
                <SkipBack size={15} weight="fill" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => controller.current?.togglePlay()}
                disabled={!ready}
                aria-label={playing ? "Pause" : "Play"}
                className={`${btn} size-9 bg-accent text-on-accent hover:opacity-90 active:scale-95`}
              >
                {playing ? <Pause size={16} weight="fill" aria-hidden /> : <Play size={16} weight="fill" aria-hidden />}
              </button>
              <button type="button" onClick={() => playIndex((index + 1) % tracks.length)} disabled={!ready} aria-label="Next song" className={`${btn} size-7 hover:bg-surface`}>
                <SkipForward size={15} weight="fill" aria-hidden />
              </button>
              <span className="size-7" aria-hidden />
            </div>
          </div>
        </div>

        {/* Song list */}
        <div className="mt-2 rounded-2xl border border-line p-1.5">
          <div className="caption-3 flex justify-between px-2 pb-1 pt-1 font-mono uppercase tracking-widest text-muted">
            <span>Songs</span>
            <span>{tracks.length}</span>
          </div>
          <ol className="no-scrollbar max-h-32 overflow-y-auto">
            {tracks.map((t, i) => {
              const active = i === index;
              return (
                <li key={t.url}>
                  <button
                    type="button"
                    onClick={() => playIndex(i)}
                    disabled={!ready}
                    aria-current={active ? "true" : undefined}
                    className={`focus-ring flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors duration-300 ease-out-soft ${
                      active ? "bg-accent/10 text-accent-text" : "hover:bg-surface"
                    }`}
                  >
                    <span className="caption-5 flex w-5 justify-center font-mono text-muted">
                      {active && playing ? <Bars playing /> : i + 1}
                    </span>
                    <span className="min-w-0 truncate">
                      <span className="caption-1">{t.title}</span>{" "}
                      <span className="caption-5 text-muted">{t.artist}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Spotify's player does the actual playback. It is kept in the page at full size
            (so browsers still let it play) but made invisible, and the line below credits Spotify. */}
        <div
          ref={embedHost}
          aria-hidden
          className="pointer-events-none absolute bottom-0 right-0 h-20 w-[300px] overflow-hidden opacity-0"
        />
        <div className="mt-2 flex items-center justify-between gap-2 px-1">
          <p className="caption-5 text-muted">Previews via Spotify. Log in to Spotify for full songs.</p>
          {track && (
            <a
              href={track.url}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring caption-4 inline-flex shrink-0 items-center gap-1 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-accent-text"
            >
              <SpotifyLogo size={14} weight="fill" aria-hidden />
              Open in Spotify
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
