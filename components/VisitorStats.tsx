"use client";

import { useEffect, useState } from "react";

type Stats = { viewing: number | null; views: number | null; city: string | null };

// Hide the total until it is big enough to look good. Set to 0 to always show it.
const SHOW_VIEWS_FROM = 100;
const PING_MS = 20_000;

function sessionValue(key: string, make: () => string) {
  try {
    const existing = sessionStorage.getItem(key);
    if (existing) return { value: existing, isNew: false };
    const value = make();
    sessionStorage.setItem(key, value);
    return { value, isNew: true };
  } catch {
    return { value: make(), isNew: true };
  }
}

export default function VisitorStats() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const id = sessionValue("visitor-id", () => crypto.randomUUID()).value;
    // A view is counted once per browser tab session, not on every ping or page change.
    let newVisit = sessionValue("visit-counted", () => "1").isNew;
    let cancelled = false;

    async function ping() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, newVisit }),
        });
        newVisit = false;
        const data = (await res.json()) as Stats;
        if (!cancelled) setStats(data);
      } catch {
        // Offline or the API is down: keep whatever was shown.
      }
    }

    void ping();
    const timer = window.setInterval(ping, PING_MS);
    document.addEventListener("visibilitychange", ping);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);

  if (!stats) return null;
  const { viewing, views } = stats;
  const showViews = views !== null && views >= SHOW_VIEWS_FROM;
  if (viewing === null && !showViews) return null;

  // One quiet line for the footer: "1 person viewing now | 1,804 visits".
  return (
    <p className="caption-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
      {viewing !== null && (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full bg-accent-text motion-safe:animate-pulse" />
          <strong className="font-semibold text-foreground">{viewing}</strong>{" "}
          {viewing === 1 ? "person" : "people"} viewing now
        </span>
      )}
      {viewing !== null && showViews && <span aria-hidden className="h-3.5 w-px bg-line" />}
      {showViews && (
        <span>
          <strong className="font-semibold text-foreground">{views!.toLocaleString("en-US")}</strong> visits
        </span>
      )}
    </p>
  );
}
