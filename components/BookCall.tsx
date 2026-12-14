"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, CalendarBlank, Clock, Globe, VideoCamera, X } from "@phosphor-icons/react";
import { profile } from "@/data/portfolio";
import Reveal from "./Reveal";

const DAYS_SHOWN = 10;

function isDark() {
  const picked = document.documentElement.dataset.theme;
  return picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Calendly link for one day (or one exact time slot, passed as `base`), colored to match the site. Paid Calendly plans apply the colors; free plans may ignore them. */
export function calendlyUrl(day?: Date, who?: { name?: string; email?: string }, base: string = profile.calendly) {
  const url = new URL(base);
  const dark = isDark();
  url.searchParams.set("hide_gdpr_banner", "1");
  url.searchParams.set("hide_landing_page_details", "1");
  url.searchParams.set("background_color", dark ? "0a0a0a" : "ffffff");
  url.searchParams.set("text_color", dark ? "f5f5f5" : "111111");
  url.searchParams.set("primary_color", dark ? "7fc8a0" : "14532d");
  if (day) {
    const ymd = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    url.searchParams.set("month", ymd.slice(0, 7));
    url.searchParams.set("date", ymd);
  }
  // Fills in the booking form so they don't type it twice.
  if (who?.name) url.searchParams.set("name", who.name);
  if (who?.email) url.searchParams.set("email", who.email);
  return url.toString();
}

// Today's date in the visitor's own time zone. null on the server, so nothing mismatches on load.
const noop = () => () => {};
export const useToday = () =>
  useSyncExternalStore(
    noop,
    () => new Date().toDateString(),
    () => null,
  );

/** The next weekdays after `today`, starting tomorrow (same day calls are rarely bookable). */
export function nextWeekdays(today: string | null, count: number) {
  const days: Date[] = [];
  if (!today) return days;
  const d = new Date(today);
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d));
  }
  return days;
}

/** Calendly in a pop up over the page. Escape or a click outside closes it. */
export function CalendlyModal({ url, onClose }: { url: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Book a call with Shaina"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative h-[min(760px,92vh)] w-full max-w-[1000px] overflow-hidden rounded-3xl border border-line bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="focus-ring absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full bg-surface text-foreground transition-colors duration-300 ease-out-soft hover:bg-accent hover:text-on-accent"
        >
          <X size={18} weight="bold" aria-hidden />
        </button>
        <iframe src={url} title="Calendly booking" className="size-full border-0" />
      </div>
    </div>
  );
}

/**
 * "Book a call": a themed card with the next weekdays as buttons. Picking a day opens
 * Calendly in a pop-up on that date, where the real open times are shown.
 * Hidden until profile.calendly has a link.
 */
export default function BookCall() {
  const today = useToday();
  const [open, setOpen] = useState<string | null>(null);

  if (!profile.calendly) return null;

  const days = nextWeekdays(today, DAYS_SHOWN);

  return (
    <>
      <Reveal className="relative mt-6 overflow-hidden rounded-3xl border border-line p-6 sm:p-12">
        <div className="relative grid gap-10 lg:grid-cols-[1fr_minmax(0,420px)] lg:items-center">
          <div>
            <p className="heading-5 sm:heading-4 max-w-[520px] text-balance">Open to new projects, collabs, and full-time remote roles.</p>
            <p className="body-3 mt-3 text-muted">Pick a slot that works for you.</p>

            <ul className="mt-8 flex flex-col gap-3">
              {[
                { icon: Clock, text: "30 minutes" },
                { icon: VideoCamera, text: "Google Meet, link sent when you book" },
                { icon: Globe, text: "Times show in your own time zone" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="body-5 flex items-center gap-3 text-muted">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-accent/10 text-accent-text">
                    <Icon size={16} weight="bold" aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-line bg-background/70 p-4 backdrop-blur-md sm:p-6">
            <div className="flex items-center justify-between">
              <p className="title-3 inline-flex items-center gap-2">
                <CalendarBlank size={18} weight="bold" aria-hidden className="text-accent-text" />
                Pick a day
              </p>
              <a
                href={profile.calendly}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring caption-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
              >
                Open in Calendly
                <ArrowUpRight size={12} aria-hidden />
              </a>
            </div>

            <ul className="mt-5 grid grid-cols-5 gap-2">
              {today
                ? days.map((d) => (
                    <li key={d.toDateString()}>
                      <button
                        type="button"
                        onClick={() => setOpen(calendlyUrl(d))}
                        aria-label={`See open times on ${d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}`}
                        className="focus-ring group flex w-full flex-col items-center rounded-2xl border border-line py-3 transition-[background-color,border-color,color,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-on-accent active:translate-y-0"
                      >
                        <span className="caption-4 text-muted group-hover:text-on-accent/80">
                          {d.toLocaleDateString(undefined, { weekday: "short" })}
                        </span>
                        <span className="title-1 mt-1">{d.getDate()}</span>
                        <span className="caption-5 text-muted group-hover:text-on-accent/80">
                          {d.toLocaleDateString(undefined, { month: "short" })}
                        </span>
                      </button>
                    </li>
                  ))
                : Array.from({ length: DAYS_SHOWN }, (_, i) => (
                    <li key={i} className="h-[84px] rounded-2xl border border-line bg-surface/60" />
                  ))}
            </ul>

            <button
              type="button"
              onClick={() => setOpen(calendlyUrl())}
              className="focus-ring button-md mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-3 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
            >
              See all open times
            </button>
          </div>
        </div>
      </Reveal>

      {open && <CalendlyModal url={open} onClose={() => setOpen(null)} />}
    </>
  );
}
