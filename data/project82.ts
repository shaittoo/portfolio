// Project 82: how well you know each province.
// Use the exact names from data/provinces.ts (e.g. "Davao de Oro", "Maguindanao del Sur").
// Colors live in app/globals.css (--lvl-1 to --lvl-5) so dark mode can flip the scale.
// Metro Manila is on the map but does not count toward the 82.
// Provinces not listed are level 0 (never been there). Add `year` to show it on hover.

export type Level = 1 | 2 | 3 | 4 | 5;

export const levels: { level: Level; label: string; meaning: string; color: string }[] = [
  { level: 5, label: "Lived there", meaning: "Spent a big part of my life there", color: "var(--lvl-5)" },
  { level: 4, label: "Stayed there", meaning: "Slept at least one night", color: "var(--lvl-4)" },
  { level: 3, label: "Visited there", meaning: "Spent some hours exploring", color: "var(--lvl-3)" },
  { level: 2, label: "Alighted there", meaning: "Short stopover, layover, or transfer", color: "var(--lvl-2)" },
  { level: 1, label: "Passed there", meaning: "Passed through but did not set foot", color: "var(--lvl-1)" },
];

export type Visit = { province: string; level: Level; year?: number };

export const visited: Visit[] = [
  // Lived there
  { province: "Iloilo", level: 5 },
  { province: "South Cotabato", level: 5 },
  // Stayed there
  { province: "Aklan", level: 4 },
  { province: "Albay", level: 4 },
  { province: "Antique", level: 4 },
  { province: "Benguet", level: 4 },
  { province: "Bukidnon", level: 4 },
  { province: "Capiz", level: 4 },
  { province: "Catanduanes", level: 4 },
  { province: "Cebu", level: 4 },
  { province: "Cotabato", level: 4 },
  { province: "Davao del Norte", level: 4 },
  { province: "Davao del Sur", level: 4 },
  { province: "Guimaras", level: 4 },
  { province: "Kalinga", level: 4 },
  { province: "Metro Manila", level: 4 },
  { province: "Mountain Province", level: 4 },
  { province: "Negros Occidental", level: 4 },
  { province: "Negros Oriental", level: 4 },
  { province: "Palawan", level: 4 },
  { province: "Pampanga", level: 4 },
  { province: "Romblon", level: 4 },
  { province: "Sarangani", level: 4 },
  { province: "Siquijor", level: 4 },
  { province: "Sultan Kudarat", level: 4 },
  { province: "Tarlac", level: 4 },
  { province: "Zambales", level: 4 },
  // Visited there
  { province: "Batangas", level: 3 },
  { province: "Bohol", level: 3 },
  { province: "Bulacan", level: 3 },
  { province: "Cavite", level: 3 },
  // Alighted there
  { province: "Ifugao", level: 2 },
  { province: "Lanao del Sur", level: 2 },
  { province: "Maguindanao del Sur", level: 2 },
  { province: "Misamis Oriental", level: 2 },
  { province: "Pangasinan", level: 2 },
  // Passed there (on the way somewhere)
  { province: "La Union", level: 1 },
  { province: "Nueva Ecija", level: 1 },
  { province: "Nueva Vizcaya", level: 1 },
];

/** Countries outside the Philippines. Shown as chips under the map counter. */
// `code` is the 2-letter country code; its flag goes in public/flags/<code>.svg
// (from the MIT-licensed flag-icons set: https://github.com/lipis/flag-icons, use flags/4x3/).
export const abroad: { country: string; code: string; year?: number; places?: string }[] = [
  { country: "Thailand", code: "th", places: "Bangkok, Chiang Mai" },
  { country: "South Korea", code: "kr" },
];
