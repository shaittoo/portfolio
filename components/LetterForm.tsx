"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Mrs_Saint_Delafield } from "next/font/google";
import { CalendarBlank, CheckCircle, Paperclip, PaperPlaneTilt } from "@phosphor-icons/react";
import { profile } from "@/data/portfolio";
import { CONTACT_TOPICS, MESSAGE_MAX, checkContact, type ContactErrors, type ContactTopic } from "@/lib/contact";
import type { Slot } from "@/lib/calendly";
import { CalendlyModal, calendlyUrl, nextWeekdays, useToday } from "./BookCall";

const script = Mrs_Saint_Delafield({ weight: "400", subsets: ["latin"], display: "swap" });

type Status = "idle" | "sending" | "sent" | "mailto" | "error";

const localDay = (iso: string) => new Date(iso).toDateString();
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const partOfDay = (iso: string) => {
  const h = new Date(iso).getHours();
  return h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening";
};

const field =
  "focus-ring body-3 w-full rounded-xl border border-line bg-background/70 px-4 py-3 text-foreground transition-colors duration-300 ease-out-soft placeholder:text-muted/70 hover:border-muted/40 focus:border-accent-text focus:outline-none";

/**
 * The contact form, drawn as a letter addressed to Shaina: paperclip, date, a stamp,
 * and a greeting in the same script as the signature on the ID badge.
 * "Book a call too" opens a day picker; after sending, Calendly opens on that day
 * with the visitor's name and email filled in.
 */
export default function LetterForm() {
  const today = useToday();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<ContactTopic>(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [booking, setBooking] = useState(false);
  const [day, setDay] = useState<string | null>(null);
  // Real open times from Calendly: undefined while loading, null when Calendly isn't connected.
  const [slots, setSlots] = useState<Slot[] | null | undefined>(undefined);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [calendly, setCalendly] = useState<string | null>(null);
  const closeCalendly = useCallback(() => setCalendly(null), []);

  const clearError = (key: keyof ContactErrors) => setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  useEffect(() => {
    if (!booking || slots !== undefined) return;
    fetch("/api/slots")
      .then((res) => (res.ok ? res.json() : { slots: null }))
      .then((data: { slots: Slot[] | null }) => setSlots(data.slots?.filter((s) => new Date(s.start).getTime() > Date.now()) ?? null))
      .catch(() => setSlots(null));
  }, [booking, slots]);

  const days = nextWeekdays(today, 10);
  const slotDays = slots ? [...new Set(slots.map((s) => localDay(s.start)))].slice(0, 8) : [];
  const shownDay = day && slotDays.includes(day) ? day : (slotDays[0] ?? null);
  const daySlots = slots && shownDay ? slots.filter((s) => localDay(s.start) === shownDay) : [];
  const zone = today ? Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ") : "";
  const dateLine = today
    ? new Date(today).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })
    : " ";
  const sent = status === "sent" || status === "mailto";

  function openBooking() {
    if (!booking || !profile.calendly) return;
    const who = { name: name.trim(), email: email.trim() };
    setCalendly(slot ? calendlyUrl(undefined, who, slot.url) : calendlyUrl(day ? new Date(day) : undefined, who));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = checkContact({ name, email, message });
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    const company = (new FormData(e.currentTarget).get("company") as string) ?? "";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, booking, company }),
      });
      if (res.ok) {
        setStatus("sent");
        openBooking();
        return;
      }
      if (res.status === 503) {
        // Email sending isn't set up yet, so hand the message to their email app instead.
        const body = `${message}\n\n${name}\n${email}`;
        window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`${topic}: ${name}`)}&body=${encodeURIComponent(body)}`;
        setStatus("mailto");
        openBooking();
        return;
      }
      if (res.status === 400) {
        const data = (await res.json().catch(() => ({}))) as { errors?: ContactErrors };
        if (data.errors) setErrors(data.errors);
        setStatus("idle");
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className={`relative mx-auto mt-10 w-full ${booking && !sent ? "max-w-5xl" : "max-w-[640px]"}`}>
      <Paperclip
        size={40}
        aria-hidden
        className="absolute -top-5 left-8 z-10 rotate-[-8deg] text-muted sm:left-14"
      />

      <div className="rounded-3xl border border-line bg-surface/60 p-2 sm:p-3">
        <div className="relative rounded-[16px] border border-dashed border-line p-5 sm:rounded-[12px] sm:p-10">
          <Stamp stamped={sent} date={dateLine} />

          <p className="caption-2 text-muted">{dateLine}</p>
          <p className={`${script.className} mt-2 pr-24 text-5xl leading-[1.3] sm:pr-40 sm:text-6xl sm:leading-[1.3]`}>Hey Shaina,</p>

          {sent ? (
            <div role="status" className="mt-8 max-w-[520px]">
              <p className="title-1 inline-flex items-center gap-2">
                <CheckCircle size={22} weight="fill" aria-hidden className="text-accent-text" />
                {status === "sent" ? "Sent. Thank you." : "Your email app should be open now."}
              </p>
              <p className="body-3 mt-2 text-muted">
                {status === "sent"
                  ? `I'll reply to ${email.trim()}.`
                  : `Press send there and it reaches me. If nothing opened, email me at ${profile.email}.`}
              </p>
              {booking && profile.calendly && (
                <button
                  type="button"
                  onClick={openBooking}
                  className="focus-ring button-md mt-6 inline-flex items-center gap-2 rounded-full border border-line px-3 py-2 transition-[background-color,transform] duration-300 ease-out-soft hover:bg-surface active:scale-[0.98]"
                >
                  <CalendarBlank size={18} aria-hidden />
                  Pick a time for the call
                </button>
              )}
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="mt-8">
              {/* Bots fill this in; people never see it. */}
              <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
                <label>
                  Company
                  <input type="text" name="company" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <div className={`grid gap-10 ${booking ? "lg:grid-cols-2" : ""}`}>
                <div className="flex flex-col gap-6">
                  {/* Side by side, except next to the time picker where the column is too narrow. */}
                  <div className={`grid gap-6 sm:grid-cols-2 ${booking ? "lg:grid-cols-1" : ""}`}>
                    <Field label="Your name" error={errors.name} id="c-name">
                      <input
                        id="c-name"
                        name="name"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearError("name");
                        }}
                        placeholder="Maria Santos"
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? "c-name-error" : undefined}
                        className={field}
                      />
                    </Field>
                    <Field label="Email" error={errors.email} id="c-email">
                      <input
                        id="c-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearError("email");
                        }}
                        placeholder="maria@company.com"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "c-email-error" : undefined}
                        className={field}
                      />
                    </Field>
                  </div>

                  <fieldset>
                    <legend className="body-5">What&rsquo;s it about?</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {CONTACT_TOPICS.map((t) => (
                        <label
                          key={t}
                          className="body-5 cursor-pointer rounded-full border border-line px-4 py-2 text-muted transition-[background-color,border-color,color,transform] duration-300 ease-out-soft hover:border-muted/40 hover:text-foreground active:scale-[0.98] has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-on-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-text"
                        >
                          <input
                            type="radio"
                            name="topic"
                            value={t}
                            checked={topic === t}
                            onChange={() => setTopic(t)}
                            className="sr-only"
                          />
                          {t}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <Field label="Message" error={errors.message} id="c-message">
                    <div className="relative">
                      <textarea
                        id="c-message"
                        name="message"
                        rows={5}
                        maxLength={MESSAGE_MAX}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          clearError("message");
                        }}
                        placeholder="Tell me what you're working on, or just say hi."
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? "c-message-error" : undefined}
                        className={`${field} resize-y pb-8`}
                      />
                      <span aria-hidden className="caption-5 pointer-events-none absolute bottom-3 right-4 text-muted">
                        {message.length} / {MESSAGE_MAX}
                      </span>
                    </div>
                  </Field>

                  {profile.calendly && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={booking}
                      onClick={() => setBooking((b) => !b)}
                      className="focus-ring group flex items-start gap-3 self-start rounded-xl text-left"
                    >
                      <span
                        aria-hidden
                        className={`mt-0.5 flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ease-out-soft ${booking ? "bg-accent" : "bg-line"}`}
                      >
                        <span
                          className={`size-5 rounded-full bg-white shadow transition-transform duration-300 ease-out-soft ${booking ? "translate-x-4" : ""}`}
                        />
                      </span>
                      <span>
                        <span className="body-5 block">Book a 30 minute call too</span>
                        <span className="caption-2 block text-muted">30 minutes on Google Meet.</span>
                      </span>
                    </button>
                  )}

                </div>

                {booking && (
                  <div className="border-t border-dashed border-line pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="body-5 inline-flex items-center gap-2">
                        <CalendarBlank size={18} aria-hidden className="text-accent-text" />
                        {slots === null ? "Pick a day" : "Pick a time"}
                      </p>
                      {zone && <p className="caption-2 text-muted">{zone} time</p>}
                    </div>

                    {slots === undefined && (
                      <div aria-hidden className="mt-4 grid grid-cols-4 gap-2">
                        {Array.from({ length: 12 }, (_, i) => (
                          <span key={i} className={`rounded-xl bg-surface ${i < 4 ? "h-16" : "h-9"}`} />
                        ))}
                      </div>
                    )}

                    {slots === null && (
                      <>
                        <ul className="mt-4 grid grid-cols-5 gap-2 lg:grid-cols-5">
                          {days.map((d) => {
                            const key = d.toDateString();
                            const picked = day === key;
                            return (
                              <li key={key}>
                                <button
                                  type="button"
                                  aria-pressed={picked}
                                  aria-label={d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
                                  onClick={() => setDay(picked ? null : key)}
                                  className={`focus-ring flex w-full flex-col items-center rounded-xl border py-2 transition-[background-color,border-color,color,transform] duration-300 ease-out-soft active:scale-[0.98] ${
                                    picked
                                      ? "border-accent bg-accent text-on-accent"
                                      : "border-line hover:-translate-y-0.5 hover:border-accent-text"
                                  }`}
                                >
                                  <span className={`caption-4 ${picked ? "text-on-accent/80" : "text-muted"}`}>
                                    {d.toLocaleDateString(undefined, { weekday: "short" })}
                                  </span>
                                  <span className="title-2">{d.getDate()}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        <p className="caption-2 mt-3 text-muted">
                          {day ? "Calendly opens on this day after you send." : "Skip this and you'll see every open day instead."}
                        </p>
                      </>
                    )}

                    {slots && slotDays.length === 0 && (
                      <p className="body-6 mt-4 text-muted">
                        No open times in the next two weeks. Send your note and I&rsquo;ll suggest a time.
                      </p>
                    )}

                    {slots && slotDays.length > 0 && (
                      <>
                        <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4">
                          {slotDays.map((key) => {
                            const d = new Date(key);
                            const picked = shownDay === key;
                            return (
                              <li key={key}>
                                <button
                                  type="button"
                                  aria-pressed={picked}
                                  aria-label={d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
                                  onClick={() => {
                                    setDay(key);
                                    setSlot(null);
                                  }}
                                  className={`focus-ring flex w-full flex-col items-center rounded-xl border py-2 transition-[background-color,border-color,color,transform] duration-300 ease-out-soft active:scale-[0.98] ${
                                    picked ? "border-accent bg-accent text-on-accent" : "border-line hover:border-accent-text"
                                  }`}
                                >
                                  <span className={`caption-4 ${picked ? "text-on-accent/80" : "text-muted"}`}>
                                    {d.toLocaleDateString(undefined, { weekday: "short" })}
                                  </span>
                                  <span className="title-2">{d.getDate()}</span>
                                  <span className={`caption-5 ${picked ? "text-on-accent/80" : "text-muted"}`}>
                                    {d.toLocaleDateString(undefined, { month: "short" })}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>

                        {(["Morning", "Afternoon", "Evening"] as const).map((part) => {
                          const list = daySlots.filter((s) => partOfDay(s.start) === part);
                          if (!list.length) return null;
                          return (
                            <div key={part} className="mt-6">
                              <p className="caption-2 text-muted">{part}</p>
                              <ul className="mt-2 flex flex-wrap gap-2">
                                {list.map((s) => {
                                  const picked = slot?.start === s.start;
                                  return (
                                    <li key={s.start}>
                                      <button
                                        type="button"
                                        aria-pressed={picked}
                                        onClick={() => setSlot(picked ? null : s)}
                                        className={`focus-ring caption-1 rounded-full border px-3 py-2 transition-[background-color,border-color,color,transform] duration-300 ease-out-soft active:scale-[0.98] ${
                                          picked ? "border-accent bg-accent text-on-accent" : "border-line hover:border-accent-text"
                                        }`}
                                      >
                                        {timeOf(s.start)}
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          );
                        })}

                        <p className="caption-2 mt-6 text-muted">
                          {slot
                            ? `${new Date(slot.start).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} at ${timeOf(slot.start)}. You confirm it on Calendly after you send.`
                            : "Pick a time, or skip it and choose on Calendly after you send."}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-10 flex flex-col-reverse gap-4 border-t border-dashed border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="caption-2 text-muted">Your email is only used to reply to you.</p>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="focus-ring button-md inline-flex items-center gap-2 rounded-full bg-accent px-3 py-2 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending" : booking ? (slot ? "Send and book the call" : "Send and pick a time") : "Send"}
                    <PaperPlaneTilt size={18} weight="bold" aria-hidden />
                  </button>
                  {status === "error" && (
                    <p role="alert" className="caption-2 text-red-600 dark:text-red-400">
                      It didn&rsquo;t send. Try again, or email me at {profile.email}.
                    </p>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {calendly && <CalendlyModal url={calendly} onClose={closeCalendly} />}
    </div>
  );
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="body-5">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="caption-2 mt-2 text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * A green postage stamp with perforated edges, and a postmark that lands on it once the letter is sent.
 * The perforation is a mask: a grid of holes, kept only in the 4px padding around the stamp.
 */
function Stamp({ stamped, date }: { stamped: boolean; date: string }) {
  return (
    <div aria-hidden className="absolute right-4 top-4 sm:right-10 sm:top-10">
      <svg viewBox="0 0 120 40" className="absolute -left-28 top-10 hidden w-28 text-muted/50 sm:block" fill="none">
        {[8, 18, 28].map((y) => (
          <path key={y} d={`M0 ${y} q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} stroke="currentColor" strokeWidth="1.5" />
        ))}
      </svg>
      {/* The shadow sits on a wrapper, since the mask would cut off a shadow on the stamp itself. */}
      <div className="rotate-[4deg] [filter:drop-shadow(0_1px_2px_rgb(0_0_0/0.25))]">
        <div className="stamp-edge h-[88px] w-[72px] bg-[#f4f1ea] p-[6px]">
          <div className="flex size-full flex-col items-center justify-center gap-1 bg-accent text-white">
            <PaperPlaneTilt size={26} weight="bold" />
            <span className="text-[9px] font-semibold leading-none tracking-wide">Iloilo PH</span>
          </div>
        </div>
      </div>
      <svg
        viewBox="0 0 80 80"
        className={`absolute -left-8 top-8 size-20 text-muted transition-[opacity,transform] duration-500 ease-out-soft motion-reduce:transition-opacity ${
          stamped ? "scale-100 rotate-[-14deg] opacity-80" : "scale-125 rotate-[-30deg] opacity-0 motion-reduce:scale-100"
        }`}
      >
        <defs>
          <path id="postmark-arc" d="M40 40 m-27 0 a27 27 0 1 1 54 0 a27 27 0 1 1 -54 0" />
        </defs>
        <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="40" cy="40" r="21" fill="none" stroke="currentColor" strokeWidth="1" />
        <text fontSize="7.5" fill="currentColor" letterSpacing="1.5">
          <textPath href="#postmark-arc">SENT FROM SHAINATALISAY.VERCEL.APP</textPath>
        </text>
        <text x="40" y="43" textAnchor="middle" fontSize="8" fontWeight="600" fill="currentColor">
          {date.split(",")[0]}
        </text>
      </svg>
    </div>
  );
}
