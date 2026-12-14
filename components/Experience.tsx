import { experience } from "@/data/portfolio";
import Section from "./Section";
import Reveal from "./Reveal";
import ExperienceRoad from "./ExperienceRoad";

export default function Experience({ index }: { index: string }) {
  return (
    <Section id="experience" nav="experience" index={index} title="Experience" intro="Newest first.">
      <Reveal>
        <ExperienceRoad jobs={experience} />
      </Reveal>
    </Section>
  );
}
