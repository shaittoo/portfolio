import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { testimonials } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

const INK = "#3a2f24";

/**
 * What people I've worked with say, as old letters on aged paper. The words are their real
 * recommendations, copied exactly, each linked to where it was posted. Their names are typed,
 * not drawn as signatures, so nothing looks signed that they didn't sign.
 */
export default function Testimonials({ index }: { index: string }) {
  if (testimonials.length === 0) return null;
  return (
    <Section id="testimonials" nav="work" index={index} title="What people say">
      {/* Side by side on wider screens, stacked on phones. */}
      <ul className="grid items-start gap-8 md:grid-cols-2 md:gap-6">
        {testimonials.map((t, i) => (
          <li key={t.name}>
            <Reveal>
              <figure
                className={`relative overflow-hidden px-6 pb-8 pt-7 shadow-[0_18px_40px_-18px_rgba(60,40,20,0.45),0_2px_4px_rgba(60,40,20,0.15)] sm:px-8 sm:pb-9 sm:pt-8 ${
                  i % 2 ? "md:rotate-[1deg]" : "md:-rotate-[0.8deg]"
                }`}
                style={{
                  color: INK,
                  backgroundColor: "#f3e8cf",
                  // Aged paper: brown stains toward the corners, faint ruled lines, and a fold across the middle.
                  backgroundImage: [
                    "radial-gradient(ellipse at 0% 0%, rgba(150,105,50,0.22), transparent 45%)",
                    "radial-gradient(ellipse at 100% 100%, rgba(150,105,50,0.25), transparent 50%)",
                    "radial-gradient(circle at 85% 20%, rgba(150,105,50,0.08), transparent 18%)",
                    "linear-gradient(180deg, transparent calc(50% - 1px), rgba(120,85,40,0.18) 50%, rgba(255,255,255,0.4) calc(50% + 1px), transparent calc(50% + 2px))",
                    "repeating-linear-gradient(180deg, transparent 0 25px, rgba(80,110,150,0.13) 25px 26px)",
                  ].join(","),
                }}
              >
                {/* A worn edge, darker right at the border of the sheet. */}
                <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0_0_40px_rgba(120,80,30,0.25)]" />

                <div className="relative flex items-start justify-between gap-6">
                  <p className="font-serif text-[10px] uppercase tracking-[0.25em] opacity-70">
                    A letter from
                    <br />
                    <span className="mt-1 inline-block text-[13px] normal-case tracking-normal opacity-100">{t.name}</span>
                  </p>
                  {/* Stamp and postmark. The postmark only says where it was posted. */}
                  <span aria-hidden className="relative mr-2 mt-0.5 shrink-0 origin-top-right scale-[0.8]">
                    <span className="grid h-16 w-13 rotate-3 place-items-center border-[3px] border-dotted border-[#f3e8cf] bg-[#5c7a5a] font-serif text-[10px] uppercase leading-tight tracking-wider text-[#f3e8cf] shadow-sm">
                      <span className="text-center">
                        Air
                        <br />
                        mail
                      </span>
                    </span>
                    <svg viewBox="0 0 80 80" className="absolute -left-9 top-3 size-[74px] -rotate-12 opacity-60">
                      <defs>
                        <path id={`pm-${i}`} d="M40,40 m-27,0 a27,27 0 1,1 54,0 a27,27 0 1,1 -54,0" />
                      </defs>
                      <circle cx="40" cy="40" r="34" fill="none" stroke={INK} strokeWidth="1.5" />
                      <circle cx="40" cy="40" r="20" fill="none" stroke={INK} strokeWidth="1" />
                      <text fontSize="8" fontWeight="700" fill={INK} fontFamily="Georgia, serif">
                        <textPath href={`#pm-${i}`} textLength={168} lengthAdjust="spacing">
                          LINKEDIN · RECOMMENDATION ·
                        </textPath>
                      </text>
                      <path d="M66,30 q10,-4 20,0 M66,40 q10,-4 20,0 M66,50 q10,-4 20,0" fill="none" stroke={INK} strokeWidth="1.2" />
                    </svg>
                  </span>
                </div>

                <blockquote className="relative mt-6 font-serif text-[15px] leading-[26px]">
                  <span aria-hidden className="float-left mr-1.5 mt-1 font-serif text-[44px] leading-[0.8] opacity-80">
                    {t.quote[0]}
                  </span>
                  <span className="sr-only">{t.quote[0]}</span>
                  {t.quote.slice(1)}
                </blockquote>

                <figcaption className="relative mt-7 flex flex-wrap items-end justify-between gap-3">
                  <div className="font-serif">
                    <p className="text-base">&mdash; {t.name}</p>
                    <p className="mt-0.5 text-[13px] opacity-75">{t.role}</p>
                    <p className="text-[13px] italic opacity-60">{t.relation}</p>
                  </div>
                  <a
                    href={t.source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex items-center gap-1 rounded font-serif text-[13px] underline decoration-[#3a2f24]/40 underline-offset-4 transition-colors duration-300 hover:decoration-[#3a2f24]"
                  >
                    {t.source.label}
                    <ArrowUpRight size={12} weight="bold" aria-hidden />
                  </a>
                </figcaption>
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
