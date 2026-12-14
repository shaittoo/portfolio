import Link from "next/link";
import { ArrowRight, Check, Plus } from "@phosphor-icons/react/dist/ssr";
import { offers, offersIntro } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import OfferScene, { type SceneKind } from "./OfferScene";

// One small animated picture per service, in the same order as `offers`.
const scenes: SceneKind[] = ["stack", "tools", "site", "ads"];

/**
 * Services. Each card leads with the visitor's problem, shows the real result as a small
 * animation, and keeps the details ("What you get") folded away until someone asks.
 */
export default function Offers({ index }: { index: string }) {
  return (
    <Section id="services" fill nav="services" index={index} title="What I can do" intro={offersIntro}>
      <ul className="grid items-start gap-4 md:grid-cols-2">
        {offers.map((offer, i) => (
          <li key={offer.title}>
            <Reveal
              delay={(i % 2) * 80}
              className="group/card flex h-full flex-col rounded-3xl border border-line p-6 transition-[border-color,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-accent-text/40 sm:p-7"
            >
              <p className="title-4 text-accent-text">{offer.need}</p>
              <h3 className="heading-5 mt-1">{offer.title}</h3>
              <div className="mt-5">
                <OfferScene kind={scenes[i % scenes.length]} />
              </div>
              <p className="body-4 mt-5 text-muted">{offer.pitch}</p>
              <p className="caption-1 mt-2 text-muted">Result from {offer.proofSource}</p>

              <details className="group/details mt-auto border-t border-line pt-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="focus-ring button-sm flex cursor-pointer list-none items-center justify-between rounded-md">
                  What you get
                  <Plus
                    size={16}
                    weight="bold"
                    aria-hidden
                    className="text-accent-text transition-transform duration-300 ease-out-soft group-open/details:rotate-45"
                  />
                </summary>
                <ul className="mt-3 flex flex-col gap-2">
                  {offer.includes.map((item) => (
                    <li key={item} className="body-5 flex items-start gap-2">
                      <Check size={16} weight="bold" aria-hidden className="mt-1 shrink-0 text-accent-text" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="body-5 mt-3 text-muted">{offer.proof}</p>
              </details>
            </Reveal>
          </li>
        ))}
      </ul>
      <Link
        href="/work-with-me"
        className="focus-ring button-md group mt-8 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 transition-colors duration-300 ease-out-soft hover:bg-surface"
      >
        See packages and prices
        <ArrowRight size={16} aria-hidden className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5" />
      </Link>
    </Section>
  );
}
