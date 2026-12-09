import Image from "next/image";
import Link from "next/link";
import type { PostMeta } from "@/lib/posts";
import Reveal from "./Reveal";

/** Case study cards: headline, summary, year and reading time, with an optional image on the left. */
export default function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {posts.map((post, i) => (
        <li key={post.slug}>
          <Reveal delay={Math.min(i, 3) * 60}>
            <Link
              href={`/case-studies/${post.slug}`}
              className={`focus-ring group grid gap-5 rounded-3xl border border-line p-5 transition-[border-color,transform] duration-500 ease-out-soft hover:-translate-y-0.5 hover:border-accent-text/50 sm:p-6 ${
                post.cover ? "md:grid-cols-[minmax(0,340px)_1fr] md:gap-8" : ""
              }`}
            >
              {post.cover && (
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-surface">
                  <Image
                    src={post.cover}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 340px, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="flex min-w-0 flex-col justify-center">
                <h3 className="heading-6 sm:heading-5 text-balance">{post.title}</h3>
                <p className="body-3 mt-2 line-clamp-2 text-muted">{post.summary}</p>
                <p className="caption-2 mt-4 text-muted">
                  {post.published.slice(0, 4)} · {post.readMinutes} min read
                </p>
              </div>
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
