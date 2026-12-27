import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cover } from "@/components/Cover";
import { Diagram } from "@/components/Diagram";
import { PageHeader, PageShell, Pill, Section, TextSection } from "@/components/Page";
import { pageMeta } from "@/lib/seo";
import { getProject, projects } from "@/lib/work";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  return p ? pageMeta(`/work/${p.slug}`, p.title, p.summary) : {};
}

export default async function ProjectPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  return (
    <PageShell>
      <PageHeader
        crumb={{ label: "Work", href: "/#work" }}
        title={p.title}
        lede={p.summary}
        cover={<Cover slug={p.slug} />}
      >
        <p className="mt-2 text-sm text-mute">{p.context}</p>
        {p.live || p.repo ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {p.live ? (
              <Pill href={p.live} solid>
                Live demo
              </Pill>
            ) : null}
            {p.repo ? <Pill href={p.repo}>Code on GitHub</Pill> : null}
          </div>
        ) : null}
      </PageHeader>

      <Section title="In short">
        <ul className="grid gap-3 sm:grid-cols-3">
          {p.proof.map((f) => (
            <li key={f.label} className="card p-4">
              <p className="text-2xl font-semibold tracking-[-0.03em] text-ink">{f.value}</p>
              <p className="mt-1 text-sm leading-normal">{f.label}</p>
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.stack.map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
        </ul>
      </Section>

      {p.sections.map((s) => (
        <TextSection
          key={s.title}
          title={s.title}
          body={s.body}
          steps={s.steps}
        >
          {s.title === "Architecture" ? <Diagram spec={p.diagram} /> : null}
        </TextSection>
      ))}
    </PageShell>
  );
}
