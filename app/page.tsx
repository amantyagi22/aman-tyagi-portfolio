import Image from "next/image";
import { Cover, Mark } from "@/components/Cover";
import { Icon, type IconKey } from "@/components/Icon";
import { Clock, Speak, Taglines, ThemeButton, Visitor } from "@/components/Live";
import { Wordmark } from "@/components/Wordmark";
import { figures, jobs, links, numbers, skills, work, years } from "@/lib/data";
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

/* The foot of the sheet: who made it, from what, and when */
const BUILD = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local";
const BUILT = new Date().toISOString().slice(0, 10);

function Spec({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-bg p-4 ${className}`}>
      <dt className="text-[10px] tracking-widest text-faint uppercase">{label}</dt>
      <dd className="mt-1.5 space-y-1">{children}</dd>
    </div>
  );
}

const TAGLINES = ["AI agents and the backends under them.", "I make slow things fast.", "4.5 seconds, now 50 milliseconds.", "600,000 users moved. Nobody noticed.", "Proof of concept to production."];

/* The career as a ruler: every job a hatched length, drawn to scale in months */
const month = (ym: string) => (ym ? Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5)) - 1 : new Date().getFullYear() * 12 + new Date().getMonth());
const START = Math.min(...jobs.map((j) => month(j.from)));
const SPAN = month("") + 1 - START;
const along = (m: number) => `${(((m - START) / SPAN) * 100).toFixed(2)}%`;
const YEARS = Array.from({ length: 12 }, (_, i) => Math.ceil(START / 12) + i).filter((y) => y * 12 < START + SPAN);

function Ruler() {
  return (
    <div aria-hidden="true" className="rule px-4 pt-4 pb-3">
      <div className="relative h-16 font-mono text-[10px] text-faint">
        {jobs.map((j, i) => (
          <div key={j.company} className="absolute top-0 h-9" style={{ left: along(month(j.from)), right: `calc(100% - ${along(j.to ? Math.min(month(j.to) + 1, month(jobs[i - 1].from)) : month("") + 1)})` }}>
            <p className={`truncate pb-1 ${i === 0 ? "font-medium text-accent" : "text-muted"}`}>{j.company}</p>
            <div className={`h-4 border ${i === 0 ? "border-accent" : "border-faint"} ruler-fill`} />
          </div>
        ))}
        <div className="absolute inset-x-0 top-11 border-t border-faint" />
        {YEARS.map((y) => (
          <p key={y} className="absolute top-11 -translate-x-1/2 border-l border-faint pt-2 pl-1.5 leading-none" style={{ left: along(y * 12) }}>{y}</p>
        ))}
        <p className="absolute top-11 right-0 border-r border-accent pt-2 pr-1.5 leading-none text-accent">now</p>
      </div>
    </div>
  );
}

const REACH = [
  { label: "X", icon: "x", href: links.x },
  { label: "GitHub", icon: "github", href: links.github },
  { label: "LinkedIn", icon: "linkedin", href: links.linkedin },
  { label: "Email", icon: "mail", href: `mailto:${links.email}` },
] as const;

export default function Home() {
  return (
    <>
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
        <section className="rule relative [overflow-y:clip]">
          <div aria-hidden="true" className="rule absolute inset-x-0 bottom-40 max-sm:hidden" />
          <Cover />
          <Note side="right" className="top-[45%]">follows your cursor,<br />press for a click</Note>
          <div className="pointer-events-none relative flex items-end">
            <div className="relative flex-none sm:-mt-19">
              <span className="block size-28 overflow-hidden rounded-full border border-fg/70 bg-bg sm:size-40">
                <Image src="/aman-line.webp" alt="Line drawing of Aman Tyagi wearing headphones" width={480} height={480} unoptimized priority className="size-full mix-blend-multiply dark:mix-blend-screen dark:invert" />
              </span>
              <p aria-hidden="true" className="absolute inset-y-0 right-full mr-4 flex w-4 items-center justify-center border-y border-faint font-mono text-[10px] text-faint max-xl:hidden">
                <span className="absolute inset-y-0 left-1/2 w-px bg-faint" />
                <span className="relative -rotate-90 bg-bg px-1">Ø160</span>
              </p>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="flex items-center gap-2 border-t border-line px-4 py-1 text-[1.75rem] leading-tight font-semibold tracking-tight whitespace-nowrap max-[360px]:text-2xl sm:text-3xl">
                Aman Tyagi
                <span role="img" aria-label="Verified" className="flex-none text-[#1d8cf0]">
                  <Icon name="verified" className="size-5" />
                </span>
                <Speak text="Aman Tyagi" />
              </h1>
              <p className="min-h-[58px] border-t border-line px-4 py-2 font-mono text-[13px] text-muted sm:min-h-0">
                <Taglines lines={TAGLINES} />
              </p>
            </div>
          </div>
        </section>
        <Hatch />

        <section className="rule relative">
          <ul className="relative grid gap-x-8 gap-y-2.5 p-4 font-mono text-[13px] sm:grid-cols-2 sm:before:absolute sm:before:inset-y-0 sm:before:left-1/2 sm:before:border-l sm:before:border-dashed sm:before:border-line">
            <Fact icon="code">Senior Software Engineer <span className="font-medium text-accent">@Delightree</span></Fact>
            <Fact icon="clock"><Clock /></Fact>
            <Fact icon="pin">Bangalore, India</Fact>
            <Fact icon="briefcase">
              <span className="mr-2 inline-block size-1.5 rounded-full bg-[#2fa36b] align-middle" />
              Open to SDE 2, AI and backend roles
            </Fact>
            <Fact icon="mail"><a href={`mailto:${links.email}`} className="link break-all">{links.email}</a></Fact>
            <Fact icon="eye">Visitor no. <span className="font-medium text-accent"><Visitor /></span></Fact>
          </ul>
        </section>
        <section className="rule relative flex gap-2 p-4">
          <Note side="left" className="top-2">say hello</Note>
          {REACH.map((r) => (
            <a key={r.label} href={r.href} aria-label={r.label} className="box size-10 hover:border-accent hover:text-accent" {...(r.icon === "mail" ? {} : out)}>
              <Icon name={r.icon} className="size-5" />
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
          <Ruler />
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
          <p className="text-center font-mono text-xs tracking-widest text-faint uppercase">Drawn to scale</p>
          {figures.map((f, i) => (
            <figure key={f.name} className="mt-5">
              <figcaption className="flex items-baseline justify-between gap-3">
                <span><span className="mr-2 font-mono text-xs text-faint">Fig. {i + 1}</span>{f.name}</span>
                <span className="font-mono text-[13px] font-medium text-accent">{f.gain}</span>
              </figcaption>
              <div className="mt-2 grid grid-cols-[3.5rem_1fr] items-center gap-x-3 gap-y-1.5 font-mono text-xs text-muted">
                <span>before</span>
                <span className="flex items-center gap-2">
                  <span className="ruler-fill h-3.5 flex-1 border border-faint" />
                  <span className="w-20">{f.was}</span>
                </span>
                <span className="text-accent">after</span>
                <span className="flex items-center gap-2">
                  <span className="flex flex-1"><span className="h-3.5 min-w-[3px] bg-accent" style={{ width: `${(f.after / f.before) * 100}%` }} /></span>
                  <span className="w-20 text-fg">{f.now}</span>
                </span>
              </div>
            </figure>
          ))}
          <dl className="mt-6 space-y-2 border-t border-dashed border-line pt-4">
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

      <footer id="contact">
        <div className="rule px-4 py-8 text-center">
          <p className="text-xl font-semibold tracking-tight">Have a role or a hard backend problem?</p>
          <a href={`mailto:${links.email}`} className="link mt-2 inline-block font-mono text-sm">{links.email}</a>
        </div>
        <Hatch />
        <p className="rule flex flex-wrap gap-x-4 px-4 py-2.5 text-sm">
          <span className="font-medium">amantyagi.me</span>
          <span className="text-muted">A portfolio, drawn up like a spec sheet.</span>
        </p>
        <dl className="rule grid grid-cols-2 gap-px bg-line pt-px font-mono text-[13px] sm:grid-cols-4">
          <Spec label="Crafted by"><a href={links.github} {...out} className="link">@amantyagi22</a></Spec>
          <Spec label="Build">{BUILD}</Spec>
          <Spec label="Build date">{BUILT}</Spec>
          <Spec label="Typeface">Geist</Spec>
          <Spec label="Visitor no." className="col-span-2">
            <p className="text-2xl leading-tight font-medium text-accent"><Visitor /></p>
            <p className="text-muted">Visits so far, yours included.</p>
          </Spec>
          <Spec label="Local time"><Clock /></Spec>
          <Spec label="For agents">
            <p><a href="/llms.txt" className="link">llms.txt</a></p>
            <p><a href="/sitemap.xml" className="link">sitemap.xml</a></p>
          </Spec>
          <Spec label="Status" className="col-span-2">
            <p>
              <span className="mr-2 inline-block size-1.5 rounded-full bg-[#2fa36b] align-middle" />
              Open to SDE 2, AI and backend roles
            </p>
            <p className="text-muted">Bangalore, India. Remote is fine.</p>
          </Spec>
          <Spec label="Social">
            <p><a href={links.x} {...out} className="link">X</a></p>
            <p><a href={links.github} {...out} className="link">GitHub</a></p>
            <p><a href={links.linkedin} {...out} className="link">LinkedIn</a></p>
            <p><a href={links.play} {...out} className="link">Simulator</a></p>
          </Spec>
          <Spec label="Approved by">
            <p aria-hidden="true" className="-rotate-3 border-b border-line pt-3 pb-1 font-hand text-3xl leading-none text-accent">Aman T.</p>
            <p className="font-sans text-sm font-medium tracking-wide uppercase">Aman Tyagi</p>
          </Spec>
        </dl>
      </footer>
    </div>
    <Wordmark />
    </>
  );
}
