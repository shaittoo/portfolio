import fs from "fs";
import path from "path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content/projects");

export type ProjectMeta = {
  slug: string;
  title: string;
  summary: string;
  role: string;
  team: string;
  timeline: string;
  stack: string[];
  order: number;
  featured: boolean;
  cover?: string;
  links?: { repo?: string; live?: string };
  /** Date the write-up was published, as YYYY-MM-DD. */
  published?: string;
  /** Estimated reading time, from the word count at about 220 words a minute. */
  readMinutes: number;
};

export function readMinutes(text: string) {
  const words = text
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ") // hidden MDX comments
    .replace(/<Gallery[\s\S]*?\/>/g, " ")
    .replace(/<VisitSite[\s\S]*?\/>/g, " ")
    .replace(/<ScrollShot[\s\S]*?\/>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function getAllProjects(): ProjectMeta[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
      return { slug: file.replace(/\.mdx$/, ""), ...data, readMinutes: readMinutes(content) } as ProjectMeta;
    })
    .sort((a, b) => a.order - b.order);
}

export function getProject(slug: string) {
  const file = path.join(DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { meta: { slug, ...data, readMinutes: readMinutes(content) } as ProjectMeta, content };
}
