import type { Metadata } from "next";
import { Caveat, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

/* Sets the theme before the first paint, so dark visitors never see a flash */
const THEME = `try{var t=localStorage.theme}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")`;

export const metadata: Metadata = {
  // sub-pages set a bare title ("Work") and the template adds the name
  title: {
    default: "Aman Tyagi - AI & Backend Engineer",
    template: "%s - Aman Tyagi",
  },
  description:
    "Senior software engineer building production RAG, LLM agents and multi-tenant backends on Node.js, Python and AWS.",
  metadataBase: new URL("https://www.amantyagi.me"),
  openGraph: {
    title: "Aman Tyagi - AI & Backend Engineer",
    description:
      "Production RAG, LLM agents and multi-tenant backends on Node.js, Python and AWS.",
    url: "https://www.amantyagi.me",
    siteName: "Aman Tyagi",
    type: "website",
  },
  // no title or description: cards fall back to each page's og: tags
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${caveat.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
      </head>
      <body className="min-h-full font-sans">
        {children}
      </body>
    </html>
  );
}
