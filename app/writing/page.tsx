import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, PageShell, wrap } from "@/components/Page";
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
      <ul className={`${wrap}`}>
        {posts.map((p) => (
          <li key={p.slug} className="border-t-2 border-ink last:border-b-2">
            <Link href={`/writing/${p.slug}`} className="group grid gap-3 py-8 md:grid-cols-12 md:gap-8">
              <span className="text-lg md:col-span-4">{p.draft ? "Draft, dev only" : p.date}</span>
              <span className="md:col-span-8">
                <span className="tight block text-[clamp(1.75rem,3.6vw,3.5rem)] group-hover:underline">{p.title}</span>
                <span className="mt-3 block max-w-[60ch] text-lg">{p.summary}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
