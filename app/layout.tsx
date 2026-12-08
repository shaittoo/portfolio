import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import MusicDrawer from "@/components/MusicDrawer";
import MusicPlayer from "@/components/music/MusicPlayer";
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
  title: "Shaina Talisay | Software Engineer",
  description:
    "Software engineer in the Philippines. I build full stack web apps with Next.js, TypeScript, and Node.js.",
  openGraph: {
    title: "Shaina Talisay | Software Engineer",
    description:
      "Software engineer in the Philippines. I build full stack web apps with Next.js, TypeScript, and Node.js.",
    type: "website",
  },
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
      </head>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="focus-ring button-sm fixed left-4 top-4 z-[60] -translate-y-24 rounded-full bg-accent px-3 py-2 text-on-accent transition-transform duration-300 ease-out-soft focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <Nav />
        {children}
        {/* Custom player once songs are listed, otherwise the plain playlist embed. */}
        {tracks.length > 0 ? <MusicPlayer /> : <MusicDrawer />}
      </body>
    </html>
  );
}
