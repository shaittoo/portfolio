import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getAllPosts } from "@/lib/posts";
import PostList from "@/components/PostList";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Case studies | Shaina Talisay",
  description: "Breakdowns of the problems Shaina Talisay worked on, the systems she built, and the engineering decisions behind them.",
  alternates: { canonical: "/case-studies" },
};

export default function CaseStudiesPage() {
  const posts = getAllPosts();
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
        <h1 className="heading-3 sm:heading-2 hero-gradient mt-6 pb-1">Case studies</h1>
        <p className="body-3 sm:title-2 mt-4 max-w-[680px] text-muted sm:font-normal">
          Breakdowns of the problems I worked on, the systems I built, and the engineering decisions behind them.
        </p>
      </Reveal>
      <div className="mt-12">
        {posts.length > 0 ? <PostList posts={posts} /> : <p className="body-3 text-muted">The first write-ups are on the way.</p>}
      </div>
    </main>
  );
}
