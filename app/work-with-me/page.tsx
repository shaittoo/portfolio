import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import Section from "@/components/Section";
import Reveal from "@/components/Reveal";

/*
 * Everything you need to fill in or change lives here.
 * Replace each placeholder before you push this page live.
 */
const config = {
  // No intake form yet, so "Start a project" opens the booking calendar. Swap in a form link later if you make one.
  intakeFormUrl: "https://calendly.com/talisayshaina8/30min",
  email: "talisayshaina8@gmail.com",
  paymentMethod: "Wise or PayPal",
  timezoneAnswer:
    "I'm based in the Philippines (UTC+8) and schedule calls during US mornings, so we can meet live when it suits you.",
  prices: {
    audit: "$150 to $250",
    build: "From $800",
    care: "From $120",
    careUnit: "/month",
  },
  // Bettar results, approved by Bettar. Each is { value, label }. Empty list shows a RESULTS_PLACEHOLDER block.
  bettarResults: [
    { value: "235", label: "Leads from Local Services Ads" },
    { value: "108", label: "Booked jobs from those leads" },
    { value: "$56,922", label: "Billed from those jobs" },
    { value: "95", label: "Form submissions from Google search" },
  ] as { value: string; label: string }[],
  bettarResultsNote: "Local Services Ads: Feb to Oct 2026, on $8,404 in ad spend. Google search: Jan to Sep 2026.",
};

export const metadata: Metadata = {
  title: "Work with me | Shaina Talisay",
  description:
    "Websites that get small service businesses found and booked. Site audits, Next.js builds with SEO and Google Search Console setup, and monthly care.",
  alternates: { canonical: "/work-with-me" },
};

const packages = [
  {
    name: "Audit",
    price: config.prices.audit,
    note: "Credited to Build",
    time: "3 to 5 days",
    includes: [
      "Review of your current site",
      "Google Business Profile and search visibility check",
      "Written report with a priority fix list",
    ],
  },
  {
    name: "Build",
    price: config.prices.build,
    note: "Up to 5 pages",
    time: "3 to 5 weeks",
    featured: true,
    includes: [
      "Design and build of up to 5 pages in Next.js",
      "Mobile-ready on every screen",
      "On-page SEO and Google Search Console setup",
      "Contact or booking form",
      "2 rounds of revisions",
    ],
  },
  {
    name: "Monthly care",
    price: config.prices.care,
    unit: config.prices.careUnit,
    note: "Cancel with 30 days notice",
    time: "Ongoing",
    includes: ["Updates and fixes", "SEO checks", "Google Business Profile posts", "Short monthly report"],
  },
];

const steps = [
  { title: "Inquiry", text: "You book a call or send me an email." },
  { title: "Discovery call", text: "Free, 30 minutes." },
  { title: "Paid audit", text: "Optional, and credited to the build." },
  { title: "Proposal", text: "Within 48 hours." },
  { title: "Contract and 50% deposit", text: "We sign, and the work is booked." },
  { title: "Onboarding", text: "A questionnaire, access to your accounts, and a kickoff call." },
  { title: "Delivery", text: "Milestones and weekly updates." },
  { title: "Handover", text: "A guide, a walkthrough video, and everything in your name." },
  { title: "Ongoing", text: "Optional monthly care." },
];

const faqs = [
  {
    q: "Do I need to share my passwords?",
    a: "No. You add me as a user on your accounts, and everything stays in your name.",
  },
  { q: "What time zone do you work in?", a: config.timezoneAnswer },
  {
    q: "How do payments work?",
    a: `50% to start, 50% before launch. Invoices through ${config.paymentMethod}.`,
  },
  { q: "Who owns the website?", a: "You do, after the final payment." },
];

const primaryButton =
  "focus-ring button-md inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]";

function StartButton() {
  return (
    <a href={config.intakeFormUrl} className={primaryButton}>
      Start a project
      <ArrowRight size={18} weight="bold" aria-hidden />
    </a>
  );
}

export default function WorkWithMePage() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      {/* 1. Hero */}
      <div className="mx-auto w-full max-w-5xl px-4 pt-32 sm:px-6 sm:pt-36">
        <Reveal>
          <Link
            href="/"
            className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
          >
            <ArrowLeft size={14} aria-hidden />
            Back to home
          </Link>
          <h1 className="heading-3 sm:heading-2 hero-gradient mt-6 max-w-[820px] pb-1">
            Websites that get small service businesses found and booked.
          </h1>
          <p className="body-3 sm:title-2 mt-5 max-w-[680px] text-muted sm:font-normal">
            I design and build fast, mobile-ready websites, then set up the SEO and Google tools so customers can
            actually find you.
          </p>
          <div className="mt-8">
            <StartButton />
          </div>
        </Reveal>
      </div>

      {/* 2. Packages */}
      <Section id="packages" nav="work-with-me" index="01" title="Packages">
        <ul className="grid gap-4 md:grid-cols-3">
          {packages.map((p, i) => (
            <li key={p.name}>
              <Reveal
                delay={i * 80}
                className={`flex h-full flex-col rounded-3xl border p-6 sm:p-7 ${
                  p.featured ? "border-accent-text/50 bg-accent/5" : "border-line"
                }`}
              >
                <h3 className="title-1">{p.name}</h3>
                <p className="heading-5 mt-4 text-accent-text [overflow-wrap:anywhere]">
                  {p.price}
                  {"unit" in p && p.unit && <span className="body-5 text-muted">{p.unit}</span>}
                </p>
                <p className="caption-1 mt-1 text-muted">{p.note}</p>
                <ul className="mt-6 flex flex-col gap-2.5">
                  {p.includes.map((item) => (
                    <li key={item} className="body-5 flex items-start gap-2">
                      <Check size={16} weight="bold" aria-hidden className="mt-1 shrink-0 text-accent-text" />
                      {item}
                    </li>
                  ))}
                </ul>
                {/* mt-auto pins the timeline to the bottom; pt-6 keeps a gap even on the longest card. */}
                <div className="mt-auto pt-6">
                  <p className="caption-1 border-t border-line pt-4 text-muted">
                    <span className="text-foreground">Timeline:</span> {p.time}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="body-6 mt-6 text-muted">
          Not included unless quoted: paid ads, copywriting, logo design, hosting and domain fees, client portals.
        </p>
      </Section>

      {/* 3. Case study */}
      <Section id="results" nav="work-with-me" index="02" title="Case study: Bettar Appliance Master">
        <Reveal className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-start md:gap-10">
          <div className="relative aspect-video overflow-hidden rounded-3xl border border-line bg-surface">
            <Image
              src="/images/projects/bettar/cover-home.jpg"
              alt="The bettarservices.com home page I designed and built"
              fill
              sizes="(min-width: 768px) 520px, 100vw"
              className="object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <p className="body-4">
              I was the only developer. I designed and built the company website in Next.js, set up SEO and Google
              Search Console, managed the Google Business Profile, and ran Google Local Services Ads, from the budget
              and account management to tracking and analyzing the results.
            </p>

            {config.bettarResults.length > 0 ? (
              <dl className="mt-6 grid grid-cols-2 gap-3">
                {config.bettarResults.map((r) => (
                  <div key={r.label} className="rounded-2xl bg-surface p-4">
                    <dt className="caption-1 text-muted">{r.label}</dt>
                    <dd className="heading-5 mt-1 text-accent-text">{r.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {config.bettarResults.length > 0 ? (
              <p className="caption-1 mt-3 text-muted">{config.bettarResultsNote}</p>
            ) : (
              <p className="caption-1 mt-6 rounded-2xl border-2 border-dashed border-line p-4 font-mono text-muted">
                RESULTS_PLACEHOLDER
              </p>
            )}

            <Link
              href="/projects/bettar"
              className="focus-ring body-5 mt-6 inline-flex items-center gap-1 rounded py-2 font-medium text-accent-text underline decoration-accent-text/30 decoration-2 underline-offset-4 transition-colors duration-300 ease-out-soft hover:decoration-accent-text"
            >
              Read the full case study
              <ArrowUpRight size={14} weight="bold" aria-hidden />
            </Link>
          </div>
        </Reveal>
      </Section>

      {/* 4. How I work */}
      <Section id="how-i-work" nav="work-with-me" index="03" title="How I work">
        <ol className="grid gap-x-10 md:grid-cols-2">
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex gap-4 pb-8 last:pb-0 md:[&:nth-last-child(2)]:pb-0">
              {/* Line joining this step to the next one */}
              {i < steps.length - 1 && (
                <span aria-hidden className="absolute left-[17px] top-10 h-[calc(100%-2.5rem)] w-px bg-line md:hidden" />
              )}
              <span className="title-4 flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
                {i + 1}
              </span>
              <div className="min-w-0 pt-1.5">
                <h3 className="title-3">{s.title}</h3>
                <p className="body-6 mt-1 text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* 5. FAQ */}
      <Section id="faq" nav="work-with-me" index="04" title="Questions">
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="focus-ring title-3 flex cursor-pointer list-none items-center justify-between gap-4 rounded [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="text-xl leading-none text-muted transition-transform duration-300 ease-out-soft group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="body-5 mt-3 max-w-[680px] text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* 6. Final call to action */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-6">
        <Reveal className="rounded-3xl bg-accent/10 px-6 py-10 text-center sm:px-10 sm:py-14">
          <h2 className="heading-4 sm:heading-3">Have a project in mind?</h2>
          <div className="mt-6 flex flex-col items-center gap-4">
            <StartButton />
            <a
              href={`mailto:${config.email}`}
              className="focus-ring body-5 inline-flex items-center gap-1.5 rounded text-muted underline decoration-line underline-offset-4 transition-colors duration-300 ease-out-soft hover:text-foreground"
            >
              <EnvelopeSimple size={16} aria-hidden />
              {config.email}
            </a>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
