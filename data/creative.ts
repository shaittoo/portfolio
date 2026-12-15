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
    goal: "Promote an open source student community's events, including Build a Block 2024, a web development workshop and hackathon.",
    channels: ["[TODO] e.g. Facebook page", "[TODO] e.g. Instagram"],
    made: ["Event graphics", "Promotional videos", "Event photos"],
    results: ["Build a Block 2024: about 150 workshop participants", "Build a Block 2024: 10 student teams in the hackathon"],
    tools: ["DaVinci Resolve", "CapCut", "[TODO] Canva or other design tools you used"],
    media: [
      { type: "image", src: "/images/creative/buildablock/1.png", alt: "Miagao Valley post, 1 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/1_Miagao Valley  (Your Story).png", alt: "Miagao Valley story, 2 of 48", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/1 (1).png", alt: "Miagao Valley post, 3 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/1 (2).png", alt: "Miagao Valley post, 4 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/1 (3).png", alt: "Miagao Valley story, 5 of 48", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/1 (5).png", alt: "Miagao Valley post, 6 of 48", width: 2000, height: 1414 },
      { type: "image", src: "/images/creative/buildablock/1 (7).png", alt: "Miagao Valley banner, 7 of 48", width: 1050, height: 600 },
      { type: "image", src: "/images/creative/buildablock/2.png", alt: "Miagao Valley post, 8 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/2_register now.png", alt: "Miagao Valley story, 9 of 48", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/2_targets (Twitter Header).png", alt: "Miagao Valley banner, 10 of 48", width: 1500, height: 500 },
      { type: "image", src: "/images/creative/buildablock/2 (2).png", alt: "Miagao Valley post, 11 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/3 (1).png", alt: "Miagao Valley post, 12 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/3 (2).png", alt: "Miagao Valley post, 13 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/4 (1).png", alt: "Miagao Valley post, 14 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/4 (2).png", alt: "Miagao Valley post, 15 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/5_Teaser 3 MV (Your Story).png", alt: "Miagao Valley story, 16 of 48", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/5 (1).png", alt: "Miagao Valley post, 17 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/5 (2).png", alt: "Miagao Valley post, 18 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/6 (1).png", alt: "Miagao Valley post, 19 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/6 (2).png", alt: "Miagao Valley post, 20 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/7_Miagao Valley  (Your Story).png", alt: "Miagao Valley story, 21 of 48", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/buildablock/7 (2).png", alt: "Miagao Valley post, 22 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/7 (3).png", alt: "Miagao Valley post, 23 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/8 (1).png", alt: "Miagao Valley post, 24 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/9 (1).png", alt: "Miagao Valley post, 25 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/11.png", alt: "Miagao Valley post, 26 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/12.png", alt: "Miagao Valley post, 27 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/13.png", alt: "Miagao Valley post, 28 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/14.png", alt: "Miagao Valley post, 29 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/15.png", alt: "Miagao Valley post, 30 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/16.png", alt: "Miagao Valley post, 31 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/17.png", alt: "Miagao Valley post, 32 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/18.png", alt: "Miagao Valley post, 33 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA.png", alt: "Miagao Valley post, 34 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (2).png", alt: "Miagao Valley post, 35 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (3).png", alt: "Miagao Valley post, 36 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (4).png", alt: "Miagao Valley post, 37 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (5).png", alt: "Miagao Valley post, 38 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (6).png", alt: "Miagao Valley post, 39 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (7).png", alt: "Miagao Valley post, 40 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (8).png", alt: "Miagao Valley post, 41 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (9).png", alt: "Miagao Valley post, 42 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (10).png", alt: "Miagao Valley post, 43 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (11).png", alt: "Miagao Valley post, 44 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (12).png", alt: "Miagao Valley post, 45 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (13).png", alt: "Miagao Valley post, 46 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (14).png", alt: "Miagao Valley post, 47 of 48", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/buildablock/TO BE APPROVED BY SOA (15).png", alt: "Miagao Valley post, 48 of 48", width: 1080, height: 1080 },
    ],
  },
  {
    slug: "ride-in-jla",
    title: "Ride in JLA",
    org: "Ride in JLA",
    role: "Social media",
    media: [
      { type: "image", src: "/images/creative/ridejla/1_Red and Black Car Rental Business Slideshow Video.png", alt: "Ride in JLA post, 1 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/2.png", alt: "Ride in JLA post, 2 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/2_Orange and White Modern Car Rental Instagram Post.png", alt: "Ride in JLA post, 3 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/3_Carpooling.png", alt: "Ride in JLA post, 4 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/4.png", alt: "Ride in JLA post, 5 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/4_Carpooling.png", alt: "Ride in JLA post, 6 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/5.png", alt: "Ride in JLA post, 7 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/5_Grey Illustrative Airport Transfer Chauffeur Service Instagram Post.png", alt: "Ride in JLA post, 8 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/6_Bold Red Rent a Car Facebook Post.png", alt: "Ride in JLA post, 9 of 21", width: 940, height: 788 },
      { type: "image", src: "/images/creative/ridejla/7.png", alt: "Ride in JLA post, 10 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/7_Green Minimalist Easy Couple Traveling Instagram Post.png", alt: "Ride in JLA post, 11 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/8.png", alt: "Ride in JLA post, 12 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/8_Black Yellow Bold Modern Car Rental Service Promotion Instagram Post.png", alt: "Ride in JLA post, 13 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/8 (1).png", alt: "Ride in JLA post, 14 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/9.png", alt: "Ride in JLA post, 15 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/9_Blue and Green Illustrated Carpool Week Instagram Post.png", alt: "Ride in JLA post, 16 of 21", width: 1080, height: 1350 },
      { type: "image", src: "/images/creative/ridejla/10_Red and Black Car Rental Business Slideshow Video (Facebook Cover).png", alt: "Ride in JLA banner, 17 of 21", width: 851, height: 315 },
      { type: "image", src: "/images/creative/ridejla/11.png", alt: "Ride in JLA post, 18 of 21", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/11_Grey Black Illustrative Car Rental Service Logo.png", alt: "Ride in JLA logo, 19 of 21", width: 500, height: 500 },
      { type: "image", src: "/images/creative/ridejla/12_Red and Black Car Rental Business Slideshow Video.png", alt: "Ride in JLA banner, 20 of 21", width: 1920, height: 1080 },
      { type: "image", src: "/images/creative/ridejla/13.png", alt: "Ride in JLA post, 21 of 21", width: 1080, height: 1080 },
    ],
  },
  {
    slug: "stallion-car-rental",
    title: "Stallion Car Rental Iloilo",
    org: "Stallion Car Rental Iloilo",
    role: "Social media",
    media: [
      { type: "image", src: "/images/creative/stallion/1.png", alt: "Stallion Car Rental Iloilo post, 1 of 8", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/2 (1).png", alt: "Stallion Car Rental Iloilo post, 2 of 8", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/2 (2).png", alt: "Stallion Car Rental Iloilo post, 3 of 8", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/3.png", alt: "Stallion Car Rental Iloilo post, 4 of 8", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/4 (1).png", alt: "Stallion Car Rental Iloilo post, 5 of 8", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/5 (1).png", alt: "Stallion Car Rental Iloilo post, 6 of 8", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/6.png", alt: "Stallion Car Rental Iloilo post, 7 of 8", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/stallion/9 (1).png", alt: "Stallion Car Rental Iloilo post, 8 of 8", width: 1080, height: 1080 },
    ],
  },
  {
    // [TODO] Confirm the brand name, your role, and the year.
    slug: "crafts-and-candles",
    title: "Crafts and Candles",
    org: "Crafts and Candles",
    media: [
      { type: "image", src: "/images/creative/candle/1_Your actions can be part of the solution.png", alt: "Crafts and Candles post, 1 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/2_Add a heading.png", alt: "Crafts and Candles post, 2 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/3_Untitled design.png", alt: "Crafts and Candles post, 3 of 28", width: 940, height: 788 },
      { type: "image", src: "/images/creative/candle/4_Copy of Modern Phone Mockup Bubble Chat Q & A Instagram Post.png", alt: "Crafts and Candles story, 4 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/5_Crafts and Candles Logo.png", alt: "Crafts and Candles logo, 5 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/6_Pre Order.png", alt: "Crafts and Candles post, 6 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/7_Availability of products.png", alt: "Crafts and Candles post, 7 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/8_new product.png", alt: "Crafts and Candles post, 8 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/9_Terracotta Abstract Giveaway Instagram Post .png", alt: "Crafts and Candles post, 9 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/10_Modern Phone Mockup Bubble Chat Q & A Instagram Post.png", alt: "Crafts and Candles post, 10 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/11_Untitled design.png", alt: "Crafts and Candles story, 11 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/12_Brown Philippines National Heroes Day Social Media Post.png", alt: "Crafts and Candles post, 12 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/13_Modern Giveaway Coffee with Phone Freebie Contest Instagram Story.png", alt: "Crafts and Candles story, 13 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/14_Copy of Phone Notification Reminder Instagram Post.png", alt: "Crafts and Candles story, 14 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/15_Copy of Brown Philippines National Heroes Day Social Media Post.png", alt: "Crafts and Candles story, 15 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/16_Guess the Product Quiz Instagram Post.png", alt: "Crafts and Candles post, 16 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/17_Green Day Cream Skin Care Instagram Post.png", alt: "Crafts and Candles post, 17 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/18_Question and Answer Instagram Story.png", alt: "Crafts and Candles story, 18 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/19_Phone Notification Reminder Instagram Post.png", alt: "Crafts and Candles post, 19 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/20_Terracotta Abstract Giveaway Instagram Story.png", alt: "Crafts and Candles story, 20 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/21_Last Day Call Giveaway Instagram Post.png", alt: "Crafts and Candles post, 21 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/22_Pastel Launching Soon Instagram Post.png", alt: "Crafts and Candles post, 22 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/23_@reallygreatsite.png", alt: "Crafts and Candles post, 23 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/24_Launching Soon Feminine Elegant Instagram Post.png", alt: "Crafts and Candles post, 24 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/26_Launching Soon Elegant Feminine Instagram Story.png", alt: "Crafts and Candles story, 25 of 28", width: 1080, height: 1920 },
      { type: "image", src: "/images/creative/candle/27_Simple Watercolor Pop Up Message Instagram Post.png", alt: "Crafts and Candles post, 26 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/28_Untitled design.png", alt: "Crafts and Candles post, 27 of 28", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/candle/29_world humanitarian day.png", alt: "Crafts and Candles post, 28 of 28", width: 1080, height: 1080 },
    ],
  },
  {
    slug: "other-work",
    title: "Other work",
    org: "Other work",
    media: [
      { type: "image", src: "/images/creative/others/7.png", alt: "UPV Softball Club tryouts poster, September 2025", width: 1080, height: 1080 },
      { type: "image", src: "/images/creative/others/gooddeeds-logo.png", alt: "GoodDeeds logo", width: 500, height: 500 },
    ],
  },
];
