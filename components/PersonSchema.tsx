import { profile } from "@/data/portfolio";
import { SITE_URL } from "@/lib/site";

/**
 * Structured data that tells Google who this site is about: name, job, location, school, and profiles.
 * It can help Google connect your name searches to this site and your GitHub and LinkedIn.
 */
export default function PersonSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    image: `${SITE_URL}/shainaphoto.jpeg`,
    jobTitle: "Software Engineer",
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressCountry: "PH" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "University of the Philippines Visayas" },
    knowsAbout: ["Next.js", "React", "TypeScript", "Firebase", "Technical SEO", "Google Analytics 4"],
    sameAs: profile.links.map((l) => l.href),
  };
  return (
    <script
      type="application/ld+json"
      // Escape "<" so nothing in the data can close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
