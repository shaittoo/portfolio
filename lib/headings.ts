import type { ReactNode } from "react";
import { isValidElement } from "react";

/** "The hardest problem: deploying on Linux kernel 6.12" -> "the-hardest-problem-deploying-on-linux-kernel-6-12" */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Plain text of a React node, for building heading ids. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

export type TocItem = { id: string; text: string; children: { id: string; text: string }[] };

/** Builds the table of contents from the ## and ### headings in an MDX file. */
export function tableOfContents(mdx: string): TocItem[] {
  const withoutComments = mdx.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/```[\s\S]*?```/g, "");
  const toc: TocItem[] = [];
  for (const line of withoutComments.split("\n")) {
    const m = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (!m) continue;
    const text = m[2].replace(/[`*_]/g, "");
    const item = { id: slugify(text), text };
    if (m[1] === "##") toc.push({ ...item, children: [] });
    else if (toc.length) toc[toc.length - 1].children.push(item);
  }
  return toc;
}
