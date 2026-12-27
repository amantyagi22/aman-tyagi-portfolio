import type { NextConfig } from "next";

/* The site is one page. Links to the pages it used to have land on the part
   that replaced them. Temporary, so browsers do not remember them for good. */
const MOVED: [string, string][] = [
  ["/work", "/#work"],
  ["/work/:slug", "/#work"],
  ["/recruiters", "/#contact"],
  ["/resume", "/Aman-Tyagi-Resume.pdf"],
  ["/how-i-build", "/"],
  ["/writing", "/"],
  ["/writing/:slug", "/#work"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return MOVED.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
