import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProjects, getProject } from "@/lib/projects";
import Article from "@/components/Article";

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) return {};
  const { title, summary, cover } = project.meta;
  return {
    title: `${title} | Shaina Talisay`,
    description: summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: `${title} | Shaina Talisay`,
      description: summary,
      url: `/projects/${slug}`,
      type: "article",
      // The project's own cover makes a better preview than the generic site card.
      ...(cover ? { images: [{ url: cover, alt: `${title} cover` }] } : {}),
    },
    twitter: { card: "summary_large_image", title: `${title} | Shaina Talisay`, description: summary },
  };
}

// The page itself stays synchronous so Next can render its shell instantly.
// Reading `params` happens inside <ProjectContent>, behind a Suspense boundary.
export default function ProjectPage(props: PageProps<"/projects/[slug]">) {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-16 pt-32 sm:pt-36">
      <Suspense fallback={<Skeleton />}>
        <ProjectContent params={props.params} />
      </Suspense>
    </article>
  );
}

type Params = PageProps<"/projects/[slug]">["params"];

async function ProjectContent({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const { meta, content } = project;

  return (
    <Article
      back={{ href: "/#work", label: "Back to work" }}
      meta={[meta.timeline, `${meta.readMinutes} min read`].filter(Boolean).join(" · ")}
      title={meta.title}
      eyebrow={
        <>
          {meta.role && <span className="block">{meta.role}</span>}
          {meta.team && <span className="block text-muted">Team: {meta.team}</span>}
        </>
      }
      summary={meta.summary}
      content={content}
    />
  );
}

function Skeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-10 w-1/2 rounded bg-current opacity-10" />
      <div className="mt-4 h-5 w-3/4 rounded bg-current opacity-10" />
      <div className="mt-10 h-64 rounded bg-current opacity-10" />
    </div>
  );
}
