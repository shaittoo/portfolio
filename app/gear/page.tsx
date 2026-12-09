import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { gear, gearIntro, type GearItem } from "@/data/gear";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Gear | Shaina Talisay",
  description: gearIntro,
  alternates: { canonical: "/gear" },
};

export default function GearPage() {
  const [hero, ...rest] = gear;

  return (
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-32 sm:px-6 sm:pt-36">
      <Reveal>
        <Link
          href="/"
          className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
        >
          <ArrowLeft size={14} aria-hidden />
          Back to home
        </Link>
        <h1 className="heading-3 sm:heading-2 hero-gradient mt-6 pb-1">Gear</h1>
        <p className="body-3 sm:title-2 mt-4 max-w-[680px] text-muted sm:font-normal">{gearIntro}</p>
      </Reveal>

      <div className="mt-16 flex justify-between font-mono text-xs uppercase tracking-widest text-muted">
        <span>My kit</span>
        <span className="opacity-60">{String(gear.length).padStart(2, "0")} items</span>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <li className="col-span-2 lg:row-span-2">
          <Card item={hero} n={1} big />
        </li>
        {rest.map((item, i) => (
          <li key={item.name}>
            <Card item={item} n={i + 2} />
          </li>
        ))}
      </ul>
    </main>
  );
}

function Card({ item, n, big = false }: { item: GearItem; n: number; big?: boolean }) {
  return (
    <Reveal delay={big ? 0 : n * 50} className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface">
      {/* mix-blend-multiply makes the photos' white backgrounds melt into the card.
          In dark mode the photo sits on a light panel, since multiply would darken it. */}
      <div className={`relative dark:bg-[#ecebe7] ${big ? "aspect-square lg:aspect-auto lg:flex-1" : "aspect-square"}`}>
        <span className="absolute left-4 top-3 sm:left-6 sm:top-5 z-10 font-mono text-xs sm:text-sm text-muted/50 dark:text-neutral-400">
          {String(n).padStart(2, "0")}
        </span>
        {item.image && (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes={big ? "(min-width: 1024px) 520px, 100vw" : "(min-width: 1024px) 260px, 50vw"}
            className={`object-contain mix-blend-multiply ${big ? "p-8 sm:p-12" : "p-6 sm:p-10"}`}
          />
        )}
      </div>
      <div className={`border-t border-line ${big ? "px-6 py-5 sm:px-7 sm:py-6" : "px-4 py-4 sm:px-6 sm:py-5"}`}>
        <h2 className={`font-semibold tracking-tight ${big ? "text-xl" : "text-base"}`}>{item.name}</h2>
        <p className={`mt-1.5 text-muted ${big ? "body-3" : "body-6"}`}>{item.note}</p>
      </div>
    </Reveal>
  );
}
