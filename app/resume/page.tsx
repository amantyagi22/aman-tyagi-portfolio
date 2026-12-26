import Link from "next/link";
import { PrintButton, RecruiterResume } from "@/components/RecruiterResume";
import { links } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/resume",
  "Resume",
  "Senior software engineer: production RAG, LLM agents and multi-tenant backends. Printable resume.",
);

/* Static, no motion, prints to one clean page. */

export default function ResumePage() {
  return (
    <div className="min-h-[100dvh]">
      <div className="no-print mx-auto flex w-full items-center justify-between gap-2 px-4 pt-5 md:px-8">
        <Link
          href="/"
          className="btn whitespace-nowrap"
        >
          ← Aman Tyagi
        </Link>
        <div className="flex items-center gap-2">
          <PrintButton />
          <a
            href={links.email}
            className="btn btn-solid whitespace-nowrap max-sm:hidden"
          >
            Get in touch
          </a>
        </div>
      </div>
      <RecruiterResume />
    </div>
  );
}
