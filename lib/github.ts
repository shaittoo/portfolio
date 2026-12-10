import { cacheLife } from "next/cache";

export type ContributionDay = { date: string; level: number; count: number; label: string };

/**
 * Reads the public contribution calendar from github.com (the same one on your profile),
 * so no token is needed. Cached for a few hours, so the site doesn't hit GitHub on every visit.
 * Returns null if GitHub can't be reached or the page changes shape; the graph then just hides.
 */
export async function getContributions(username: string): Promise<ContributionDay[] | null> {
  "use cache";
  cacheLife("hours");

  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      headers: { "User-Agent": "portfolio-contribution-graph" },
    });
    if (!res.ok) return null;
    const html = await res.text();

    // Each day is a <td data-date=... id=... data-level=...>, with a tooltip like "8 contributions on March 22nd."
    const tips = new Map<string, string>();
    for (const m of html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      tips.set(m[1], m[2].trim());
    }
    const days: ContributionDay[] = [];
    for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*?id="(contribution-day-component-\d+-\d+)"[^>]*?data-level="(\d)"/g)) {
      const label = tips.get(m[2]) ?? "";
      const count = /^(\d+)/.test(label) ? Number(label.match(/^(\d+)/)![1]) : 0;
      days.push({ date: m[1], level: Number(m[3]), count, label });
    }
    if (days.length < 300) return null;
    return days.sort((a, b) => (a.date < b.date ? -1 : 1));
  } catch {
    return null;
  }
}
