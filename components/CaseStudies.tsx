import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getAllPosts } from "@/lib/posts";
import Section from "./Section";
import PostList from "./PostList";

const ON_HOMEPAGE = 3;

/** Homepage list of the latest case studies. Hidden until the first one is published. */
export function hasCaseStudies() {
  return getAllPosts().length > 0;
}

export default function CaseStudies({ index }: { index: string }) {
  const posts = getAllPosts();
  if (posts.length === 0) return null;

  return (
    <Section
      id="case-studies"
      fill
      nav="work"
      index={index}
      title="Case studies"
      intro="Breakdowns of the problems I worked on, the systems I built, and the engineering decisions behind them."
      action={
        posts.length > ON_HOMEPAGE ? (
          <Link
            href="/case-studies"
            className="focus-ring body-2 inline-flex items-center gap-1.5 rounded-full underline decoration-line decoration-2 underline-offset-8 transition-colors duration-300 ease-out-soft hover:text-accent-text hover:decoration-accent-text"
          >
            See all case studies
            <ArrowRight size={16} aria-hidden />
          </Link>
        ) : undefined
      }
    >
      <PostList posts={posts.slice(0, ON_HOMEPAGE)} />
    </Section>
  );
}
