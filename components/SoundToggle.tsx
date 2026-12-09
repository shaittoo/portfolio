"use client";

import { useEffect, useState } from "react";
import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import { isSoundOn, playClick, setSoundOn, SOUND_EVENT, unlockAudio } from "@/lib/uiSound";

export default function SoundToggle({ className = "" }: { className?: string }) {
  // Starts as "on" so the server and first client render match, then syncs with storage.
  const [on, setOn] = useState(true);

  useEffect(() => {
    const sync = (e?: Event) => setOn(e ? (e as CustomEvent<boolean>).detail : isSoundOn());
    sync();
    window.addEventListener(SOUND_EVENT, sync);
    return () => window.removeEventListener(SOUND_EVENT, sync);
  }, []);

  function toggle() {
    const next = !on;
    setSoundOn(next);
    if (next) {
      unlockAudio();
      playClick();
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      data-no-sound
      aria-pressed={on}
      aria-label={on ? "Turn interface sounds off" : "Turn interface sounds on"}
      title={on ? "Sound on" : "Sound off"}
      className={`focus-ring relative inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground ${className}`}
    >
      {on ? <SpeakerHigh size={18} aria-hidden /> : <SpeakerSlash size={18} aria-hidden />}
    </button>
  );
}
