import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import Nav from "@/components/Nav";
import { getAllPosts } from "@/lib/posts";
import MusicDrawer from "@/components/MusicDrawer";
import MusicPlayer from "@/components/music/MusicPlayer";
import UiSounds from "@/components/UiSounds";
import FluidCursor from "@/components/FluidCursor";
import BackToTop from "@/components/BackToTop";
import ClosingCta from "@/components/ClosingCta";
import SiteFooter from "@/components/SiteFooter";
import HideOn from "@/components/HideOn";
import { tracks } from "@/data/portfolio";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Makes every relative URL in metadata (canonical links, preview images) absolute.
  metadataBase: new URL(SITE_URL),
  title: "Shaina Talisay | Software Engineer",
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Shaina Talisay | Software Engineer",
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "Shaina Talisay",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shaina Talisay | Software Engineer",
    description: SITE_DESCRIPTION,
  },
  // Google Search Console: paste the code from the "HTML tag" verification method here.
  // verification: { google: "PASTE_YOUR_CODE" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Applies the saved theme before the page paints, so there is no flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        {/* Skips the pixel intro if it already played this session, or for reduced motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("intro-seen")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch(e){document.documentElement.dataset.intro="skip"}`,
          }}
        />
        <noscript>
          <style>{`.pixel-intro{display:none}`}</style>
        </noscript>
      </head>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="focus-ring button-sm fixed left-4 top-4 z-[60] -translate-y-24 rounded-full bg-accent px-3 py-2 text-on-accent transition-transform duration-300 ease-out-soft focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <UiSounds />
        <FluidCursor />
        <Nav hasCaseStudies={getAllPosts().length > 0} />
        {/* On wide screens, pad both sides by the sidebar's width (224px): the content stays
            centered on the screen, and the sidebar's labels never cover it. */}
        <div className="flex flex-1 flex-col xl:px-56">
          {children}
          {/* Closing pitch on every page except /contact, where the form already is. */}
          <HideOn paths={["/contact"]}>
            <ClosingCta />
          </HideOn>
          <SiteFooter />
        </div>
        {/* Custom player once songs are listed, otherwise the plain playlist embed. */}
        {tracks.length > 0 ? <MusicPlayer /> : <MusicDrawer />}
        <BackToTop />
      </body>
    </html>
  );
}
