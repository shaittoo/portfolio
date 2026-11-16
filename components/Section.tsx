import type { ReactNode } from "react";
import Reveal from "./Reveal";

export default function Section({
  id,
  nav,
  index,
  title,
  intro,
  children,
}: {
  id: string;
  /** Which nav item is marked current while this section is on screen. */
  nav: string;
  index: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-nav={nav}
      aria-labelledby={`${id}-title`}
      className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <Reveal>
        <p className="caption-4 font-mono text-muted">{index}</p>
        <h2 id={`${id}-title`} className="heading-4 sm:heading-3 mt-2">
          {title}
        </h2>
        {intro && <p className="body-3 mt-4 max-w-[680px] text-muted">{intro}</p>}
      </Reveal>
      <div className="mt-10 sm:mt-12">{children}</div>
    </section>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="caption-4 rounded-full border border-line px-2 py-1 text-muted">{children}</li>
  );
}
