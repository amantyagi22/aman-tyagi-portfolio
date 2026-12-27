import Link from "next/link";
import { PageShell } from "@/components/Page";
import { PrintButton, RecruiterResume } from "@/components/RecruiterResume";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/resume",
  "Resume",
  "Senior software engineer: production RAG, LLM agents and multi-tenant backends. Printable resume.",
);

/* Static, no motion, prints to one clean page. */

export default function ResumePage() {
  return (
    <PageShell plain>
      <div className="no-print flex items-center justify-between px-4 pt-2 md:px-7">
        <Link href="/" className="text-sm text-mute hover:text-ink">
          ← Aman Tyagi
        </Link>
        <PrintButton />
      </div>
      <RecruiterResume />
    </PageShell>
  );
}
