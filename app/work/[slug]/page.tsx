import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Diagram } from "@/components/Diagram";
import {
  PageHeader,
  PageShell,
  Pill,
  TextSection,
  wrap,
} from "@/components/Page";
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
        crumb={{ label: "← Work", href: "/#work" }}
        title={p.title}
        lede={p.summary}
      >
        <p className="mt-6 text-lg">{p.context}</p>
        {p.live || p.repo ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {p.live ? (
              <Pill href={p.live} solid>
                Live demo
              </Pill>
            ) : null}
            {p.repo ? <Pill href={p.repo}>Code on GitHub</Pill> : null}
          </div>
        ) : null}
      </PageHeader>

      <section className="on-ink mb-16 md:mb-24">
        <div className={`${wrap} py-10 md:py-14`}>
          <ul className="grid gap-8 sm:grid-cols-3">
            {p.proof.map((f) => (
              <li key={f.label}>
                <p className="display text-[clamp(3rem,7vw,7rem)]">{f.value}</p>
                <p className="mt-2 text-lg">{f.label}</p>
              </li>
            ))}
          </ul>
          <p className="tight mt-10 border-t-2 border-current pt-6 text-2xl">{p.stack.join(", ")}</p>
        </div>
      </section>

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
