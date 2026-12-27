import type { NextConfig } from "next";

/* The site is one page. Links to the pages it used to have land on the part
   that replaced them. Temporary, so browsers do not remember them for good. */
const MOVED: [string, string][] = [
  ["/work", "/#stories"],
  ["/work/launch-risk-agent", "/#sense"],
  ["/work/rag-assistant", "/#worlds"],
  ["/work/debugging-simulator", "/#training"],
  ["/recruiters", "/#contact"],
  ["/resume", "/#issues"],
  ["/how-i-build", "/"],
  ["/writing", "/"],
  ["/writing/:slug", "/#train"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return MOVED.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
