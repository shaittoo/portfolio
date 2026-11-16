import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";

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
    "Software engineer in Iloilo, Philippines. I build full stack web apps with Next.js, TypeScript, and Node.js.",
  openGraph: {
    title: "Shaina Talisay | Software Engineer",
    description:
      "Software engineer in Iloilo, Philippines. I build full stack web apps with Next.js, TypeScript, and Node.js.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="focus-ring button-sm fixed left-4 top-4 z-[60] -translate-y-24 rounded-full bg-foreground px-3 py-2 text-background transition-transform duration-300 ease-out-soft focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <Nav />
        {children}
      </body>
    </html>
  );
}
