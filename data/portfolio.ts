// Homepage content. Facts (roles, dates, stacks) come from your resume.
// Every description marked [TODO] is yours to write.

export const profile = {
  name: "Shaina Talisay",
  role: "Software Engineer",
  location: "Iloilo, Philippines",
  email: "talisayshaina8@gmail.com",
  resume: "/resume.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/shaittoo" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shainatalisay" },
  ],
};

export type CaseStudy = {
  /** Matches content/projects/<slug>.mdx. The card links there once that file exists. */
  slug: string;
  title: string;
  role: string;
  timeline: string;
  stack: string[];
  description: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "ecasvote",
    title: "eCASVote",
    role: "Project Manager, Full Stack Developer",
    timeline: "Aug 2025 – Jun 2026",
    stack: ["Hyperledger Fabric", "TypeScript", "Express", "Prisma", "Next.js", "OpenCV", "Docker"],
    description: "[TODO] One or two sentences on what eCASVote is and what you owned.",
  },
  {
    slug: "bettar",
    title: "Bettar Appliance Master",
    role: "Web Developer",
    timeline: "Oct 2025 – Nov 2026",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase", "Vercel"],
    description: "[TODO] One or two sentences on the bettarservices.com rebuild.",
  },
  {
    slug: "manu",
    title: "Manu",
    role: "AI/ML Engineer",
    timeline: "May 2026",
    stack: ["Python", "ChromaDB", "Cross encoder reranking", "RAGAS"],
    description: "[TODO] One or two sentences on the product manual chatbot.",
  },
  {
    slug: "oms",
    title: "OMS",
    role: "Project Lead, Full Stack Developer",
    timeline: "Sep 2024 – May 2025",
    stack: ["Next.js", "React", "TypeScript", "Firebase", "AWS SDK"],
    description: "[TODO] One or two sentences on the organization management system.",
  },
  {
    slug: "dost-survey",
    title: "DOST client satisfaction survey",
    role: "Software Developer Intern",
    timeline: "Jun 2025 – Jul 2025",
    stack: ["CodeIgniter 4", "PHP", "MySQL"],
    description: "[TODO] One or two sentences on the survey system for DOST Region VI.",
  },
];

export type SmallProject = {
  title: string;
  description: string;
  stack: string[];
  href?: string;
};

export const otherProjects: SmallProject[] = [
  { title: "[TODO] Project name", description: "[TODO] One line on what it does.", stack: ["[TODO]"] },
  { title: "[TODO] Project name", description: "[TODO] One line on what it does.", stack: ["[TODO]"] },
  { title: "[TODO] Project name", description: "[TODO] One line on what it does.", stack: ["[TODO]"] },
];

export type DesignWork = {
  title: string;
  description: string;
  /** Path under /public. Leave empty to show the placeholder frame. */
  image?: string;
  href?: string;
};

export const designWork: DesignWork[] = [
  { title: "[TODO] Prototype name", description: "[TODO] What it explores and the tool used." },
  { title: "[TODO] Prototype name", description: "[TODO] What it explores and the tool used." },
];

export type Job = {
  company: string;
  role: string;
  timeline: string;
  points: string[];
};

export const experience: Job[] = [
  {
    company: "Bettar Appliance Master",
    role: "Web Developer (Remote, US based)",
    timeline: "Oct 2025 – Nov 2026",
    points: [
      "Rebuilt bettarservices.com as the only developer, using Next.js, TypeScript, Tailwind CSS, and Firebase on Vercel.",
      "Built an admin tool for the appliance catalog with bulk import of product specs, with product pages rendered on the server so search engines can index them.",
      "Fixed the sitemap and the analytics and ads tracking so only real form submissions counted as leads.",
    ],
  },
  {
    company: "DOST Region VI",
    role: "Software Developer Intern",
    timeline: "Jun 2025 – Jul 2025",
    points: [
      "Designed and built the backend and database (CodeIgniter 4, MySQL) for a client satisfaction survey system used by the region’s provincial offices.",
      "Built the feedback forms, service management screens, and reports with ARTA compliant scoring and PDF and Excel export.",
    ],
  },
  {
    company: "BlastAsia, Inc.",
    role: "Frontend Developer Intern",
    timeline: "Jul 2024 – Aug 2024",
    points: [
      "Built responsive pages and integrated backend APIs using React, TypeScript, and Xamun, working from the UI/UX team’s Figma designs.",
    ],
  },
];

export const education = {
  school: "University of the Philippines Visayas",
  degree: "BS Computer Science",
  timeline: "Graduated July 2026",
};

export const certifications = [
  { title: "Google Project Management Professional Certificate", issuer: "Coursera", date: "July 2026" },
  { title: "Google AI Professional Certificate", issuer: "Coursera", date: "September 2026" },
];

export type LeadershipRole = {
  org: string;
  role: string;
  timeline: string;
  /** Earlier role in the same org, shown as a promotion line. */
  previous?: { role: string; timeline: string };
  points: string[];
};

export const leadership: LeadershipRole[] = [
  {
    org: "UP Sonata",
    role: "Vice President for External Affairs",
    timeline: "Aug 2025 – Jul 2026",
    previous: { role: "Membership Committee Head", timeline: "May 2024 – May 2025" },
    points: [
      "Led sponsor and partner outreach for Patilaw: Whiplash, a benefit concert for a member of our community, securing 25 sponsors and partners.",
      "Represented UP Sonata in inter-organization meetings and university events, and reported progress to the executive committee.",
      "As Membership Committee Head, ran recruitment and auditions using a spreadsheet scoring system so every applicant was judged on the same criteria.",
    ],
  },
  {
    org: "Miagao Valley",
    role: "Marketing Head",
    timeline: "Jul 2024 – Jun 2026",
    points: [
      "Led marketing for an open source student community that helps students build technical skills, project management experience, and portfolios.",
      "Led marketing for Build a Block 2024, the community's web development workshop and hackathon, which drew about 150 workshop participants and 10 student teams.",
      "Produced the event's promotional graphics, photos, and videos myself.",
    ],
  },
  {
    org: "UPV Varsity Softball and UPV Elektrons",
    role: "Team Captain",
    timeline: "[TODO] Years",
    points: ["[TODO] One line on what you were responsible for as captain."],
  },
  {
    org: "Komsai.org",
    role: "Auditor",
    timeline: "Jul 2024 – May 2025",
    points: ["[TODO] One line on what you audited or managed."],
  },
];

export const otherRoles = [
  "Events Committee Head, UPV Dose (2024–2025)",
  "Assistant Business Manager, Balay Madyaas Council (2023–2024)",
  "Sports Committee, UPV Elektrons (2024–2025)",
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "PHP", "SQL", "Dart", "HTML", "CSS"] },
  {
    group: "Frameworks and libraries",
    items: ["React", "Next.js", "Node.js/Express", "FastAPI", "Prisma", "Tailwind CSS", "Bootstrap", "Bulma", "CodeIgniter", "Flutter"],
  },
  { group: "Data and cloud", items: ["MySQL", "Firebase (Firestore)", "SQLite", "Hive", "Vercel", "AWS SDK"] },
  { group: "AI/ML", items: ["RAG", "Embeddings", "Vector search (ChromaDB)", "Cross encoder reranking", "RAGAS evaluation"] },
  { group: "Blockchain", items: ["Hyperledger Fabric", "Solidity", "Hardhat"] },
  {
    group: "DevOps and tools",
    items: ["Docker", "Docker Compose", "Nginx", "Linux", "Git", "Postman", "Google Analytics 4", "Google Search Console", "Figma"],
  },
];

export const about = {
  // Shown large with the word by word reveal. Keep it to two or three lines.
  statement: "[TODO] A short statement about how you work and what you care about building.",
  paragraphs: [
    "[TODO] A paragraph about your background and what got you into software.",
    "[TODO] A paragraph about what you are looking for next.",
  ],
};
