import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/projects";
import { getAllPosts } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

/** Every public page, so Google can find them all. Served at /sitemap.xml. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/work-with-me`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/projects`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/resume`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/creative`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/gear`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const projects: MetadataRoute.Sitemap = getAllProjects().map((p) => ({
    url: `${SITE_URL}/projects/${p.slug}`,
    lastModified: p.published ? new Date(p.published) : undefined,
    changeFrequency: "yearly",
    priority: 0.8,
  }));

  const posts = getAllPosts();
  const caseStudies: MetadataRoute.Sitemap = posts.length
    ? [
        { url: `${SITE_URL}/case-studies`, changeFrequency: "monthly", priority: 0.6 },
        ...posts.map((p) => ({
          url: `${SITE_URL}/case-studies/${p.slug}`,
          lastModified: new Date(p.published),
          changeFrequency: "yearly" as const,
          priority: 0.6,
        })),
      ]
    : [];

  return [...pages, ...projects, ...caseStudies];
}
