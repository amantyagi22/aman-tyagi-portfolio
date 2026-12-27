import Image from "next/image";
import { Banner } from "@/components/Banner";
import { Buddy } from "@/components/Buddy";
import { Clock, Dock } from "@/components/Dock";
import { Icon } from "@/components/Icon";
import { jobs, links, skills, work, years } from "@/lib/data";
import { jsonLd, personJsonLd } from "@/lib/seo";

const out = { target: "_blank", rel: "noopener" };
const step = (i: number) => ({ "--i": i }) as React.CSSProperties;
const H2 = "border-b border-line pb-3 text-[1.75rem] leading-tight";

const REACH = [
  { label: "GitHub", icon: "github", href: links.github },
  { label: "LinkedIn", icon: "linkedin", href: links.linkedin },
  { label: "Email", icon: "mail", href: `mailto:${links.email}` },
] as const;

export default function Home() {
  return (
    <div id="top" className="mx-auto max-w-[748px] px-3.5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd) }} />
      <a href="#work" className="tag sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50">Skip to work</a>
      <Dock />

      <header className="pt-3">
        <Banner />
        <div className="in relative mt-6 inline-block" style={step(1)}>
          <Image src="/aman.webp" alt="Pixel-art portrait of Aman Tyagi wearing headphones" width={432} height={432} unoptimized priority className="tile size-[72px] object-cover" />
          <p className="tag absolute -right-24 -bottom-2 flex items-center gap-1.5 font-medium whitespace-nowrap shadow-sm">
            <span className="size-1.5 rounded-full bg-[#22a55b]" />
            open to roles
          </p>
        </div>
        <h1 className="in mt-5 text-[clamp(2rem,7.4vw,2.75rem)] leading-[1.14] text-balance" style={step(2)}>
          I&apos;m Aman
          <Buddy />
          I build AI agents, RAG systems and the backends that keep them standing.
        </h1>
        <p className="in mt-5 max-w-[38em] text-muted" style={step(3)}>
          Senior Software Engineer at Delightree in Bangalore. I take features from a first proof of concept to production,
          and I lead releases across teams. <span className="font-medium text-fg">{years()} years in, and open to new roles.</span>
        </p>
        <div className="in mt-6 flex flex-wrap items-center gap-x-3 gap-y-3 text-muted" style={step(4)}>
          Reach out
          {REACH.map((r) => (
            <a key={r.label} href={r.href} aria-label={r.label} className="tile size-10 text-fg" {...(r.icon === "mail" ? {} : out)}>
              <Icon name={r.icon} className="size-4" />
            </a>
          ))}
          <span>Open to SDE 2, AI and backend roles.</span>
        </div>
      </header>

      <main className="mt-24 grid gap-20">
        <section id="work" className="in" style={step(5)}>
          <h2 className={H2}>Work</h2>
          <ul className="mt-2">
            {work.map((w) => {
              const inner = (
                <>
                  <span className="grid size-11 place-items-center rounded-[12px] text-white shadow-sm" style={{ background: w.tile }}>
                    <Icon name={w.icon} className="size-5" />
                  </span>
                  <span>
                    <span className="block font-medium">{w.name}</span>
                    <span className="block text-sm text-muted">{w.about}</span>
                  </span>
                  {w.href ? <Icon name="arrow" className="go size-4 text-muted" /> : <span className="text-right text-xs whitespace-nowrap text-muted max-sm:hidden">{w.stat}</span>}
                </>
              );
              return (
                <li key={w.name} className="border-b border-line last:border-0">
                  {w.href ? <a href={w.href} {...out} className="row">{inner}</a> : <div className="row">{inner}</div>}
                </li>
              );
            })}
          </ul>
        </section>

        <section id="experience">
          <h2 className={H2}>Experience</h2>
          {jobs.map((job, i) => (
            <details key={job.company} open={i === 0} className="group border-b border-line">
              <summary className="flex items-start justify-between gap-4 py-4">
                <span>
                  <span className="block font-medium">{job.company}</span>
                  <span className="block text-sm text-muted">{job.role}</span>
                </span>
                <span className="flex items-center gap-1.5 pt-0.5 text-sm whitespace-nowrap text-muted">
                  {job.dates}
                  <Icon name="chevron" className="chev size-3.5" />
                </span>
              </summary>
              <div className="pb-5 text-sm text-muted">
                <p>{job.about}</p>
                <ul className="mt-3 list-disc space-y-1 pl-4 marker:text-line">
                  {job.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <p className="mt-4 flex flex-wrap gap-1.5 text-fg">
                  {job.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                </p>
              </div>
            </details>
          ))}
        </section>

        <section id="toolbox">
          <h2 className={H2}>Toolbox</h2>
          <dl>
            {skills.map((s) => (
              <div key={s.group} className="grid gap-2 border-b border-line py-4 sm:grid-cols-[9rem_1fr]">
                <dt className="font-medium">{s.group}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {s.names.map((n) => <span key={n} className="tag">{n}</span>)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">
            B.Tech in Computer Science and Engineering, Dr. A.P.J. Abdul Kalam Technical University, 2019 - 2023. GPA 8.23.
          </p>
        </section>
      </main>

      <footer id="contact" className="mt-24 border-t border-line pt-6 pb-10 text-sm text-muted">
        <p>
          Say hello at <a href={`mailto:${links.email}`} className="font-medium text-fg underline-offset-4 hover:underline">{links.email}</a>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-fg">
            <a href={links.github} {...out} className="hover:underline">GitHub</a>
            <a href={links.linkedin} {...out} className="hover:underline">LinkedIn</a>
            <a href={links.play} {...out} className="hover:underline">Simulator</a>
          </p>
          <p>
            My time in Bangalore <Clock />
          </p>
        </div>
        <a href={links.linkedin} {...out} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-fg px-4 font-medium text-bg transition-transform hover:-translate-y-0.5">
          Connect on LinkedIn
          <Icon name="arrow" className="size-3.5" />
        </a>
      </footer>
    </div>
  );
}
