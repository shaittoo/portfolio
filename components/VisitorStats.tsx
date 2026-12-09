"use client";

import { useEffect, useState } from "react";
import { User } from "@phosphor-icons/react";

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
  const { viewing, views, city } = stats;
  const showViews = views !== null && views >= SHOW_VIEWS_FROM;
  if (viewing === null && !showViews && !city) return null;

  return (
    <div className="w-full border-t border-line pt-6 font-mono text-sm text-muted">
      {viewing !== null && (
        <p className="flex items-center gap-3">
          <span className="relative inline-flex size-9 items-center justify-center rounded-full bg-surface text-accent-text">
            <User size={18} weight="bold" aria-hidden />
            <span className="absolute right-0 top-0 size-2.5 rounded-full border-2 border-background bg-accent-text motion-safe:animate-pulse" />
          </span>
          <span>
            <strong className="font-semibold text-foreground">{viewing}</strong> {viewing === 1 ? "person" : "people"} viewing now
          </span>
        </p>
      )}
      {(showViews || city) && (
        <p className="mt-3">
          {showViews && (
            <>
              <strong className="font-semibold text-foreground">{views!.toLocaleString("en-US")}</strong> views
            </>
          )}
          {showViews && city && <span aria-hidden> · </span>}
          {city && (
            <>
              you&rsquo;re in <span className="text-accent-text">{city}</span>
            </>
          )}
        </p>
      )}
    </div>
  );
}
