import { leadership, otherRoles } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

const row = "grid gap-2 sm:grid-cols-[200px_1fr] sm:gap-8";

export default function Leadership() {
  return (
    <Section id="leadership" nav="experience" index="06" title="Leadership">
      <ol className="flex flex-col gap-12">
        {leadership.map((r) => (
          <li key={r.org}>
            <Reveal className={row}>
              <p className="caption-5 pt-1 font-mono text-muted">{r.timeline}</p>
              <div>
                <h3 className="title-1">{r.org}</h3>
                <p className="body-5 mt-1 text-muted">{r.role}</p>
                {r.previous && (
                  <p className="caption-2 mt-1 text-muted">
                    Previously {r.previous.role} · {r.previous.timeline}
                  </p>
                )}
                <ul className="mt-4 flex max-w-[680px] list-disc flex-col gap-2 pl-4 marker:text-muted">
                  {r.points.map((pt) => (
                    <li key={pt} className="body-6 text-muted">
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal className={`${row} mt-16`}>
        <p className="caption-5 pt-1 font-mono text-muted">Also</p>
        <ul className="flex flex-col gap-1">
          {otherRoles.map((r) => (
            <li key={r} className="body-6 text-muted">
              {r}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
