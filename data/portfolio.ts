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
  /** Your Calendly event link, e.g. "https://calendly.com/your-name/30min". The booking block stays hidden while this is empty. */
  calendly: "https://calendly.com/talisayshaina8/30min",
  resume: "/Talisay_Shaina_Resume.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/shaittoo" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shainatalisay" },
    { label: "Instagram", href: "https://www.instagram.com/shaaiittoo/" },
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
  /** Problem-style headline for the case study list, e.g. "Stopping small LLMs from inventing citations". */
  headline: string;
  /** Card image when there is no case study page yet. Path under /public. */
  cover?: string;
  /** "contain" shows the whole image on white, for logos. Default crops to fill. */
  coverFit?: "contain";
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "ecasvote",
    headline: "Keeping paper ballots while making every vote auditable on a blockchain",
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
    headline: "Rebuilding a live business website from scratch, and fixing the pages Google couldn't index",
    title: "Bettar Appliance Master",
    role: "Software Developer",
    timeline: "Oct 2025 – Nov 2026",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase", "Vercel"],
    cover: "/images/projects/bettar/cover-home.jpg",
    description:
      "Rebuilt bettarservices.com for a US appliance repair company as the only developer: a Next.js site with a Firestore product catalog and admin page, Jobber request forms, and about 35 redirects from the old site. I also fixed indexing bugs flagged in Search Console and rebuilt conversion tracking so only real form submissions counted as leads.",
  },
  {
    slug: "manu",
    headline: "Stopping small local LLMs from inventing citations",
    title: "Manu",
    role: "Co-developer, retrieval and ML",
    timeline: "May 2026",
    stack: ["Python", "FastAPI", "ChromaDB", "Cross-encoder reranking", "React", "RAGAS"],
    cover: "/images/projects/manu/chatbot.jpeg",
    description:
      "A chatbot that answers questions from five product manuals and cites the page it used, built with a teammate for a Deep Learning course. I designed the retrieval pipeline (BGE-small embeddings in ChromaDB, then a cross-encoder reranker) and a classifier that routes each question to the right manual. RAGAS, an LLM judge, and human review all showed the same thing: retrieval was strong, answer faithfulness was the weak spot.",
  },
  {
    slug: "trace",
    headline: "Moving one tax exemption application through four government offices",
    title: "Trace",
    role: "Full Stack Developer",
    timeline: "Sep 2025",
    stack: ["Next.js", "TypeScript", "Firebase", "Firestore", "Tailwind CSS"],
    cover: "/images/projects/trace/trace.png",
    description:
      "Built by a team of five in two days at the 2025 Iloilo Province Startup Hackathon: a portal where LEDIP, the Treasury, the Assessor, and the IPIPB board each review a real property tax exemption application, and investors track its stage. I built the four office dashboards, superadmin, role-based auth, and the public landing and tracking pages, and merged most of the team's pull requests. Live at trace-chi.vercel.app.",
  },
  {
    slug: "oms",
    headline: "One place for student organizations to plan events and track members",
    title: "OMS",
    role: "Project Lead, Full Stack Developer",
    timeline: "Sep 2024 – May 2025",
    stack: ["React", "TypeScript", "Node.js", "Firebase", "AWS S3"],
    cover: "/images/projects/oms/indexpage.jpeg",
    description:
      "A platform for UP Visayas student organizations to plan events, assign tasks, track member participation, post announcements, share files on AWS S3, and get events approved by administrators. I led the project across two semesters, with a team of five and then a team of four, and built across the frontend and backend. Live at omsapp.vercel.app.",
  },
  {
    slug: "dost-survey",
    headline: "Turning government compliance rules into one-click reports",
    title: "DOST client satisfaction survey",
    role: "Full Stack Developer Intern",
    timeline: "Jun 2025 – Jul 2025",
    stack: ["CodeIgniter 4", "PHP", "MySQL"],
    cover: "/images/projects/dost/cover.jpg",
    description:
      "A client satisfaction survey system for DOST Region VI provincial offices, with feedback forms, service management screens, and reports using ARTA-compliant scoring with PDF and Excel export. On a team of five, I built the backend and database with my teammates in CodeIgniter 4 and MySQL, and owned the feedback forms and the reporting and analytics modules.",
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
    images: ["/images/projects/dpsm/dpsmhome.png"],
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
    role: "Software Developer (Remote, US based)",
    timeline: "Oct 2025 – Nov 2026",
    points: [
      "Rebuilt bettarservices.com as the only developer, using Next.js, TypeScript, Tailwind CSS, and Firebase on Vercel.",
      "Built an admin tool for the appliance catalog with bulk import of product specs, with product pages rendered on the server so search engines can index them.",
      "Fixed the sitemap and the analytics and ads tracking so only real form submissions counted as leads.",
      "Managed Google Local Services Ads and its lead reporting from Feb to Oct 2026: 235 leads and 108 booked jobs (46%) on $8,404 in spend, with $56,922 billed.",
    ],
  },
  {
    company: "Ganaby Delivery",
    role: "IT Support Intern",
    timeline: "Jun 2025 – Aug 2025",
    points: [
      "Reviewed the company's customer web pages and wrote a report on the UI and usability fixes they needed.",
    ],
  },
  {
    company: "DOST Region VI",
    role: "Full Stack Developer Intern",
    timeline: "Jun 2025 – Jul 2025",
    points: [
      "On a team of five, built the backend and database (CodeIgniter 4, MySQL) for a client satisfaction survey system used by the region’s provincial offices.",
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

export type School = { school: string; degree: string; timeline: string };

export const education: School[] = [
  { school: "University of the Philippines Visayas", degree: "BS Computer Science", timeline: "Graduated July 2026" },
  {
    school: "Mindanao State University, General Santos",
    degree: "Senior High School, STEM, With Honors",
    timeline: "Graduated July 2022",
  },
];

// What you're learning right now. Keep it honest and current: remove anything you've paused.
export const learningNow: string[] = ["Korean", "Chinese", "Japanese", "Arabic", "Spanish"];

export type Credential = {
  title: string;
  issuer: string;
  date: string;
  /** Path under /public. Leave out when there is no certificate; the card shows a badge instead. */
  image?: string;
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
  {
    title: "Iloilo Province Startup Hackathon 2025",
    issuer: "Office of the Provincial LEDIP Officer, Iloilo",
    date: "Sep 2025",
    image: "/images/certificates/iloilostartuphackathon.jpeg",
    note: "Built Trace with a team of five: a portal for real property tax exemption applications across four provincial offices. I built the office dashboards, superadmin, and role-based auth.",
  },
];

export type LeadershipRole = {
  org: string;
  role: string;
  timeline: string;
  /** Earlier role in the same org, shown as a promotion line. */
  previous?: { role: string; timeline: string };
  points: string[];
  /** Event photos, shown as a strip under the points. Paths under /public. */
  photos?: { src: string; alt: string }[];
};

export const leadership: LeadershipRole[] = [
  {
    org: "UP Sonata",
    role: "Vice President for External Affairs",
    timeline: "Oct 2025 – Nov 2026",
    previous: { role: "Membership Committee Head", timeline: "May 2024 – May 2025" },
    points: [
      "Handled sponsors, partners, and external events, and secured 25 sponsors and partners for Patilaw: Whiplash, a benefit concert.",
      "Represented UP Sonata in inter-organization meetings.",
      "As Membership Committee Head, ran recruitment and auditions with a spreadsheet scoring system, then formed the band groupings and arranged members by instrument.",
    ],
  },
  {
    org: "Miagao Valley",
    role: "Marketing Head",
    timeline: "Jul 2024 – Jun 2026",
    points: [
      "Led marketing, graphic design, and social media for a student tech community.",
      "Led marketing for Build a Block 2024, the community's web development workshop and hackathon, which drew about 150 workshop participants and 10 student teams.",
      "Produced the event's promotional graphics, photos, and videos myself.",
    ],
    photos: [
      { src: "/images/leadershipvolunteer/buildablockworkshop/53.png", alt: "Build a Block 2024 participants and organizers on stage" },
      { src: "/images/leadershipvolunteer/buildablockworkshop/1.png", alt: "A React talk at the Build a Block 2024 workshop" },
      { src: "/images/leadershipvolunteer/buildablockworkshop/4.png", alt: "Participants at the Build a Block 2024 workshop" },
      { src: "/images/leadershipvolunteer/buildablockworkshop/16.png", alt: "Students coding together at Build a Block 2024" },
      { src: "/images/leadershipvolunteer/buildablockworkshop/19.png", alt: "A participant coding on a laptop at Build a Block 2024" },
      { src: "/images/leadershipvolunteer/buildablockworkshop/31.png", alt: "The hackathon kickoff slide at Build a Block 2024" },
    ],
  },
  {
    org: "DevCon Iloilo",
    role: "Marketing Volunteer, AI.MAGIN.3D",
    timeline: "Aug 2025",
    points: [
      "Volunteered on the marketing team for AI.MAGIN.3D, a DevCon Iloilo event for developers, tech enthusiasts, and AI advocates.",
      "Took photos during the event.",
    ],
    photos: [
      { src: "/images/leadershipvolunteer/devcon/devcon3.jpeg", alt: "The full AI.MAGIN.3D crowd at DevCon Iloilo" },
      { src: "/images/leadershipvolunteer/devcon/devcon2.jpeg", alt: "The DevCon Iloilo volunteer team on stage" },
      { src: "/images/leadershipvolunteer/devcon/devcon1.jpeg", alt: "Volunteers working at the AI.MAGIN.3D event" },
      { src: "/images/leadershipvolunteer/devcon/devcon4.jpeg", alt: "A 3D modeling demo on screen at AI.MAGIN.3D" },
    ],
  },
  {
    org: "UPV Softball and UPV Elektrons Softball",
    role: "Team Captain",
    timeline: "Oct 2024 – Feb 2026",
    points: [
      "Captained a 12-member university softball team, leading training and planning the drills.",
      "Won the Pahampang championship in 2025 and 2026.",
    ],
  },
  {
    org: "UP Visayas Ugnayan ng Pahinungód",
    role: "Volunteer",
    timeline: "Oct 2024 – Present",
    points: [
      "Named a Meritorious Pahinungód Volunteer and Pahinungód College Awardee in July 2026.",
      "Conferred the Pahinungód Pin and a Certificate of Commendation for volunteer service.",
    ],
  },
  {
    org: "Komsai.org",
    role: "Auditor",
    timeline: "Jul 2024 – May 2025",
    points: ["Handled logistics and invitations for Komsai Week and the Acquaintance event."],
  },
];

export const otherRoles = [
  "Events Committee Head, UPV Dose (2024–2025): organized the UPV Fair booth and the General Assembly",
  "Sports Committee, UPV Elektrons (2024–2025)",
  "Assistant Business Manager, Balay Madyaas Council (2023–2024): ran the dorm's honesty store for about 100 residents and managed event funds",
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
    group: "Video editing",
    items: [{ name: "DaVinci Resolve", icon: "davinciresolve" }, { name: "CapCut" }],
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

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** How they know you, as LinkedIn shows it. */
  relation: string;
  /** Where a visitor can check it's real. */
  source: { label: string; href: string };
};

// Real recommendations only, copied word for word. Never edit the wording.
export const testimonials: Testimonial[] = [
  {
    quote:
      "Worked closely with Shaina at Bettar Appliance Master from September 2025 to November 2026, where she was our only developer. She designed and built our new website in Next.js and handled our SEO on her own. She also ran our Google Local Services Ads account, tracked our leads every day, and turned the results into clear reports. What stood out most was that she set up our entire web stack from scratch, from hosting and the Firebase appliance catalog to analytics and Search Console, and was the only person who maintained it. Shaina is reliable, works independently, and takes real ownership of her work. I'd gladly recommend her to any team.",
    name: "Kathleen Mae Gaspalinao",
    role: "Chief of Staff, Bettar Appliance Master",
    relation: "Managed Shaina directly",
    source: { label: "Read it on LinkedIn", href: "https://www.linkedin.com/in/shainatalisay/details/recommendations/" },
  },
  {
    quote:
      "I'm pleased to recommend Shaina Talisay, who helped build and maintain our website at Bettar Appliance Master, resolve Google Ads tracking issues, and analyze Local Services Ads leads. Her work connected technical problem-solving with practical business needs, helping us better understand our digital marketing efforts. I appreciated her contributions and would recommend her for software engineering opportunities where she can apply her development and analytical skills.",
    name: "John Deeds, CPA",
    role: "Bettar Appliance Master",
    relation: "Shaina's client",
    source: { label: "Read it on LinkedIn", href: "https://www.linkedin.com/in/shainatalisay/details/recommendations/" },
  },
];

export const about = {
  // Right-hand photo in the About section. Drop your new picture in /public and change this path.
  photo: "/prettysha.jpg",
  photoAlt: "Shaina Talisay outdoors in a cap and glasses",
  location: "Iloilo City, Philippines",
  status: "Available for work",
  educationLine: "BS Computer Science, UP Visayas, 2026",
  // Shown with the word by word reveal. Keep it to two or three lines.
  statement: "I like building things people use every day, and I stay with them after launch until they work.",
  paragraphs: [
    "I studied Computer Science at UP Visayas. For about a year I was the only developer at Bettar Appliance Master, a home services company in the U.S. I rebuilt their website, fixed how Google indexed it, and set up the analytics tracking. Before that, I helped build the backend of a client satisfaction survey system during my internship at DOST Region VI, led a team of three through a blockchain election system for my thesis, and co-built an AI assistant that answers questions from product manuals.",
  ],
};

// Rotating titles in the hero. The first one is what screen readers, search engines,
// and anyone who glances for two seconds will see, so keep the main target role first.
export const heroTitles = [
  "Software Engineer",
  "Full Stack Developer",
  "Web and SEO Developer",
  "Project Manager",
  "Social Media Creative",
];

// "What I can do for you": each offer is a problem the visitor has, what you do about it,
// and one real result as proof. Every number here is in your context file; keep it that way.
// `need` is the visitor's problem, in their words. It's the hook at the top of each card.
// `hat` and `hatLine` name the role on the "four hats" cards.
export type Offer = {
  hat: string;
  hatLine: string;
  need: string;
  title: string;
  pitch: string;
  includes: string[];
  proof: string;
  proofSource: string;
};

export const offers: Offer[] = [
  {
    hat: "the builder",
    hatLine: "Full stack products",
    need: "Need an app built?",
    title: "Build and ship full stack products",
    pitch: "I plan the system and build every layer, from the database to the interface.",
    includes: ["Database and API design", "React and Next.js frontend", "Testing and deployment (Docker, Vercel)"],
    proof:
      "Led a three-person team building a paper-ballot and blockchain election system. All ten ballots in its mock-run election were scanned, confirmed, and recorded.",
    proofSource: "eCASVote, BS CS thesis",
  },
  {
    hat: "the toolmaker",
    hatLine: "Internal tools",
    need: "Team stuck waiting on a developer?",
    title: "Tools your team runs without me",
    pitch: "Admin pages your staff use to update products and records, no code needed.",
    includes: ["Admin dashboards behind a sign-in", "Bulk import and data management", "Handoff documentation for your team"],
    proof: "Staff manage a 160+ product catalog, including bulk imports of specs, from an admin page I built.",
    proofSource: "Bettar Appliance Master",
  },
  {
    hat: "the search fixer",
    hatLine: "Websites and SEO",
    need: "Website not bringing in customers?",
    title: "A website that brings in customers",
    pitch: "A fast site with SEO built in, and every inquiry lands in your booking tool.",
    includes: ["New site or rebuild in Next.js", "Technical and on-page SEO", "Google Business Profile and Bing listings", "Forms connected to your booking tool"],
    proof: "Google search brought about 1,800 visits and 95 form submissions from January to September 2026.",
    proofSource: "Bettar Appliance Master",
  },
  {
    hat: "the tracker",
    hatLine: "Ads and analytics",
    need: "Not sure your ads are working?",
    title: "Marketing you can actually measure",
    pitch: "Tracking that counts real leads, not page views, and reports in plain language.",
    includes: ["GA4 and Google Ads conversion tracking", "Google Ads and Local Services Ads management", "Weekly and monthly reports"],
    // No dollar figures until Bettar OKs showing them publicly.
    proof: "Local Services Ads brought 235 leads and 108 booked jobs.",
    proofSource: "Bettar Appliance Master",
  },
];

export const offersIntro =
  "Hire me for one of these or a mix. Each one comes with a real result from work I've already done.";

export type Step = { title: string; text: string };

export const process: Step[] = [
  {
    title: "Start with your goal",
    text: "Before any code, I ask what a win looks like for you: a feature your users need, more bookings, or fewer hours spent on admin.",
  },
  {
    title: "Fix what costs you most first",
    text: "Whatever blocks users, loses data, or loses leads comes before nice-to-haves.",
  },
  {
    title: "Measure it",
    text: "Testing and tracking go in from day one, so we judge the work by whether it works and what it brings in, not by how it looks.",
  },
  {
    title: "Leave it easy to hand off",
    text: "Clean code and written documentation, so your team or the next developer is never stuck.",
  },
];

export const processNote = "Remote-ready: I spent a year working directly with a US business owner across time zones.";
