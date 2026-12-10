import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getContributions } from "@/lib/github";
import Reveal from "./Reveal";

const USERNAME = "shaittoo";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Same green scale as the rest of the site; it flips for dark mode in globals.css.
const levelColor = [
  "color-mix(in srgb, var(--foreground) 6%, transparent)",
  "var(--lvl-1)",
  "var(--lvl-2)",
  "var(--lvl-3)",
  "var(--lvl-4)",
];

/** A compact year of GitHub contributions, like the graph on a GitHub profile. */
export default async function GitHubActivity() {
  const days = await getContributions(USERNAME);
  if (!days) return null;

  const total = days.reduce((sum, d) => sum + d.count, 0);
  // Pad the first week so each column runs Sunday to Saturday.
  const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells: (typeof days[number] | null)[] = [...Array(firstDow).fill(null), ...days];
  const weeks: (typeof days[number] | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  // Month label above the first week that starts in a new month.
  let lastMonth = -1;
  const monthLabels = weeks.map((w, i) => {
    const first = w.find(Boolean);
    // No label in the last two columns: there's no room for it before the edge.
    if (!first || i >= weeks.length - 2) return "";
    const m = Number(first.date.slice(5, 7)) - 1;
    if (m === lastMonth) return "";
    lastMonth = m;
    return MONTHS[m];
  });

  return (
    <Reveal className="mt-10 border-t border-line pt-6">
      <div className="no-scrollbar overflow-x-auto">
        <div
          role="img"
          aria-label={`${total} GitHub contributions in the last year`}
          className="grid min-w-[520px] gap-[3px] sm:min-w-0"
          style={{ gridTemplateColumns: `2rem repeat(${weeks.length}, minmax(0, 1fr))` }}
        >
          <span aria-hidden />
          {monthLabels.map((label, i) => (
            <span key={`m${i}`} aria-hidden className="caption-2 h-4 overflow-visible whitespace-nowrap text-muted">
              {label}
            </span>
          ))}
          {DAY_LABELS.map((dayLabel, row) => [
            <span key={`d${row}`} aria-hidden className="self-center text-[9px] leading-none text-muted">
              {dayLabel}
            </span>,
            ...weeks.map((week, col) => {
              const day = week[row];
              return (
                <span
                  key={`${row}-${col}`}
                  aria-hidden
                  title={day?.label || undefined}
                  className="aspect-square rounded-[2px]"
                  style={{ background: day ? levelColor[day.level] ?? levelColor[0] : "transparent" }}
                />
              );
            }),
          ])}
        </div>
      </div>
      <div className="caption-2 mt-3 flex flex-wrap items-center justify-between gap-3 text-muted">
        <a
          href={`https://github.com/${USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring inline-flex items-center gap-1 rounded transition-colors duration-300 ease-out-soft hover:text-foreground"
        >
          <span className="font-semibold text-foreground">{total.toLocaleString("en-US")}</span> contributions in the
          last year on GitHub
          <ArrowUpRight size={12} weight="bold" aria-hidden />
        </a>
        <span aria-hidden className="flex items-center gap-1.5">
          Less
          {levelColor.map((c) => (
            <span key={c} className="size-2.5 rounded-[2px]" style={{ background: c }} />
          ))}
          More
        </span>
      </div>
    </Reveal>
  );
}
