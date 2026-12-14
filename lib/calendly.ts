import { cacheLife } from "next/cache";
import { profile } from "@/data/portfolio";

/** One open time on Shaina's Calendly. `url` opens Calendly straight at that time. */
export type Slot = { start: string; url: string };

const API = "https://api.calendly.com";
const DAY = 86_400_000;

async function api<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Calendly ${path.split("?")[0]} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

/**
 * Real open times for the next two weeks, read from the Calendly API.
 * Needs CALENDLY_TOKEN (a personal access token) in Vercel. Returns null without it,
 * or if Calendly fails, and the form falls back to picking a day instead.
 * Cached for a few minutes so the API isn't called on every visit.
 */
export async function getOpenSlots(): Promise<Slot[] | null> {
  "use cache";
  cacheLife("minutes");

  const token = process.env.CALENDLY_TOKEN;
  if (!token || !profile.calendly) return null;

  try {
    const me = await api<{ resource: { uri: string } }>("/users/me", token);
    const types = await api<{ collection: { uri: string; scheduling_url: string }[] }>(
      `/event_types?user=${encodeURIComponent(me.resource.uri)}&active=true&count=100`,
      token,
    );
    const want = profile.calendly.replace(/\/$/, "").toLowerCase();
    const type =
      types.collection.find((t) => t.scheduling_url.replace(/\/$/, "").toLowerCase() === want) ?? types.collection[0];
    if (!type) return null;

    // Calendly allows at most 7 days per request, so ask twice.
    const from = Date.now() + 10 * 60_000;
    const slots: Slot[] = [];
    for (let week = 0; week < 2; week++) {
      const start = new Date(from + week * 7 * DAY).toISOString();
      const end = new Date(from + (week + 1) * 7 * DAY - 60_000).toISOString();
      const res = await api<{ collection: { status: string; start_time: string; scheduling_url: string }[] }>(
        `/event_type_available_times?event_type=${encodeURIComponent(type.uri)}&start_time=${start}&end_time=${end}`,
        token,
      );
      for (const s of res.collection) {
        if (s.status === "available") slots.push({ start: s.start_time, url: s.scheduling_url });
      }
    }
    return slots;
  } catch {
    return null;
  }
}
