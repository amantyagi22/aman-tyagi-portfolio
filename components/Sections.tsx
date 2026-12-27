import Link from "next/link";
import { ToolTicker } from "@/components/Chrome";
import { Cover } from "@/components/Cover";
import { Experience } from "@/components/Experience";
import { Icon } from "@/components/Icon";
import { IncidentRow } from "@/components/IncidentRow";
import { Mark } from "@/components/Mark";
import { Actions, Section } from "@/components/Page";
import { Scene } from "@/components/Scene";
import { LiveSystem, Race, YourIncident } from "@/components/System";
import { branchTitles, chapters, incidents, scaleFacts, treeNodes, yearsOfExperience } from "@/lib/data";
import { projects } from "@/lib/work";
import { getPost, posts } from "@/lib/writing";

/* Pen marks around a word. Stretched to the word, stroke kept even. */
function Pen({ d, className, children }: { d: string[]; className: string; children: React.ReactNode }) {
  return (
    <span className={`relative inline-block whitespace-nowrap ${className}`}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="ink-draw pointer-events-none absolute -inset-x-1.5 -inset-y-1 h-[calc(100%+0.5rem)] w-[calc(100%+0.75rem)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        {d.map((p) => (
          <path key={p} d={p} pathLength="1" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </span>
  );
}

export function Hero() {
  return (
    <section className="px-4 pb-10 md:px-6">
      <Scene className="h-52 rounded-[14px] md:h-[264px]" />
      <div className="md:px-1">
        <div className="relative flex items-start justify-between">
          <Mark className="-mt-12 ml-2 size-[108px] rounded-[26px] border-[3px] border-panel shadow-[var(--lift)]" />
          <div aria-hidden="true" className="absolute top-12 left-[8.25rem] flex items-end gap-1.5 text-[var(--note)] max-[359px]:hidden sm:top-3">
            <svg viewBox="0 0 66 36" className="ink-draw w-14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path pathLength="1" d="M64 31C44 34 34 24 40 14s16 1 6 9S16 26 4 9" />
              <path pathLength="1" d="M4 19 3 8l10 3" />
            </svg>
            <span className="-rotate-4 font-hand text-xl leading-none whitespace-nowrap">I keep the light on</span>
          </div>
          <span className="mt-4 flex items-center gap-1.5 rounded-[9px] px-2 py-1 text-xs shadow-[var(--lift)]">
            <span className="size-2 rounded-full bg-[#12b76a] ring-3 ring-[#12b76a]/25" />
            Open to offers
          </span>
        </div>

        <h1 className="mt-3 text-xl tracking-normal uppercase">Aman Tyagi</h1>
        <p className="text-sm text-mute">
          {chapters[0].role} at {chapters[0].company}, {yearsOfExperience()} years
        </p>

        <p className="mt-5 text-[1.125rem] leading-[1.9] tracking-[-0.01em] text-ink">
          I build{" "}
          <Pen className="mx-1 text-red" d={["M52 3C20 1 2 9 2 20s18 18 50 17 47-8 46-19S78 2 40 4"]}>
            AI agents
          </Pen>{" "}
          that show their sources,{" "}
          <Pen className="text-blue" d={["M5 35q12-5 24 0t24-1 24 0 18-1", "M20 39q22-4 56-1"]}>
            backends
          </Pen>{" "}
          that answer fast, and{" "}
          <span className="rounded-[4px_9px_5px_8px] bg-[#ffee32] box-decoration-clone px-1.5 py-0.5 text-[#0c0c0e]">systems</span>{" "}
          that stay up when the weather turns.
        </p>
        <p className="mt-3 leading-[1.95]">
          So far that means 600,000 users moved to a new chat provider with zero downtime, and a leaderboard taken from 4.5
          seconds to 50 milliseconds. I do it with <ToolTicker />
        </p>

        <div className="mt-4 mb-6 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-sm text-mute">Look inside</span>
          {projects.map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`} className="chip hover:text-ink">
              {p.title}
            </Link>
          ))}
        </div>
        <Actions />
      </div>
    </section>
  );
}

export function SelectedWork() {
  return (
    <Section id="work" title="Selected work" note="Two built at Delightree, one you can play" aside={`${projects.length} projects`}>
      <ul className="grid gap-3 sm:grid-cols-3">
        {projects.map((p) => (
          <li key={p.slug} className="card group relative flex flex-col p-1.5 transition-transform hover:-translate-y-0.5">
            <div className="overflow-hidden rounded-[10px]">
              <Cover slug={p.slug} className="transition-transform duration-300 group-hover:scale-[1.03]" />
            </div>
            <div className="flex flex-1 flex-col px-2 pt-3 pb-2">
              <h3 className="text-[0.9375rem]">{p.title}</h3>
              <p className="mt-1 text-[0.8125rem] leading-normal">{p.headline}</p>
              <ul className="mt-2.5 mb-4 flex flex-wrap gap-1">
                {p.stack.slice(0, 3).map((s) => (
                  <li key={s} className="rounded-md bg-soft px-1.5 py-0.5 text-xs">
                    {s}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex min-h-8 items-center justify-between">
                <Link href={`/work/${p.slug}`} aria-label={`${p.title}: case study`} className="flex items-center gap-1 text-[0.8125rem] font-medium text-ink after:absolute after:inset-0 after:rounded-[14px]">
                  Case study <Icon name="right" className="size-3.5" />
                </Link>
                {p.live ? (
                  <a href={p.live} target="_blank" rel="noopener" className="btn btn-solid relative z-10 min-h-8">
                    Play <Icon name="out" className="size-3.5" />
                  </a>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Live() {
  return (
    <Section id="live" title="Live system" aside="Breakable on purpose">
      <LiveSystem />
    </Section>
  );
}

const FACTS = [
  ...scaleFacts,
  { value: "90x", label: "faster leaderboard" },
  { value: "110+", label: "tests behind one AI agent" },
  { value: "5", label: "production integrations" },
  { value: "<50 min", label: "for the whole chat cutover" },
];

export function Fast() {
  const { latency } = incidents.find((i) => i.latency)!;
  return (
    <Section id="fast" title="Feel 4.5 seconds" note="How long Playo's leaderboard took to open, and how long it takes since I fixed it" aside="To scale, in real time">
      <Race beforeMs={latency!.beforeMs} afterMs={latency!.afterMs} />
      <div className="marquee -mx-4 mt-5 overflow-hidden md:-mx-7">
        <div className="flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
              {FACTS.map((f) => (
                <li key={f.value + f.label} className="mr-2 flex items-center gap-2 rounded-[10px] bg-soft px-3 py-2 text-[0.8125rem] whitespace-nowrap">
                  <b className="text-[0.9375rem] font-semibold text-ink">{f.value}</b>
                  {f.label}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function Career() {
  return (
    <Section id="experience" title="Experience" note="Pick a commit to open it" aside="2022 to now">
      <Experience />
    </Section>
  );
}

export function Incidents() {
  return (
    <Section id="incidents" title="The hard ones" note="What was at stake, what I did, what I learned" aside="Open one">
      <ol className="card overflow-hidden">
        {incidents.map((inc, i) => {
          const post = posts.find((p) => p.incident === inc.id);
          return (
            <IncidentRow key={inc.id} number={i + 1} incident={inc}>
              {post && getPost(post.slug) ? (
                <Link href={`/writing/${post.slug}`} className="link inline-block">
                  Read the full story
                </Link>
              ) : null}
            </IncidentRow>
          );
        })}
        <YourIncident number={incidents.length + 1} />
      </ol>
    </Section>
  );
}

export function Stack() {
  return (
    <Section id="stack">
      <p className="pt-3 pb-12 text-center font-hand text-[1.75rem] leading-tight text-ink">
        &ldquo;The rollback path is the feature.&rdquo;
      </p>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="flex items-center gap-2 text-[1.0625rem]">
          <span aria-hidden="true" className="size-[7px] rounded-[2px] bg-mute/60" />
          Tools
        </h2>
        <span className="text-xs text-mute">All used on the job</span>
      </div>
      <dl>
        {branchTitles.map(([branch, title]) => {
          const nodes = treeNodes.filter((n) => n.branch === branch);
          return (
            <div key={branch} className="grid gap-2 border-t border-line py-3.5 first:border-t-0 sm:grid-cols-[8.5rem_1fr]">
              <dt className="pt-0.5 text-sm">
                {title} <span className="text-xs text-mute">{nodes.length}</span>
              </dt>
              <dd className="flex flex-wrap gap-1.5">
                {nodes.map((n) => (
                  <span key={n.id} className="chip">
                    <Icon name={n.id} className="size-3.5 opacity-75" />
                    {n.label}
                  </span>
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
    </Section>
  );
}
