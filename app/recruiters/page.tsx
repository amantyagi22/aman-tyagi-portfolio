import Link from "next/link";
import { Actions, PageHeader, PageShell, Section } from "@/components/Page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/recruiters",
  "For recruiters",
  "Aman Tyagi in one minute: Senior Software Engineer targeting SDE 2, AI engineer and backend roles. India, IST, open to remote.",
);

/* The one-minute page: role and stack, then three proofs.
   The contact block the shell adds is the way to act. */

const FACTS: { label: string; value: string }[] = [
  {
    label: "Now",
    value: "Senior Software Engineer at Delightree",
  },
  {
    label: "Looking for",
    value: "SDE 2, AI engineer or backend roles, remote or in India",
  },
  {
    label: "Stack",
    value:
      "Node.js, TypeScript, Python, MongoDB, Redis, AWS, RAG and LLM agents",
  },
];

const PROOF = [
  {
    value: "600k+",
    label:
      "users moved between chat providers in under 50 minutes, zero downtime",
    href: "/#incidents",
  },
  {
    value: "90x",
    label: "faster leaderboard, 4.5 seconds to 50 milliseconds",
    href: "/#incidents",
  },
  {
    value: "110+",
    label: "tests behind an AI agent I took from my own prototype to beta",
    href: "/work/launch-risk-agent",
  },
];

export default function RecruitersPage() {
  return (
    <PageShell>
      <PageHeader
        title="For recruiters"
        lede="Backend and AI engineer with production RAG, LLM agents and multi-tenant systems behind me."
      >
        <div className="mt-5">
          <Actions />
        </div>
      </PageHeader>

      <Section title="At a glance">
        <dl>
          {FACTS.map((f) => (
            <div key={f.label} className="grid gap-x-4 border-t border-line py-3 first:border-t-0 first:pt-0 sm:grid-cols-[8.5rem_1fr]">
              <dt className="text-mute">{f.label}</dt>
              <dd className="font-medium text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Three proofs" note="Each one opens the story behind it">
        <ul className="grid gap-3 sm:grid-cols-3">
          {PROOF.map((p) => (
            <li key={p.value}>
              <Link href={p.href} className="card block h-full p-4 transition-transform hover:-translate-y-0.5">
                <span className="block text-3xl font-semibold tracking-[-0.03em] text-ink">{p.value}</span>
                <span className="mt-1 block text-sm leading-normal">{p.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </PageShell>
  );
}
