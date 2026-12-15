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

// Copied word for word from public/Talisay_Shaina_Resume.pdf, so the page and the download
// say the same thing. When you update the PDF, update this too.
const skills: [string, string][] = [
  ["Languages", "TypeScript, JavaScript, Python, PHP, SQL, Dart, HTML, CSS"],
  ["Frameworks and Libraries", "React, Next.js, Node.js/Express, FastAPI, Prisma, Tailwind CSS, Bootstrap, Bulma, CodeIgniter, Flutter"],
  ["Databases & Cloud", "MySQL, Firebase (Firestore), SQLite, Hive, Vercel, AWS SDK"],
  ["AI/ML", "Retrieval-Augmented Generation (RAG), embeddings, vector search (ChromaDB), cross-encoder reranking, RAGAS evaluation"],
  ["Blockchain", "Hyperledger Fabric"],
  ["DevOps & Tools", "Docker, Docker Compose, Nginx, Linux, Git, Postman, GA4, Google Search Console, Figma"],
];

type Entry = { title: string; role: string; when: string; link?: string; points: string[] };

const work: Entry[] = [
  {
    title: "Bettar Appliance Master",
    role: "Software Developer",
    when: "October 2025 – November 2026",
    link: "/projects/bettar",
    points: [
      "Rebuilt bettarservices.com as the only developer, using Next.js, TypeScript, and Tailwind CSS on Vercel. The site had about 5,800 active users from January to September 2026 (GA4).",
      "Built a Firestore-backed appliance catalog and project gallery with an admin interface, rendering product pages server-side through the Firestore REST API.",
      "Integrated lead capture (EmailJS contact form, Jobber service-request embed), and a live Google reviews carousel via the Places API.",
      "Implemented technical SEO (next-sitemap, canonical URLs, 301 redirects, JSON-LD Article schema) and managed domains, DNS (EasyDNS), and hosting migrations across multiple business sites.",
    ],
  },
  {
    title: "Ganaby Delivery",
    role: "IT Support Intern",
    when: "June 2025 – August 2025",
    points: ["Resolved software, hardware, and network issues for staff across internal systems."],
  },
  {
    title: "Department of Science and Technology Region VI",
    role: "Full Stack Developer Intern",
    when: "June 2025 – July 2025",
    link: "/projects/dost-survey",
    points: [
      "Built the backend and database layer (CodeIgniter 4, MySQL) on a team of five for a Client Satisfaction Measurement system used across DOST Region VI provincial offices.",
      "Built multi-step service feedback forms, service CRUD with filtering, and target-transaction tracking by office, section, and type, with Postman test suites covering all endpoints.",
      "Developed the reporting suite: automated ARTA-compliant CSM scoring across 8 Service Quality Dimensions, Citizen's Charter compliance tracking, demographic breakdowns, and PDF/Excel/print export.",
    ],
  },
  {
    title: "BlastAsia, Inc.",
    role: "Frontend Developer Intern",
    when: "July 2024 – August 2024",
    points: [
      "Built responsive web interfaces and integrated backend APIs using React, TypeScript, and Xamun; translated Figma mockups from the UI/UX team into reusable components.",
    ],
  },
];

const projects: Entry[] = [
  {
    title: "eCASVote",
    role: "Project Manager, Full Stack Developer",
    when: "August 2025 – June 2026",
    link: "/projects/ecasvote",
    points: [
      "Managed a 3-person thesis team building a hybrid paper-ballot and blockchain election system for the UPV CAS Student Council.",
      "Worked across the stack: Hyperledger Fabric chaincode, a Node.js/Express and Prisma gateway API, a Next.js frontend, and a FastAPI and OpenCV service for automated ballot scanning.",
      "Containerized the frontend and OMR service with multi-stage Docker builds and Docker Compose, and deployed the 3-org Fabric network to a Debian LAN server behind an Nginx reverse proxy.",
      "Wrote an automated integrity check for ledger and database consistency and double-voting prevention, plus fault-injection tests (node failures, tampered records). Tested the system in a mock-run election with 21 participants.",
    ],
  },
  {
    title: "Manu",
    role: "Co-developer, Retrieval and ML",
    when: "May 2026",
    link: "/projects/manu",
    points: [
      "Built a RAG chatbot over five product manuals with one teammate. Designed the retrieval pipeline (BGE-small embeddings in ChromaDB, then cross-encoder reranking) and a MiniLM-based classifier that routes each question to the right manual.",
    ],
  },
  {
    title: "Trace",
    role: "Full Stack Developer",
    when: "September 2025",
    link: "/projects/trace",
    points: [
      "Built a real property tax exemption tracking portal with a team of five in two days at the 2025 Iloilo Province Startup Hackathon. Built the four government office dashboards, role-based auth, and the public tracking pages, and merged most of the team's pull requests.",
    ],
  },
  {
    title: "WakeApp",
    role: "Project Lead, Full Stack Developer",
    when: "May 2025",
    points: [
      "Led a two-person project building a location-based alarm in Flutter, Dart, and Hive that alerts commuters when GPS shows they are near a destination picked on Google Maps. Built the UI and the location and storage logic.",
    ],
  },
  {
    title: "OMS",
    role: "Project Lead, Full Stack Developer",
    when: "September 2024 – May 2025",
    link: "/projects/oms",
    points: [
      "Led a team of five, then four, across two semesters building a web app for UPV student organizations with login and roles, member and event management, and task tracking. Built across the frontend and backend, including AWS S3 file storage, with React, TypeScript, Node.js, and Firebase.",
    ],
  },
];

const certifications: [string, string][] = [
  ["Google AI Essentials Specialization (Coursera)", "November 2026"],
  ["Google AI Professional Certificate (Coursera)", "September 2026"],
  ["Google Project Management Professional Certificate (Coursera)", "July 2026"],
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
      download="Talisay_Shaina_Resume.pdf"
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
            <Link href="/" className="focus-ring rounded hover:text-foreground">
              shainatalisay.vercel.app
            </Link>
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
            <ul className="mt-5 flex flex-col gap-2">
              {certifications.map(([name, when]) => (
                <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <span className="body-5">{name}</span>
                  <span className="caption-2 whitespace-nowrap text-muted">{when}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <Heading>Education</Heading>
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <div>
                <h3 className="title-3">
                  University of the Philippines Visayas<span className="font-normal text-muted"> · Miagao, Iloilo</span>
                </h3>
                <p className="body-5 mt-1 text-muted">Bachelor of Science in Computer Science</p>
              </div>
              <p className="caption-2 text-muted">July 2026</p>
            </div>
          </section>
        </Reveal>

        <div className="mt-10 flex justify-center">{download}</div>
      </div>
    </main>
  );
}
