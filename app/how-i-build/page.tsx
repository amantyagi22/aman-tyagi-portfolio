import Link from "next/link";
import { PageHeader, PageShell, wrap } from "@/components/Page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/how-i-build",
  "How I build",
  "Six rules Aman Tyagi follows when shipping LLM features, each one in use in a case study.",
);

/* Each practice names where it is in use, so every claim on this page can be
   checked against a case study rather than taken on faith. */
const PRACTICES: {
  rule: string;
  detail: string;
  where: { label: string; href: string }[];
}[] = [
  {
    rule: "The decision stays deterministic. The model explains it.",
    detail:
      "Scores and flags come from code that returns the same answer twice. The LLM ranks, drafts and coaches on top, so a bad generation is an annoyance, not a wrong decision.",
    where: [
      { label: "debugging simulator", href: "/work/debugging-simulator" },
      { label: "launch-risk agent", href: "/work/launch-risk-agent" },
    ],
  },
  {
    rule: "Grade against a fixed set.",
    detail:
      "A golden test set for answers, backtests for predictions. A change is better when the numbers say so, not when a few manual tries look good.",
    where: [
      { label: "RAG assistant", href: "/work/rag-assistant" },
      { label: "launch-risk agent", href: "/work/launch-risk-agent" },
    ],
  },
  {
    rule: "Decline below a confidence floor.",
    detail:
      'An answer without a source it can cite is not an answer. Saying "I could not find this" is a feature.',
    where: [{ label: "RAG assistant", href: "/work/rag-assistant" }],
  },
  {
    rule: "Bound the cost in the design, not the invoice.",
    detail:
      "Rolling summarization keeps the context, and the token bill, flat as a conversation grows.",
    where: [{ label: "RAG assistant", href: "/work/rag-assistant" }],
  },
  {
    rule: "Plan the failure path first.",
    detail:
      "A fallback model, then a fixed message, and the score never depends on either. A dead-letter queue so one bad record cannot sink a nightly run.",
    where: [
      { label: "debugging simulator", href: "/work/debugging-simulator" },
      { label: "launch-risk agent", href: "/work/launch-risk-agent" },
    ],
  },
  {
    rule: "Trace every call.",
    detail:
      "Every prompt, retrieval and response is traced, so a wrong answer can be replayed step by step instead of guessed at.",
    where: [{ label: "RAG assistant", href: "/work/rag-assistant" }],
  },
];

export default function HowIBuildPage() {
  return (
    <PageShell>
      <PageHeader
        title="How I build"
        lede="Six rules for shipping LLM features, each one in use in a case study."
      />

      <ol className={wrap}>
        {PRACTICES.map((p, i) => (
          <li key={p.rule} className="grid gap-4 border-t-2 border-ink py-8 md:grid-cols-12 md:gap-8 md:py-12">
            <span className="display text-5xl md:col-span-2 md:text-7xl">{i + 1}</span>
            <p className="tight text-[clamp(1.75rem,3.4vw,3.25rem)] text-balance md:col-span-5">{p.rule}</p>
            <div className="md:col-span-5">
              <p className="max-w-[56ch] text-lg leading-relaxed">{p.detail}</p>
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                <span>In use:</span>
                {p.where.map((w) => (
                  <Link key={w.href} href={w.href} className="link">
                    {w.label}
                  </Link>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
