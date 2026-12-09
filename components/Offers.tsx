import { ArrowRight, ChartLineUp, Check, Gauge, Browser, StackSimple } from "@phosphor-icons/react/dist/ssr";
import { offers, offersIntro, profile } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

const icons = [StackSimple, Gauge, Browser, ChartLineUp];

/** Services: what you offer, what is included, one real result, and a direct way to ask about it. */
export default function Offers({ index }: { index: string }) {
  return (
    <Section id="services" fill nav="services" index={index} title="What I can do" intro={offersIntro}>
      <ul className="grid gap-4 md:grid-cols-2">
        {offers.map((offer, i) => {
          const Icon = icons[i % icons.length];
          return (
            <li key={offer.title}>
              <Reveal delay={(i % 2) * 80} className="flex h-full flex-col rounded-3xl border border-line p-6 sm:p-8">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-accent/10 text-accent-text">
                  <Icon size={20} weight="bold" aria-hidden />
                </span>
                <h3 className="heading-5 mt-6">{offer.title}</h3>
                <p className="body-4 mt-3 text-muted">{offer.pitch}</p>
                <ul className="mt-5 flex flex-col gap-2">
                  {offer.includes.map((item) => (
                    <li key={item} className="body-5 flex items-start gap-2">
                      <Check size={16} weight="bold" aria-hidden className="mt-1 shrink-0 text-accent-text" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <p className="rounded-2xl bg-surface p-4">
                    <span className="caption-4 block font-mono uppercase tracking-wider text-accent-text">
                      Result · {offer.proofSource}
                    </span>
                    <span className="body-5 mt-2 block">{offer.proof}</span>
                  </p>
                  <a
                    href={`mailto:${profile.email}?subject=${encodeURIComponent(`Inquiry: ${offer.title}`)}`}
                    className="focus-ring button-sm group mt-4 inline-flex items-center gap-1.5 rounded-full text-accent-text"
                  >
                    Ask about this
                    <ArrowRight size={14} aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
                  </a>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
