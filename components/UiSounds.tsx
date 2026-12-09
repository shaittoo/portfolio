"use client";

import { useEffect } from "react";
import { isSoundOn, playClick, playHover, SOUND_EVENT, unlockAudio } from "@/lib/uiSound";

const INTERACTIVE = 'a[href], button:not(:disabled), [role="button"], summary, label[for]';

/**
 * Listens once at the page level, so every link and button gets sounds
 * without touching each component. Add data-no-sound to an element to skip it.
 */
export default function UiSounds() {
  useEffect(() => {
    let on = isSoundOn();
    let last: Element | null = null;
    let lastAt = 0;

    function target(e: Event) {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE);
      if (!el || el.closest("[data-no-sound]")) return null;
      return el;
    }

    function onOver(e: PointerEvent) {
      if (!on || e.pointerType !== "mouse") return;
      const el = target(e);
      if (!el || el === last) return;
      last = el;
      const now = performance.now();
      if (now - lastAt < 60) return; // no machine-gun ticks when sweeping across a menu
      lastAt = now;
      playHover();
    }

    function onOut(e: PointerEvent) {
      const el = target(e);
      const to = (e.relatedTarget as Element | null)?.closest?.(INTERACTIVE);
      if (el && el !== to) last = null;
    }

    function onDown(e: PointerEvent) {
      unlockAudio();
      if (on && target(e)) playClick();
    }

    function onKey(e: KeyboardEvent) {
      unlockAudio();
      if (on && (e.key === "Enter" || e.key === " ") && target(e)) playClick();
    }

    function onChange(e: Event) {
      on = (e as CustomEvent<boolean>).detail;
    }

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener(SOUND_EVENT, onChange);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(SOUND_EVENT, onChange);
    };
  }, []);

  return null;
}
