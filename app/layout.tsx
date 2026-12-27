import type { Metadata, Viewport } from "next";
import { Inter, Michroma } from "next/font/google";
import "./globals.css";

const display = Michroma({ variable: "--font-michroma", weight: "400", subsets: ["latin"] });
const text = Inter({ variable: "--font-inter", subsets: ["latin"] });

const title = "Aman Tyagi - AI and Backend Engineer";
const description =
  "AI and backend engineer. Production RAG, LLM agents and backends that hold, told as one climb from the ground to orbit.";

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL("https://www.amantyagi.me"),
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Aman Tyagi", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#05080c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
