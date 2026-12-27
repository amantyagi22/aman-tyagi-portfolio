import Image from "next/image";
import { Cover, Mark } from "@/components/Cover";
import { Icon, type IconKey } from "@/components/Icon";
import { Clock, ThemeButton } from "@/components/Live";
import { jobs, links, numbers, skills, work, years } from "@/lib/data";
import { jsonLd, personJsonLd } from "@/lib/seo";

const out = { target: "_blank", rel: "noopener" };

const Hatch = () => <div aria-hidden="true" className="rule hatch" />;

function Heading({ children, count }: { children: string; count?: number }) {
  return (
    <h2 className="rule px-4 py-2 text-[1.75rem] leading-tight font-semibold tracking-tight">
      {children}
      {count && <sup className="ml-1 font-mono text-xs font-normal text-faint">({count})</sup>}
    </h2>
  );
}

function Fact({ icon, children }: { icon: IconKey; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-4">
      <span className="box box-soft size-6">
        <Icon name={icon} className="size-3.5" />
      </span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}

/* a handwritten note in the margin, with its arrow. Only where there is a margin. */
function Note({ children, side, className }: { children: React.ReactNode; side: "left" | "right"; className: string }) {
  return (
    <p aria-hidden="true" className={`note max-xl:hidden ${side === "left" ? "right-full mr-5 -rotate-3 text-right" : "left-full ml-5 rotate-2"} ${className}`}>
      {children}
      <svg viewBox="0 0 24 24" className={`absolute top-full size-5 ${side === "left" ? "right-0" : "left-0 -scale-x-100"}`} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        <path d="M6 3c0 8 4 13 13 15M19 18l-5-.5M19 18l-2-4.5" />
      </svg>
    </p>
  );
}

const REACH = [
  { label: "GitHub", icon: "github", href: links.github },
  { label: "LinkedIn", icon: "linkedin", href: links.linkedin },
  { label: "Email", icon: "mail", href: `mailto:${links.email}` },
] as const;

export default function Home() {
  return (
    <div id="top" className="mx-auto max-w-[748px] border-x border-line">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd) }} />
      <a href="#experience" className="tag sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50">Skip to experience</a>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-bg/85 px-4 backdrop-blur-md">
        <a href="#top" aria-label="Aman Tyagi, back to top">
          <Mark />
        </a>
        <nav aria-label="Main" className="flex items-center gap-4 font-mono text-[13px] text-muted max-[360px]:gap-3">
          <a href="#experience" className="hover:text-accent">Experience</a>
          <a href="#work" className="hover:text-accent">Work</a>
          <a href="#stack" className="hover:text-accent max-[400px]:hidden">Stack</a>
          <ThemeButton />
        </nav>
      </header>

      <main>
        <section className="rule relative h-[clamp(300px,53.5vw,400px)]">
          <Cover />
          <div className="absolute inset-x-0 bottom-0 flex items-end">
            <div className="relative flex-none border-t border-r border-line bg-bg">
              <Image src="/aman.webp" alt="Pixel-art portrait of Aman Tyagi wearing headphones" width={432} height={432} unoptimized priority className="size-28 sm:size-40" />
              <p aria-hidden="true" className="absolute inset-y-0 right-full mr-4 flex w-4 items-center justify-center border-y border-faint font-mono text-[10px] text-faint max-xl:hidden">
                <span className="absolute inset-y-0 left-1/2 w-px bg-faint" />
                <span className="relative -rotate-90 bg-bg px-1">160</span>
              </p>
            </div>
            <div className="min-w-0 flex-1 bg-bg/80">
              <h1 className="border-t border-line px-4 py-1 text-[1.75rem] leading-tight font-semibold tracking-tight sm:text-3xl">Aman Tyagi</h1>
              <p className="border-t border-line px-4 py-2 font-mono text-[13px] text-muted">AI agents, and the backends that keep them standing.</p>
            </div>
          </div>
        </section>
        <Hatch />

        <section className="rule relative p-4">
          <ul className="grid gap-x-6 gap-y-2.5 font-mono text-[13px] sm:grid-cols-2">
            <Fact icon="code">Senior Software Engineer <span className="font-medium text-accent">@Delightree</span></Fact>
            <Fact icon="clock"><Clock /></Fact>
            <Fact icon="pin">Bangalore, India</Fact>
            <Fact icon="briefcase">
              <span className="mr-2 inline-block size-1.5 rounded-full bg-[#2fa36b] align-middle" />
              Open to SDE 2, AI and backend roles
            </Fact>
            <Fact icon="mail"><a href={`mailto:${links.email}`} className="link break-all">{links.email}</a></Fact>
          </ul>
        </section>
        <section className="rule relative flex gap-2 p-4">
          <Note side="left" className="top-1">say hello</Note>
          {REACH.map((r) => (
            <a key={r.label} href={r.href} aria-label={r.label} className="box size-8 hover:border-accent hover:text-accent" {...(r.icon === "mail" ? {} : out)}>
              <Icon name={r.icon} className="size-4" />
            </a>
          ))}
        </section>
        <Hatch />

        <section>
          <Heading>About</Heading>
          <ul className="rule list-disc space-y-2 py-4 pr-4 pl-9 marker:text-faint">
            <li>I&apos;m a backend engineer with {years()} years of building things people use every day, now mostly AI agents and RAG systems.</li>
            <li>I take a feature from my own first proof of concept to production, and I lead the release across teams.</li>
            <li>I like the unglamorous parts: tenant isolation, tests, migrations that nobody notices.</li>
          </ul>
        </section>
        <Hatch />

        <section id="experience" className="relative">
          <Note side="right" className="top-16">I&apos;m here now</Note>
          <Heading count={jobs.length}>Experience</Heading>
          {jobs.map((job, i) => (
            <details key={job.company} open className="rule">
              <summary className="flex items-start gap-3 p-4">
                <span className="box box-soft size-6 font-mono text-xs font-medium">{job.company[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="text-lg leading-6 font-medium">
                      {job.company}
                      {i === 0 && <span aria-label="Current" className="ml-2 inline-block size-1.5 rounded-full bg-accent align-middle" />}
                    </span>
                    <span className="text-[13px] text-muted">{job.place}</span>
                  </span>
                  <span className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4">
                    <span>{job.role}</span>
                    <span className="font-mono text-[13px] text-muted">{job.dates}</span>
                  </span>
                </span>
                <Icon name="chevron" className="chev mt-1 size-3.5 text-faint" />
              </summary>
              <div className="pr-4 pb-5 pl-13 text-muted">
                <p>{job.about}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 marker:text-faint">
                  {job.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {job.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                </p>
              </div>
            </details>
          ))}
        </section>
        <Hatch />

        <section className="rule px-4 py-5">
          <p className="text-center font-mono text-xs tracking-widest text-faint uppercase">By the numbers</p>
          <dl className="mt-4 space-y-2">
            {numbers.map(([label, value]) => (
              <div key={label} className="flex items-baseline gap-3">
                <dt>{label}</dt>
                <span aria-hidden="true" className="flex-1 border-b border-dotted border-faint/60" />
                <dd className="font-mono font-medium text-accent">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Hatch />

        <section id="work">
          <Heading count={work.length}>Work</Heading>
          <ul className="rule grid gap-px bg-line sm:grid-cols-2">
            {work.map((w) => {
              const body = (
                <>
                  <span className="flex items-center gap-2.5 font-medium">
                    <span className="size-2" style={{ background: w.hue }} />
                    {w.name}
                    {w.href && <Icon name="arrow" className="go ml-auto size-3.5 text-faint transition-all" />}
                  </span>
                  <span className="mt-1.5 block text-sm text-muted">{w.about}</span>
                  <span className="mt-3 block font-mono text-xs text-faint">{w.stat}</span>
                </>
              );
              return (
                <li key={w.name} className="bg-bg">
                  {w.href ? (
                    <a href={w.href} {...out} className="block h-full p-4 transition-colors hover:bg-(--wash) [&:hover_.go]:translate-x-0.5 [&:hover_.go]:-translate-y-0.5 [&:hover_.go]:text-accent">{body}</a>
                  ) : (
                    <div className="h-full p-4">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
        <Hatch />

        <section id="stack">
          <Heading>Stack</Heading>
          <dl>
            {skills.map((s, i) => (
              <div key={s.group} className="rule grid gap-2 p-4 sm:grid-cols-[10rem_1fr]">
                <dt>
                  <span className="mr-2 font-mono text-xs text-accent">0{i + 1}</span>
                  {s.group}
                </dt>
                <dd className="flex flex-wrap gap-1.5">
                  {s.names.map((n) => <span key={n} className="tag">{n}</span>)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <Hatch />

        <section>
          <Heading>Education</Heading>
          <div className="rule flex flex-wrap items-baseline justify-between gap-x-4 p-4">
            <p>
              <span className="font-medium">B.Tech, Computer Science and Engineering</span>
              <span className="block text-muted">Dr. A.P.J. Abdul Kalam Technical University. GPA 8.23.</span>
            </p>
            <p className="font-mono text-[13px] text-muted">2019 - 2023</p>
          </div>
        </section>
        <Hatch />
      </main>

      <footer id="contact" className="rule px-4 py-8 text-center">
        <p className="text-xl font-semibold tracking-tight">Have a role or a hard backend problem?</p>
        <a href={`mailto:${links.email}`} className="link mt-2 inline-block font-mono text-sm">{links.email}</a>
        <p className="mt-6 flex justify-center gap-5 font-mono text-xs text-muted">
          <a href={links.github} {...out} className="hover:text-accent">GitHub</a>
          <a href={links.linkedin} {...out} className="hover:text-accent">LinkedIn</a>
          <a href={links.play} {...out} className="hover:text-accent">Simulator</a>
        </p>
      </footer>
    </div>
  );
}
