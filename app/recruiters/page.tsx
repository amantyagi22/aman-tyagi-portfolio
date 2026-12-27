import Link from "next/link";
import { PageHeader, PageShell, SocialIcons, wrap } from "@/components/Page";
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
        aside={<SocialIcons />}
      />

      <ul className="on-ink">
        {PROOF.map((p) => (
          <li key={p.href} className="border-b-2 border-current last:border-b-0">
            <Link
              href={p.href}
              className={`${wrap} grid items-center gap-2 py-8 hover:bg-white hover:text-ink md:grid-cols-12 md:gap-8 md:py-10`}
            >
              <span className="display text-[clamp(3rem,8.5vw,9rem)] md:col-span-7">{p.value}</span>
              <span className="tight text-2xl md:col-span-5 md:text-3xl">{p.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <dl className={`${wrap} mt-16 md:mt-24`}>
        {FACTS.map((f) => (
          <div key={f.label} className="grid gap-2 border-t-2 border-ink py-6 md:grid-cols-12 md:gap-8">
            <dt className="text-lg md:col-span-4">{f.label}</dt>
            <dd className="tight text-2xl md:col-span-8 md:text-4xl">{f.value}</dd>
          </div>
        ))}
      </dl>
    </PageShell>
  );
}
