// Homepage content. Facts (roles, dates, stacks) come from your resume.
// Every description marked [TODO] is yours to write.

export const profile = {
  name: "Shaina Talisay",
  role: "Software Engineer",
  location: "Based in the Philippines",
  availability: "Working worldwide",
  /**
   * Spotify playlist for the music drawer. Paste the full link, e.g.
   * https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=...
   * Leave empty to hide the drawer.
   */
  spotifyPlaylist: "https://open.spotify.com/playlist/4wQfcooFFiTsF3oQXliECJ",
  email: "talisayshaina8@gmail.com",
  resume: "/resume.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/shaittoo" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shainatalisay" },
  ],
};

export type Track = {
  /** Spotify song link: Share > Copy Song Link. */
  url: string;
  title: string;
  artist: string;
};

/**
 * Songs for the custom music player. When this list is empty, the drawer falls
 * back to the plain Spotify playlist embed above.
 */
export const tracks: Track[] = [
  { url: "https://open.spotify.com/track/1UPB5rYJ0bzn6mNSoAHrZC", title: "You'll Be in My Heart", artist: "NIKI" },
  { url: "https://open.spotify.com/track/02XR8kfVg6AYjfeEEz3g2B", title: "KYGM", artist: "The Ridleys" },
  { url: "https://open.spotify.com/track/5A2CbdGaUPivZVqvWZJ2aX", title: "Sayaw", artist: "Aiyana" },
  { url: "https://open.spotify.com/track/7MXVkk9YMctZqd1Srtv4MB", title: "Starboy", artist: "The Weeknd, Daft Punk" },
  { url: "https://open.spotify.com/track/0BgbobvykXxEvxo2HhCuvM", title: "Banana Pancakes", artist: "Jack Johnson" },
  { url: "https://open.spotify.com/track/714sMyF4RMy0XwuIVuS0nV", title: "Doctor's Order", artist: "Carol Douglas" },
  { url: "https://open.spotify.com/track/54JKnDB3CzVu8wNAOM27BI", title: "When You're Gone", artist: "Avril Lavigne" },
];

export type CaseStudy = {
  /** Matches content/projects/<slug>.mdx. The card links there once that file exists. */
  slug: string;
  title: string;
  role: string;
  timeline: string;
  stack: string[];
  description: string;
  /** Card image when there is no case study page yet. Path under /public. */
  cover?: string;
  /** "contain" shows the whole image on white, for logos. Default crops to fill. */
  coverFit?: "contain";
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "ecasvote",
    title: "eCASVote",
    role: "Project Manager, Full Stack Developer",
    timeline: "Aug 2025 – Jun 2026",
    stack: ["Hyperledger Fabric", "TypeScript", "Express", "Prisma", "Next.js", "OpenCV", "Docker"],
    coverFit: "contain",
    description:
      "A precinct-based election system for the UPV CAS Student Council that keeps paper ballots and adds automated ballot scanning, tallying, and a Hyperledger Fabric audit trail. I was the project manager on a team of three and worked across the stack: backend, ballot scanner, blockchain integration, and frontend. We tested it in a controlled mock-run election with 21 participants.",
  },
  {
    slug: "bettar",
    title: "Bettar Appliance Master",
    role: "Software Developer",
    timeline: "Oct 2025 – Nov 2026",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase", "Vercel"],
    cover: "/images/projects/bettar/cover.jpg",
    description:
      "Rebuilt bettarservices.com for a US appliance repair company as the only developer: a Next.js site with a Firestore product catalog and admin page, Jobber request forms, and about 35 redirects from the old site. I also fixed indexing bugs flagged in Search Console and rebuilt conversion tracking so only real form submissions counted as leads.",
  },
  {
    slug: "manu",
    title: "Manu",
    role: "Co-developer, retrieval and ML",
    timeline: "May 2026",
    stack: ["Python", "FastAPI", "ChromaDB", "Cross-encoder reranking", "React", "RAGAS"],
    cover: "/images/projects/manu/chatbot.jpeg",
    description:
      "A chatbot that answers questions from five product manuals and cites the page it used, built with a teammate for a Deep Learning course. I designed the retrieval pipeline (BGE-small embeddings in ChromaDB, then a cross-encoder reranker) and a classifier that routes each question to the right manual. RAGAS, an LLM judge, and human review all showed the same thing: retrieval was strong, answer faithfulness was the weak spot.",
  },
  {
    slug: "oms",
    title: "OMS",
    role: "Project Lead, Full Stack Developer",
    timeline: "Sep 2024 – May 2025",
    stack: ["React", "TypeScript", "Node.js", "Firebase", "AWS S3"],
    cover: "/images/projects/oms/indexpage.jpeg",
    description:
      "A platform for UP Visayas student organizations to plan events, assign tasks, track member participation, and get events approved by administrators. I led a team of four and built across the frontend and backend. Live at omsapp.vercel.app.",
  },
  {
    slug: "dost-survey",
    title: "DOST client satisfaction survey",
    role: "Software Developer Intern",
    timeline: "Jun 2025 – Jul 2025",
    stack: ["CodeIgniter 4", "PHP", "MySQL"],
    cover: "/images/projects/dost/cover.jpg",
    description:
      "A client satisfaction survey system for DOST Region VI provincial offices, with feedback forms, service management screens, and reports using ARTA-compliant scoring with PDF and Excel export. I built the backend and database in CodeIgniter 4 and MySQL with a teammate.",
  },
];

export type SmallProject = {
  title: string;
  role?: string;
  timeline?: string;
  description: string;
  stack: string[];
  /** Shown as a row of links at the bottom of the card. */
  links?: { label: string; href: string }[];
  /** Paths under /public. Phone screenshots show side by side, up to three. */
  images?: string[];
  /** Set for portrait phone screenshots so they are not cropped. */
  phone?: boolean;
};

export const otherProjects: SmallProject[] = [
  {
    title: "WakeApp",
    role: "Project Lead, Full Stack Developer",
    timeline: "May 2025",
    description:
      "An alarm for commuters who fall asleep on the way. Pick a destination on Google Maps, set how close you want to be, and the phone rings or vibrates when GPS shows you are near. I led the project with a partner and built the UI and the location and storage logic.",
    stack: ["Flutter", "Dart", "Hive", "Google Maps API"],
    images: ["/images/projects/wakeApp/maps.jpeg", "/images/projects/wakeApp/location.jpeg", "/images/projects/wakeApp/alarm.jpeg"],
    phone: true,
  },
  {
    title: "Trace",
    role: "Full Stack Developer",
    timeline: "Sep 2025",
    description:
      "Built at the 2025 Iloilo Province Startup Hackathon: a system for tracking investor applications for provincial tax incentives, from submission through review, ocular visit, and board deliberation to approval. Investors and government offices share one dashboard, with an AI chatbot for status questions.",
    stack: ["OpenAI API"],
    links: [{ label: "Visit the site", href: "https://trace-chi.vercel.app/" }],
    images: ["/images/projects/trace/trace.png"],
  },
  {
    title: "eHalalan",
    role: "Frontend Developer, UI/UX",
    timeline: "Apr 2025",
    description:
      "A blockchain voting prototype for Philippine national and senatorial elections, with Solidity smart contracts and a Next.js frontend. I designed and built the frontend components, with a focus on clear, accessible navigation.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    links: [{ label: "Visit the site", href: "https://ehalalan.vercel.app/" }],
    images: ["/images/projects/eHalalan/dashboard.jpeg"],
  },
  {
    title: "wAika",
    timeline: "2025",
    description:
      "Most fact-checking tools only work in English or Filipino, but the Philippines has more than 170 languages. For the UNESCO Youth Hackathon 2025, our team designed wAika, an AI browser extension and mobile tool for fact-checking, AI-content detection, and context in a user's own language, built to teach media literacy rather than just label posts as fake.",
    stack: ["AI fact-checking", "Browser extension", "Mobile", "Figma"],
    links: [
      { label: "Watch the video", href: "https://www.youtube.com/watch?v=whgXzjSRQfI" },
      { label: "Prototype (mobile and web)", href: "https://www.figma.com/proto/fmt49nYqHAIpzypjmYyyF3/UNESCO-MIL--2025?node-id=0-1" },
    ],
    images: ["/images/projects/wAIka/cover.png"],
  },
  {
    title: "PlanIt",
    role: "Full Stack Developer",
    timeline: "Mar – Apr 2025",
    description:
      "A Flutter app for making a college class schedule. Add each course with its time, days, room, and instructor, and it lays them out as a color-coded weekly timetable, warning you when two courses overlap. No more building one by hand in Excel or Canva.",
    stack: ["Flutter", "Dart", "Hive", "SQLite"],
    images: ["/images/projects/planit/schedule.jpeg", "/images/projects/planit/createcourse.jpeg", "/images/projects/planit/timeconflict.jpeg"],
    phone: true,
  },
  {
    title: "BackinUP",
    role: "Full Stack Developer",
    timeline: "Apr – May 2024",
    description:
      "A platform that keeps alumni connected to the university: sign-up with admin approval, events and event registration, organization pages, and a photo gallery. I built the frontend and backend and designed the database schema.",
    stack: ["PHP", "SQL", "HTML", "CSS", "Figma"],
    images: ["/images/projects/backinup/splashscreen.jpeg"],
  },
  {
    title: "Miagao Service Finder",
    role: "Full Stack Developer",
    timeline: "Apr – May 2024",
    description:
      "A directory of local services in Miagao, Iloilo, with category filters and business profiles that owners can create and edit. I built the frontend and backend and designed the database schema.",
    stack: ["PHP", "MySQL", "JavaScript", "HTML", "CSS"],
    images: ["/images/projects/miagaoservicefinder/indexpage.jpeg"],
  },
  {
    title: "UPV DPSM website",
    role: "Frontend Developer",
    timeline: "Feb – Apr 2024",
    description:
      "The website of UPV's Division of Physical Sciences and Mathematics: faculty profiles, courses, facilities, and news. I managed the content and built reusable components with custom SASS styling.",
    stack: ["Bootstrap", "SASS", "JavaScript", "HTML"],
    links: [{ label: "Visit the site", href: "https://upvdpsm.com/" }],
  },
  {
    title: "TEDxUPV website",
    role: "Web Developer, UI/UX",
    timeline: "Sep – Nov 2023",
    description:
      "The event website for TEDxUPV, with speaker profiles, the program schedule, and partner pages. I designed the UI in Figma, built the speakers and about pages, and fixed bugs on the frontend and backend.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Firebase"],
    images: ["/images/projects/tedx/index.jpeg"],
  },
];

export type DesignWork = {
  title: string;
  role?: string;
  timeline?: string;
  description: string;
  /** Path under /public. Leave empty to show the placeholder frame. */
  image?: string;
  /** Portrait phone screens, shown side by side without cropping. */
  phoneImages?: string[];
  href?: string;
};

export const designWork: DesignWork[] = [
  {
    title: "Kuseena",
    role: "UI/UX Designer",
    timeline: "Sep – Dec 2024",
    description:
      "A recipe app concept: scan or type the ingredients you already have at home and get recipes you can make with them. Designed and prototyped in Figma.",
    href: "https://www.figma.com/proto/gCrqehdSEvOXKpLMlE1lwx/Kuseena?node-id=237-2386",
    phoneImages: [
      "/images/projects/Kuseena/splashscreen.jpeg",
      "/images/projects/Kuseena/scaningredients.jpeg",
      "/images/projects/Kuseena/menu.jpeg",
    ],
  },
  {
    title: "AIdentify",
    role: "Quality Assurance",
    timeline: "Aug – Sep 2024",
    description:
      "A game concept that looks like a social media feed. Players scroll through posts and swipe or tap to report whether each one is AI-generated. I tested and validated the Figma prototype.",
    href: "https://www.figma.com/proto/3M8N1zlgJnwB4qrxnJAFrg/Design-Components?node-id=0-1",
    phoneImages: ["/images/projects/AIdentify/report.jpeg"],
  },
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
      "Managed Google Local Services Ads and its lead reporting from Feb to Oct 2026: 235 leads and 108 booked jobs (46%) on $8,404 in spend, with $56,922 billed.",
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

export type Credential = {
  title: string;
  issuer: string;
  date: string;
  /** Path under /public. */
  image: string;
  /** Official verification page, if the issuer has one. */
  verify?: string;
  /** One line shown under the title. */
  note?: string;
  /** Extra link, e.g. a project video. */
  link?: { label: string; href: string };
};

// Dates are copied from the certificates themselves.
export const certifications: Credential[] = [
  {
    title: "Google Project Management Professional Certificate",
    issuer: "Google via Coursera",
    date: "Sep 2026",
    image: "/images/certificates/GoogleProjectManagement.jpeg",
    verify: "https://coursera.org/verify/professional-cert/H2B10LM86H08",
    note: "Six courses covering initiation, planning, execution, and Agile.",
  },
  {
    title: "Google AI Professional Certificate",
    issuer: "Google via Coursera",
    date: "Sep 2026",
    image: "/images/certificates/GoogleAI.jpeg",
    verify: "https://coursera.org/verify/professional-cert/AKJYJ2J1EOJ7",
    note: "Eight courses, including AI for data analysis, app building, and deployment.",
  },
  {
    title: "Google AI Essentials",
    issuer: "Google via Coursera",
    date: "Nov 2026",
    image: "/images/certificates/GoogleAIEssentials.jpeg",
    verify: "https://coursera.org/verify/specialization/JVZWYGGTDACJ",
  },
];

// Events where you took part. Participation, not awards.
export const competitions: Credential[] = [
  {
    title: "UNESCO Youth Hackathon 2025",
    issuer: "UNESCO",
    date: "Oct 2025",
    image: "/images/certificates/UNESCO.jpeg",
    note: "Submitted wAika, an AI fact-checking tool for Philippine languages, on the theme “Youth Leading the Way: Building MIL Solutions for Impact.”",
    link: { label: "Watch the video", href: "https://www.youtube.com/watch?v=whgXzjSRQfI" },
  },
  {
    title: "Trend Micro University Capture the Flag",
    issuer: "Trend Micro",
    date: "Aug 2024",
    image: "/images/certificates/UCF.jpeg",
    note: "Took part in the online cybersecurity competition.",
  },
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

export type Skill = {
  name: string;
  /** Key in data/skillIcons.ts. Leave out for a text-only chip. */
  icon?: string;
};

// Only skills you can back up in an interview. Your context file is the source of truth:
// add Supabase, Postgres, n8n, WordPress etc. here once you have built something with them.
export const skills: { group: string; items: Skill[] }[] = [
  {
    group: "Languages",
    items: [
      { name: "TypeScript", icon: "typescript" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Python", icon: "python" },
      { name: "PHP", icon: "php" },
      { name: "SQL" },
      { name: "Dart", icon: "dart" },
      { name: "HTML", icon: "html5" },
      { name: "CSS", icon: "css" },
    ],
  },
  {
    group: "Frontend",
    items: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextdotjs" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Bootstrap", icon: "bootstrap" },
      { name: "Sass", icon: "sass" },
      { name: "Flutter", icon: "flutter" },
    ],
  },
  {
    group: "Backend",
    items: [
      { name: "Node.js", icon: "nodedotjs" },
      { name: "Express", icon: "express" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "CodeIgniter", icon: "codeigniter" },
      { name: "Prisma", icon: "prisma" },
      { name: "REST APIs" },
    ],
  },
  {
    group: "Databases",
    items: [
      { name: "MySQL", icon: "mysql" },
      { name: "Firebase", icon: "firebase" },
      { name: "SQLite", icon: "sqlite" },
      { name: "ChromaDB" },
    ],
  },
  {
    group: "AI and ML",
    items: [
      { name: "OpenAI API" },
      { name: "Hugging Face", icon: "huggingface" },
      { name: "Ollama", icon: "ollama" },
      { name: "OpenCV", icon: "opencv" },
      { name: "RAG" },
      { name: "RAGAS" },
    ],
  },
  {
    group: "DevOps and platforms",
    items: [
      { name: "Docker", icon: "docker" },
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
      { name: "Vercel", icon: "vercel" },
      { name: "AWS S3" },
      { name: "Hyperledger Fabric" },
    ],
  },
  {
    group: "Design and analytics",
    items: [
      { name: "Figma", icon: "figma" },
      { name: "Canva" },
      { name: "Google Analytics 4", icon: "googleanalytics" },
      { name: "Search Console", icon: "googlesearchconsole" },
      { name: "Arduino", icon: "arduino" },
    ],
  },
  {
    group: "AI coding tools",
    items: [
      { name: "Claude Code", icon: "claude" },
      { name: "Cursor", icon: "cursor" },
      { name: "Codex" },
    ],
  },
  {
    group: "Ways of working",
    items: [
      { name: "Project management" },
      { name: "Agile" },
      { name: "Team leadership" },
      { name: "Technical documentation" },
    ],
  },
];

export const about = {
  // Shown large with the word by word reveal. Keep it to two or three lines.
  statement: "I build end-to-end web and AI applications that turn complex workflows into clean, usable products.",
  paragraphs: [
    "I'm a Computer Science graduate from the University of the Philippines Visayas, drawn to where engineering, data, and real-world use meet. What started as curiosity about how interfaces and systems connect turned into building full products: I rebuilt a live U.S. business website as its only developer and fixed its search indexing and analytics tracking, built the backend for a client satisfaction survey system at DOST Region VI, led a three-person team through a hybrid blockchain election system for my thesis, and co-built an AI assistant that answers questions from product manuals.",
  ],
};
