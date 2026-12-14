import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import { profile } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Resume | Shaina Talisay",
  description: "Shaina Talisay's resume: software engineer with Next.js, TypeScript, and full stack experience. Download the PDF.",
  alternates: { canonical: "/resume" },
};

// Copied from public/resume.pdf so the page and the download say the same thing.
// When you update the PDF, update this too.
const skills: [string, string][] = [
  ["Languages", "TypeScript, JavaScript, Python, PHP, SQL, Dart, HTML, CSS"],
  ["Frameworks and Libraries", "React, Next.js, Node.js/Express, FastAPI, Prisma, Tailwind CSS, Bootstrap, Bulma, CodeIgniter, Flutter"],
  ["Data and Cloud", "MySQL, Firebase (Firestore), SQLite, Hive, Vercel, AWS SDK"],
  ["AI/ML", "RAG, embeddings, vector search (ChromaDB), cross-encoder reranking, RAGAS evaluation"],
  ["Blockchain", "Hyperledger Fabric, Solidity, Hardhat"],
  ["DevOps and Tools", "Docker, Docker Compose, Nginx, Linux, Git, Postman, Google Analytics 4, Google Search Console, Figma"],
];

type Entry = { title: string; role: string; when: string; link?: string; points: string[] };

const work: Entry[] = [
  {
    title: "Bettar Appliance Master",
    role: "Web Developer (Remote, US-based)",
    when: "Oct 2025 – Nov 2026",
    points: [
      "Rebuilt bettarservices.com as the only developer, using Next.js, TypeScript, Tailwind CSS, and Firebase on Vercel. The site had about 5,800 users from January to September 2026.",
      "Built an admin tool for the appliance catalog with bulk import of product specs. Product pages are rendered on the server from Firestore so search engines can index them.",
      "Fixed the sitemap so Google could find every product page, and fixed Google Analytics and Google Ads tracking so only real form submissions counted as leads.",
      "Added a contact form, a Jobber service request page, and a live Google reviews section using the Places API.",
    ],
  },
  {
    title: "DOST Region VI",
    role: "Software Developer Intern",
    when: "Jun 2025 – Jul 2025",
    points: [
      "Designed and built the backend and database (CodeIgniter 4, MySQL) for a client satisfaction survey system used by the region’s provincial offices.",
      "Built the feedback forms, service management screens, and reports with ARTA-compliant scoring and PDF and Excel export, testing every endpoint with Postman.",
    ],
  },
  {
    title: "BlastAsia, Inc.",
    role: "Frontend Developer Intern",
    when: "Jul 2024 – Aug 2024",
    points: ["Built responsive pages and integrated backend APIs using React, TypeScript, and Xamun, working from the UI/UX team’s Figma designs."],
  },
];

const projects: Entry[] = [
  {
    title: "eCASVote",
    role: "Project Manager, Full Stack Developer",
    when: "Aug 2025 – Jun 2026",
    link: "/projects/ecasvote",
    points: [
      "Led a 3-person thesis team building a paper-ballot and blockchain election system for the UPV CAS Student Council.",
      "Set up a 3-organization Hyperledger Fabric network and wrote the chaincode in TypeScript, using private data collections to keep voter identity and ballot contents confidential.",
      "Built the Express and Prisma API that keeps the blockchain and database in sync, a Next.js frontend with separate dashboards for students, admins, and validators, and a Python/OpenCV service that reads scanned paper ballots.",
      "Packaged the services with Docker and deployed the network to a Debian server behind Nginx. Moved the chaincode to Chaincode-as-a-Service to fix build failures on Linux kernel 6.12.",
      "Wrote an integrity check for blockchain and database consistency and double voting, and ran failure tests such as downed nodes and tampered records.",
    ],
  },
  {
    title: "Manu",
    role: "AI/ML Engineer, Deep Learning course project",
    when: "May 2026",
    link: "/projects/manu",
    points: [
      "Built a chatbot with one teammate that answers questions from product manuals. It pulls the top 20 passages from ChromaDB, reranks them down to 4 with a cross-encoder, and has Phi-3-mini or Qwen-2.5 answer using only those passages.",
      "Trained a small classifier that sends each question to the right manual, so users don’t need to know which one to search.",
      "Evaluated it with RAGAS, an LLM judge, and human review on 25 questions. Retrieval was strong; faithfulness was weakest.",
    ],
  },
  {
    title: "OMS (Organization Management System)",
    role: "Project Lead, Full Stack Developer",
    when: "Sep 2024 – May 2025",
    link: "/projects/oms",
    points: [
      "Led a 3-person team building a web app for student organizations with login and roles, member and event management, and task tracking. Built with Next.js, React, TypeScript, Firebase, and AWS SDK.",
    ],
  },
];

const certifications = [
  "Google Project Management Professional Certificate (Coursera), July 2026",
  "Google AI Professional Certificate (Coursera), September 2026",
];

function Heading({ children }: { children: string }) {
  return <h2 className="caption-3 border-b border-line pb-2 uppercase tracking-[0.18em] text-accent-text">{children}</h2>;
}

function Entries({ items }: { items: Entry[] }) {
  return (
    <div className="mt-5 flex flex-col gap-7">
      {items.map((e) => (
        <article key={e.title}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="title-3">
              {e.link ? (
                <Link href={e.link} className="focus-ring rounded underline decoration-line underline-offset-4 hover:decoration-accent-text">
                  {e.title}
                </Link>
              ) : (
                e.title
              )}
              <span className="font-normal text-muted"> · {e.role}</span>
            </h3>
            <p className="caption-2 whitespace-nowrap text-muted">{e.when}</p>
          </div>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 marker:text-muted">
            {e.points.map((p) => (
              <li key={p} className="body-5 text-muted">
                {p}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

/** The resume as a page you can read, with the PDF one click away. */
export default function ResumePage() {
  const download = (
    <a
      href={profile.resume}
      download="Shaina-Talisay-Resume.pdf"
      className="focus-ring button-md inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-on-accent transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
    >
      <DownloadSimple size={18} weight="bold" aria-hidden />
      Download PDF
    </a>
  );

  return (
    <main id="main" className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-4xl px-4 pb-24 pt-32 sm:px-6 sm:pt-36">
        <Reveal>
          <Link
            href="/"
            className="focus-ring caption-1 inline-flex items-center gap-1.5 rounded-full text-muted transition-colors duration-300 ease-out-soft hover:text-foreground"
          >
            <ArrowLeft size={14} aria-hidden />
            Back to home
          </Link>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="heading-3 sm:heading-2">Shaina Marie D. Talisay</h1>
              <p className="title-2 mt-2 text-muted">Software Engineer</p>
            </div>
            {download}
          </div>
          <p className="caption-2 mt-5 flex flex-wrap gap-x-3 gap-y-1 text-muted">
            <a href="tel:+639283051386" className="focus-ring rounded hover:text-foreground">+63 928 305 1386</a>
            <span aria-hidden>|</span>
            <a href="mailto:talisayshaina8@gmail.com" className="focus-ring rounded hover:text-foreground">talisayshaina8@gmail.com</a>
            <span aria-hidden>|</span>
            <a href="https://www.linkedin.com/in/shainatalisay" target="_blank" rel="noopener noreferrer" className="focus-ring rounded hover:text-foreground">
              linkedin.com/in/shainatalisay
            </a>
            <span aria-hidden>|</span>
            <a href="https://github.com/shaittoo" target="_blank" rel="noopener noreferrer" className="focus-ring rounded hover:text-foreground">
              github.com/shaittoo
            </a>
          </p>
        </Reveal>

        <Reveal className="mt-12 rounded-3xl border border-line p-6 sm:p-10">
          <section>
            <Heading>Skills</Heading>
            <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-[200px_1fr]">
              {skills.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="body-5 font-medium">{k}</dt>
                  <dd className="body-5 text-muted">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-10">
            <Heading>Work experience</Heading>
            <Entries items={work} />
          </section>

          <section className="mt-10">
            <Heading>Projects</Heading>
            <Entries items={projects} />
          </section>

          <section className="mt-10">
            <Heading>Certifications</Heading>
            <ul className="mt-5 flex list-disc flex-col gap-1.5 pl-5 marker:text-muted">
              {certifications.map((c) => (
                <li key={c} className="body-5 text-muted">
                  {c}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <Heading>Education</Heading>
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="title-3">
                University of the Philippines Visayas<span className="font-normal text-muted"> · BS Computer Science</span>
              </h3>
              <p className="caption-2 text-muted">Graduated July 2026</p>
            </div>
          </section>
        </Reveal>

        <div className="mt-10 flex justify-center">{download}</div>
      </div>
    </main>
  );
}
