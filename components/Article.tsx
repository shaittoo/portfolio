import type { ReactNode } from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowUpRight, CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { slugify, tableOfContents, textOf } from "@/lib/headings";
import Gallery from "./Gallery";
import ScrollShot from "./ScrollShot";
import Comments from "./Comments";

/** Headings get ids so the table of contents can link to them. */
function heading(Tag: "h2" | "h3") {
  function Heading({ children }: { children?: ReactNode }) {
    return (
      <Tag id={slugify(textOf(children))} className="scroll-mt-28">
        {children}
      </Tag>
    );
  }
  return Heading;
}
/** A "Visit the site" link for a live project, used inside MDX: <VisitSite href="https://..." /> */
function VisitSite({ href, label = "Visit the site" }: { href: string; label?: string }) {
  return (
    <p className="not-prose">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring body-5 inline-flex items-center gap-1 rounded py-2 font-medium text-accent-text underline decoration-accent-text/30 decoration-2 underline-offset-4 transition-colors duration-300 ease-out-soft hover:decoration-accent-text"
      >
        {label}
        <ArrowUpRight size={14} weight="bold" aria-hidden />
      </a>
    </p>
  );
}

const mdxComponents = { Gallery, ScrollShot, VisitSite, h2: heading("h2"), h3: heading("h3") };

/** Shared layout for project pages and case studies. */
export default function Article({
  back,
  meta,
  title,
  eyebrow,
  summary,
  content,
  commentsTerm,
}: {
  back: { href: string; label: string };
  meta: string;
  title: string;
  eyebrow?: ReactNode;
  summary?: string;
  content: string;
  /** Set to show Giscus comments for this page. */
  commentsTerm?: string;
}) {
  const toc = tableOfContents(content);

  return (
    <>
      <Link
        href={back.href}
        className="focus-ring caption-1 inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 transition-colors duration-300 ease-out-soft hover:border-accent-text/50 hover:text-accent-text"
      >
        <CaretLeft size={14} aria-hidden />
        {back.label}
      </Link>

      <p className="caption-2 mt-12 text-muted">{meta}</p>
      <h1 className="heading-3 sm:heading-2 mt-3 text-balance">{title}</h1>
      {eyebrow && <p className="caption-4 mt-5 font-mono uppercase tracking-widest text-accent-text">{eyebrow}</p>}
      {summary && <p className="body-3 sm:title-2 mt-3 text-muted sm:font-normal">{summary}</p>}

      {toc.length > 0 && (
        <details open className="group mt-10 rounded-2xl bg-surface">
          <summary className="focus-ring caption-1 flex cursor-pointer list-none items-center gap-2 rounded-2xl px-5 py-4 text-muted [&::-webkit-details-marker]:hidden">
            <span className="inline-block transition-transform duration-300 ease-out-soft group-open:rotate-90" aria-hidden>
              ▶
            </span>
            Table of contents
          </summary>
          <ol className="flex flex-col gap-2 px-5 pb-5 pl-11">
            {toc.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="body-5 underline decoration-line underline-offset-4 hover:text-accent-text hover:decoration-accent-text">
                  {h.text}
                </a>
                {h.children.length > 0 && (
                  <ol className="mt-2 flex flex-col gap-2 pl-5">
                    {h.children.map((c) => (
                      <li key={c.id}>
                        <a href={`#${c.id}`} className="body-6 text-muted underline decoration-line underline-offset-4 hover:text-accent-text hover:decoration-accent-text">
                          {c.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        </details>
      )}

      <div className="prose prose-lg mt-12 max-w-none dark:prose-invert prose-a:text-accent-text">
        {/* blockJS: false lets pages pass data to components like <Gallery images={[...]} />.
            The library still blocks dangerous code (eval, require, process) by default. */}
        <MDXRemote source={content} components={mdxComponents} options={{ blockJS: false }} />
      </div>

      {commentsTerm && <Comments term={commentsTerm} />}
    </>
  );
}

export function formatDate(iso?: string) {
  if (!iso) return null;
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
