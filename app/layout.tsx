import type { Metadata, Viewport } from "next";
import { Bowlby_One, Comic_Neue } from "next/font/google";
import "./globals.css";

const display = Bowlby_One({ variable: "--font-bowlby", weight: "400", subsets: ["latin"] });
const lettering = Comic_Neue({ variable: "--font-comic", weight: ["400", "700"], subsets: ["latin"] });

const title = "Aman Tyagi - AI and Backend Engineer";
const description =
  "AI and backend engineer. Production RAG, LLM agents and backends that hold, told as a comic you fall through.";

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL("https://www.amantyagi.me"),
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Aman Tyagi", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0910" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${lettering.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
