"use client";

import { Moon, Sun } from "@phosphor-icons/react";

const KEY = "theme";

function isDark() {
  const root = document.documentElement;
  const picked = root.dataset.theme;
  if (picked) return picked === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/**
 * Light / dark switch. The icon is chosen with CSS (dark: variant), not React state,
 * so the server render always matches and there is no flash on load.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage can be blocked (private mode). The switch still works for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Switch theme"
      className={`focus-ring relative inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors duration-300 ease-out-soft hover:bg-surface hover:text-foreground ${className}`}
    >
      <Moon size={18} aria-hidden className="dark:hidden" />
      <Sun size={18} aria-hidden className="hidden dark:block" />
    </button>
  );
}
