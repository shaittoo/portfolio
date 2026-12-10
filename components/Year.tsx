"use client";

import { useSyncExternalStore } from "react";

// The pre-built page shows this year; the browser swaps in the real current year,
// so the footer never goes stale without needing a rebuild.
const BUILD_YEAR = 2026;
const subscribe = () => () => {};

export default function Year() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => BUILD_YEAR,
  );
  return <>{year}</>;
}
