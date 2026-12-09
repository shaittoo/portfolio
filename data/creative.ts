// Creative and social media work, grouped into campaigns.
// A campaign shows strategy and results, not just files: goal, channels, what you made, what happened.
// Every [TODO] is yours to fill. Images go in /public/images/creative/.

export type Media =
  | { type: "image"; src: string; alt: string }
  /** YouTube video ID, e.g. "dQw4w9WgXcQ" from youtube.com/watch?v=dQw4w9WgXcQ */
  | { type: "youtube"; id: string; title: string }
  /** Anything else: Facebook post, Canva, Behance. Must be public. */
  | { type: "link"; href: string; label: string };

export type Campaign = {
  slug: string;
  title: string;
  org: string;
  role: string;
  timeline: string;
  goal: string;
  channels: string[];
  made: string[];
  results: string[];
  tools: string[];
  media: Media[];
};

export const creativeIntro =
  "[TODO] One or two sentences on the creative and social media work you do: what you make and who it is for.";

export const campaigns: Campaign[] = [
  {
    slug: "build-a-block-2024",
    title: "Build a Block 2024",
    org: "Miagao Valley",
    role: "Marketing Head",
    timeline: "2024",
    goal: "Get students to sign up for a web development workshop and hackathon run by an open source student community.",
    channels: ["[TODO] e.g. Facebook page", "[TODO] e.g. Instagram"],
    made: ["Event graphics", "Promotional videos", "Event photos"],
    results: ["About 150 workshop participants", "10 student teams in the hackathon"],
    tools: ["DaVinci Resolve", "CapCut", "[TODO] Canva or other design tools you used"],
    media: [],
  },
];
