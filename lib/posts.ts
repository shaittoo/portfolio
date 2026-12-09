import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { readMinutes } from "./projects";

// Case studies: standalone write-ups about one problem, separate from project pages.
const DIR = path.join(process.cwd(), "content/case-studies");

export type PostMeta = {
  slug: string;
  title: string;
  summary: string;
  /** YYYY-MM-DD */
  published: string;
  /** Optional image for the list card. Path under /public. */
  cover?: string;
  /** Slug of the related project, if any (links to /projects/<slug>). */
  project?: string;
  readMinutes: number;
};

function files() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR).filter((f) => f.endsWith(".mdx"));
}

export function getAllPosts(): PostMeta[] {
  return files()
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
      return { slug: file.replace(/\.mdx$/, ""), ...data, readMinutes: readMinutes(content) } as PostMeta;
    })
    .sort((a, b) => (a.published < b.published ? 1 : -1));
}

export function getPost(slug: string) {
  const file = path.join(DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { meta: { slug, ...data, readMinutes: readMinutes(content) } as PostMeta, content };
}
