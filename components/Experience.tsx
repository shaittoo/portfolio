import { education, experience } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";

const row = "grid gap-2 sm:grid-cols-[200px_1fr] sm:gap-8";

export default function Experience() {
  return (
    <Section id="experience" nav="experience" index="04" title="Experience">
      <ol className="flex flex-col gap-12">
        {experience.map((job) => (
          <li key={job.company}>
            <Reveal className={row}>
              <p className="caption-5 pt-1 font-mono text-muted">{job.timeline}</p>
              <div>
                <h3 className="title-1">{job.company}</h3>
                <p className="body-5 mt-1 text-muted">{job.role}</p>
                <ul className="mt-4 flex max-w-[680px] list-disc flex-col gap-2 pl-4 marker:text-muted">
                  {job.points.map((pt) => (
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
        <p className="caption-5 pt-1 font-mono text-muted">{education.timeline}</p>
        <div>
          <h3 className="title-1">{education.school}</h3>
          <p className="body-5 mt-1 text-muted">{education.degree}</p>
        </div>
      </Reveal>
    </Section>
  );
}
