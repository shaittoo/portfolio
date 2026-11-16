import Image from "next/image";
import { ArrowUpRight, FigmaLogo } from "@phosphor-icons/react/dist/ssr";
import { designWork } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

export default function DesignWork() {
  return (
    <Section id="design" nav="work" index="03" title="Design and prototypes">
      <ul className="grid gap-4 sm:grid-cols-2">
        {designWork.map((d, i) => {
          const inner = (
            <>
              {/* rounded-3xl card, p-2 gap: frame is 24 − 8 = 16px (rounded-2xl). */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
                {d.image ? (
                  <Image src={d.image} alt={d.title} fill className="object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
                    <FigmaLogo size={32} aria-hidden />
                    <span className="caption-5">[TODO] Screenshot</span>
                  </div>
                )}
              </div>
              <div className="flex items-start justify-between gap-4 px-4 pb-4 pt-6">
                <div>
                  <h3 className="title-2">{d.title}</h3>
                  <p className="body-6 mt-1 text-muted">{d.description}</p>
                </div>
                {d.href && <ArrowUpRight size={20} aria-hidden className="shrink-0" />}
              </div>
            </>
          );
          const card = "block h-full rounded-3xl border border-line p-2";
          return (
            <li key={i}>
              <Reveal delay={(i % 2) * 80} className="h-full">
                {d.href ? (
                  <a
                    href={d.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${card} focus-ring transition-[transform,border-color] duration-500 ease-out-soft hover:-translate-y-1 hover:border-foreground/25 active:scale-[0.98]`}
                  >
                    {inner}
                  </a>
                ) : (
                  <div className={card}>{inner}</div>
                )}
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
