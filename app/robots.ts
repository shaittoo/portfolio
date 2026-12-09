import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Lets search engines crawl everything except the API, and points them to the sitemap. Served at /robots.txt. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
