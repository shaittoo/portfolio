// Creative and social media work, grouped into campaigns.
// A campaign shows strategy and results, not just files: goal, channels, what you made, what happened.
// Every [TODO] is yours to fill. Images go in /public/images/creative/.

export type Media =
  /** width and height are the image's real size in pixels, so it shows whole, without cropping. */
  | { type: "image"; src: string; alt: string; width?: number; height?: number }
  /** YouTube video ID, e.g. "dQw4w9WgXcQ" from youtube.com/watch?v=dQw4w9WgXcQ */
  | { type: "youtube"; id: string; title: string }
  /** Anything else: Facebook post, Canva, Behance. Must be public. */
  | { type: "link"; href: string; label: string };

// Only title, org and media are required. Empty fields and ones still starting with "[TODO]"
// are hidden on the page, so visitors never see a placeholder.
export type Campaign = {
  slug: string;
  title: string;
  org: string;
  role?: string;
  timeline?: string;
  goal?: string;
  channels?: string[];
  made?: string[];
  results?: string[];
  tools?: string[];
  media: Media[];
};

export const creativeIntro =
  "Graphics, videos, and captions I've made for local businesses and a student community, for Facebook, Instagram, TikTok, and X.";

export const campaigns: Campaign[] = [
  {
    // Images are from several Miagao Valley posts, not just one event, so this is the community as a whole.
    slug: "miagao-valley",
    title: "Miagao Valley",
    org: "Miagao Valley",
    role: "Marketing Head",
    goal: "Promote an open source student community's events: Build a Block 2024, a web development workshop and hackathon, and the Open Cup, a programming competition on HackerRank.",
    channels: ["[TODO] e.g. Facebook page", "[TODO] e.g. Instagram"],
    made: ["Event graphics", "Promotional videos", "Event photos"],
    results: ["Build a Block 2024: about 150 workshop participants", "Build a Block 2024: 10 student teams in the hackathon"],
    tools: ["DaVinci Resolve", "CapCut", "[TODO] Canva or other design tools you used"],
    media: [
      { type: "image", src: "/images/creative/buildablock/1.png", alt: "Miagao Valley post, 1 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/2_register now.png", alt: "Miagao Valley story, 2 of 12", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/14.png", alt: "Miagao Valley post, 3 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/15.png", alt: "Miagao Valley post, 4 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/17.png", alt: "Miagao Valley post, 5 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/1 (1).png", alt: "Miagao Valley post, 6 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/1 (3).png", alt: "Miagao Valley story, 7 of 12", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/4 (1).png", alt: "Miagao Valley post, 8 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/7 (3).png", alt: "Miagao Valley post, 9 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/5_Teaser 3 MV (Your Story).png", alt: "Miagao Valley story, 10 of 12", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/3 (2).png", alt: "Miagao Valley post, 11 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/2_targets (Twitter Header).png", alt: "Miagao Valley banner, 12 of 12", width: 1500, height: 500 },
    ],
  },
  {
    slug: "ride-in-jla",
    title: "Ride in JLA",
    org: "Ride in JLA",
    role: "Social media",
    timeline: "July 2025 – August 2025",
    goal: "Fill carpool seats between Miagao and Iloilo, and get bookings for car rentals, airport transfers, and trips around Iloilo.",
    media: [
      { type: "image", src: "/images/creative/ridejla/1_Red and Black Car Rental Business Slideshow Video.png", alt: "Ride in JLA post, 1 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/3_Carpooling.png", alt: "Ride in JLA post, 2 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/7_Green Minimalist Easy Couple Traveling Instagram Post.png", alt: "Ride in JLA post, 3 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/5.png", alt: "Ride in JLA post, 4 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/5_Grey Illustrative Airport Transfer Chauffeur Service Instagram Post.png", alt: "Ride in JLA post, 5 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/6_Bold Red Rent a Car Facebook Post.png", alt: "Ride in JLA post, 6 of 13", width: 940, height: 788 },
      { type: "image", src: "/images/creative/ridejla/7.png", alt: "Ride in JLA post, 7 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/8.png", alt: "Ride in JLA post, 8 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/8_Black Yellow Bold Modern Car Rental Service Promotion Instagram Post.png", alt: "Ride in JLA post, 9 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/13.png", alt: "Ride in JLA post, 10 of 13", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/10_Red and Black Car Rental Business Slideshow Video (Facebook Cover).png", alt: "Ride in JLA banner, 11 of 13", width: 851, height: 315 },
      { type: "image", src: "/images/creative/ridejla/11_Grey Black Illustrative Car Rental Service Logo.png", alt: "Ride in JLA logo, 12 of 13", width: 500, height: 500 },
      { type: "image", src: "/images/creative/stallion/6.png", alt: "Ride in JLA post, 13 of 13", width: 1080, height: 1080 },
    ],
  },
  {
    slug: "stallion-car-rental",
    title: "Stallion Car Rental Iloilo",
    org: "Stallion Car Rental Iloilo",
    role: "Social media",
    timeline: "July 2025 – September 2025",
    goal: "Get bookings for carpool trips, car rentals, and Iloilo day tours, and share each month's carpool schedule.",
    media: [
      { type: "image", src: "/images/creative/stallion/5 (1).png", alt: "Stallion Car Rental Iloilo post, 1 of 7", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/2 (1).png", alt: "Stallion Car Rental Iloilo post, 2 of 7", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/4 (1).png", alt: "Stallion Car Rental Iloilo post, 3 of 7", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/1.png", alt: "Stallion Car Rental Iloilo post, 4 of 7", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/3.png", alt: "Stallion Car Rental Iloilo post, 5 of 7", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/9 (1).png", alt: "Stallion Car Rental Iloilo post, 6 of 7", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/8 (1).png", alt: "Stallion Car Rental Iloilo post, 7 of 7", width: 1080, height: 1080 },
    ],
  },
  {
    slug: "crafts-and-candles",
    title: "Crafts & Candles",
    org: "Crafts & Candles",
    timeline: "August 2021 – October 2021",
    goal: "Build interest before a small candle shop's launch, then drive pre-orders and giveaway entries.",
    media: [
      { type: "image", src: "/images/creative/candle/6_Pre Order.png", alt: "Crafts & Candles post, 1 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/8_new product.png", alt: "Crafts & Candles post, 2 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/22_Pastel Launching Soon Instagram Post.png", alt: "Crafts & Candles post, 3 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/24_Launching Soon Feminine Elegant Instagram Post.png", alt: "Crafts & Candles post, 4 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/10_Modern Phone Mockup Bubble Chat Q & A Instagram Post.png", alt: "Crafts & Candles post, 5 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/16_Guess the Product Quiz Instagram Post.png", alt: "Crafts & Candles post, 6 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/21_Last Day Call Giveaway Instagram Post.png", alt: "Crafts & Candles post, 7 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/27_Simple Watercolor Pop Up Message Instagram Post.png", alt: "Crafts & Candles post, 8 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/12_Brown Philippines National Heroes Day Social Media Post.png", alt: "Crafts & Candles post, 9 of 12", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/13_Modern Giveaway Coffee with Phone Freebie Contest Instagram Story.png", alt: "Crafts & Candles story, 10 of 12", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/20_Terracotta Abstract Giveaway Instagram Story.png", alt: "Crafts & Candles story, 11 of 12", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/5_Crafts and Candles Logo.png", alt: "Crafts & Candles logo, 12 of 12", width: 1080, height: 1080 },
    ],
  },
  {
    slug: "other-work",
    title: "Other work",
    org: "Other work",
    media: [
      { type: "image", src: "/images/creative/others/7.png", alt: "UPV Softball Club tryouts poster, September 2025", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/others/gooddeeds-logo.png", alt: "GoodDeeds logo, made for Jack Deeds' personal portfolio site", width: 500, height: 500 },
    ],
  },
];
