import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, PageShell, Section } from "@/components/Page";
import { pageMeta } from "@/lib/seo";
import { posts } from "@/lib/writing";

export const metadata = pageMeta(
  "/writing",
  "Writing",
  "Deep dives on real engineering decisions: migrations, performance and production LLM systems.",
);

export default function WritingPage() {
  // no "coming soon" page: until a post is published, the route does not exist
  if (!posts.length) notFound();

  return (
    <PageShell>
      <PageHeader title="Writing" lede="Real decisions, written up: the problem, what I did, what I would change." />
      <Section title="Posts">
        <ul className="grid gap-3">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/writing/${p.slug}`} className="card block p-4 transition-transform hover:-translate-y-0.5">
                <span className="text-xs text-mute">{p.draft ? "Draft, dev only" : p.date}</span>
                <span className="mt-1 block font-semibold text-ink">{p.title}</span>
                <span className="mt-1 block">{p.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </PageShell>
  );
}
