import type { Metadata, Viewport } from "next";
import { Caveat, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const sans = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const hand = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

const title = "Aman Tyagi - AI and Backend Engineer";
const description =
  "Senior Software Engineer building AI agents, RAG systems and the backends they run on. 600,000+ users migrated with zero downtime, a 90x faster leaderboard.";

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL("https://www.amantyagi.me"),
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Aman Tyagi", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfb" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0f" },
  ],
};

/* Set the theme before the first paint, so the page never flashes the wrong one */
const THEME = `try{document.documentElement.dataset.theme=localStorage.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${hand.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
