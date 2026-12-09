import type { ReactNode } from "react";
import Reveal from "./Reveal";
import SectionTitle from "./SectionTitle";

export default function Section({
  id,
  nav,
  index,
  title,
  intro,
  action,
  fill = false,
  children,
}: {
  id: string;
  /** Which nav item is marked current while this section is on screen. */
  nav: string;
  index: string;
  title: string;
  intro?: string;
  /** Shown to the right of the title, e.g. a "See all" link. */
  action?: ReactNode;
  /** Title fills in letter by letter on scroll. Kept to the top sections so it stays special. */
  fill?: boolean;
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
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          {fill ? (
            <SectionTitle id={`${id}-title`} title={title} className="heading-4 sm:heading-3" />
          ) : (
            <h2 id={`${id}-title`} className="heading-4 sm:heading-3">
              {title}
            </h2>
          )}
          {action}
        </div>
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
