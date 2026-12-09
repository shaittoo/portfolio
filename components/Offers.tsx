import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react/dist/ssr";
import { offers, offersIntro } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import OfferScene, { type SceneKind } from "./OfferScene";

// One small animated picture per service, in the same order as `offers`.
const scenes: SceneKind[] = ["stack", "tools", "site", "ads"];

/** Services: what you offer, what is included, and one real result. */
export default function Offers({ index }: { index: string }) {
  return (
    <Section id="services" fill nav="services" index={index} title="What I can do" intro={offersIntro}>
      <ul className="grid gap-4 md:grid-cols-2">
        {offers.map((offer, i) => {
          return (
            <li key={offer.title}>
              <Reveal delay={(i % 2) * 80} className="flex h-full flex-col rounded-3xl border border-line p-6 sm:p-8">
                <OfferScene kind={scenes[i % scenes.length]} />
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
                </div>
              </Reveal>
            </li>
          );
        })}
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
