"use client";

import { useEffect, useState } from "react";
import { MusicNotes, X } from "@phosphor-icons/react";
import { profile } from "@/data/portfolio";

/** Pulls the playlist ID out of a Spotify link, or returns null. */
function playlistId(link: string) {
  const m = link.match(/playlist\/([A-Za-z0-9]+)/);
  return m ? m[1] : null;
}

/**
 * A side tab that opens Spotify's official embed player.
 * The player only loads when the drawer is opened, so it never slows the page
 * down or plays anything on its own.
 */
export default function MusicDrawer() {
  const id = playlistId(profile.spotifyPlaylist);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!id) return null;

  return (
    <div className="fixed bottom-4 left-4 z-40 sm:bottom-auto sm:left-0 sm:top-1/2 sm:-translate-y-1/2">
      {/* Tab: a round button on phones, a vertical tab on the left edge on larger screens. */}
      <button
        type="button"
        onClick={() => {
          setLoaded(true); // load the player on first open, then keep it so the music keeps playing
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-controls="music-drawer"
        aria-label={open ? "Close music player" : "Open music player"}
        className={`focus-ring flex items-center gap-2 border border-line bg-background/80 text-muted shadow-sm backdrop-blur-md transition-[color,opacity] duration-300 ease-out-soft hover:text-accent-text
          size-12 justify-center rounded-full
          sm:size-auto sm:flex-col sm:rounded-l-none sm:rounded-r-2xl sm:border-l-0 sm:px-2 sm:py-4
          ${open ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        <MusicNotes size={20} aria-hidden />
        <span className="caption-3 hidden font-mono tracking-widest uppercase sm:block [writing-mode:vertical-rl]">
          Music
        </span>
      </button>

      {/* Drawer */}
      <div
        id="music-drawer"
        role="dialog"
        aria-label="Music I'm listening to"
        inert={!open}
        className={`absolute bottom-0 left-0 w-[calc(100vw-2rem)] max-w-[380px] rounded-3xl border border-line bg-background/90 p-3 shadow-xl backdrop-blur-xl transition-[opacity,transform] duration-500 ease-out-soft
          sm:bottom-auto sm:left-4 sm:top-1/2 sm:-translate-y-1/2
          ${open ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-4 opacity-0"}`}
      >
        <div className="flex items-center justify-between px-2 pb-3 pt-1">
          <p className="caption-3 flex items-center gap-2 font-mono uppercase tracking-widest text-muted">
            <span className="size-2 rounded-full bg-accent-text" aria-hidden />
            On repeat
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close music player"
            className="focus-ring inline-flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-foreground"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
        <div className="h-[352px] overflow-hidden rounded-2xl bg-surface">
          {loaded && (
            <iframe
              title="Shaina's Spotify playlist"
              src={`https://open.spotify.com/embed/playlist/${id}?utm_source=generator`}
              width="100%"
              height="352"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              className="block border-0"
            />
          )}
        </div>
      </div>
    </div>
  );
}
