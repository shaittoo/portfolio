import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPost } from "@/lib/posts";
import { getProject } from "@/lib/projects";
import Article, { formatDate } from "@/components/Article";

export function generateStaticParams() {
  const posts = getAllPosts().map((p) => ({ slug: p.slug }));
  // With cacheComponents, an empty list can fail the build. Until the first post exists,
  // pre-render one placeholder path that simply returns a 404.
  return posts.length > 0 ? posts : [{ slug: "coming-soon" }];
}

export async function generateMetadata(props: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return { title: `${post.meta.title} | Shaina Talisay`, description: post.meta.summary };
}

export default function CaseStudyPage(props: PageProps<"/case-studies/[slug]">) {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-16 pt-32 sm:pt-36">
      <Suspense fallback={null}>
        <PostContent params={props.params} />
      </Suspense>
    </article>
  );
}

type Params = PageProps<"/case-studies/[slug]">["params"];

async function PostContent({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { meta, content } = post;
  const project = meta.project ? getProject(meta.project) : null;

  return (
    <Article
      back={{ href: "/case-studies", label: "Back to case studies" }}
      meta={[formatDate(meta.published), `${meta.readMinutes} min read`].filter(Boolean).join(" · ")}
      title={meta.title}
      eyebrow={
        project ? (
          <Link href={`/projects/${meta.project}`} className="hover:underline">
            From the {project.meta.title} project ↗
          </Link>
        ) : undefined
      }
      summary={meta.summary}
      content={content}
      commentsTerm={`case-study:${slug}`}
    />
  );
}
