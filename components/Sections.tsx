import Link from "next/link";
import { Diagram } from "@/components/Diagram";
import { IncidentRow } from "@/components/IncidentRow";
import { NameField } from "@/components/NameField";
import { wrap } from "@/components/Page";
import { Controls, Machine, Race, RealWork, StatusLine, YourIncident } from "@/components/System";
import {
  branchTitles,
  chapters,
  incidents,
  prologue,
  scaleFacts,
  treeNodes,
  yearsOfExperience,
} from "@/lib/data";
import { projects } from "@/lib/work";
import { posts } from "@/lib/writing";

/* Every home heading: one line, stretching from condensed to wide */
function Heading({ children }: { children: string }) {
  return (
    <h2 className="display stretch text-[min(7.4vw,8.5rem)] whitespace-nowrap">{children}</h2>
  );
}

/* The first screen is the system: the name is made of its traffic, and the
   controls under it can take it down. */
export function Hero() {
  return (
    <section className="flex min-h-[calc(100svh-3.5rem)] flex-col">
      <NameField lines={["Aman", "Tyagi"]} />
      <div className={`${wrap} grid gap-x-8 gap-y-6 border-t-2 border-ink py-5 md:grid-cols-12 md:py-7`}>
        <div className="md:col-span-5">
          <p className="tight max-w-[26ch] text-[clamp(1.75rem,2.5vw,2.5rem)]">
            I build AI and backend systems that stay up when things go wrong.
          </p>
          <p className="mt-3">
            {chapters[0].role} at {chapters[0].company}, {yearsOfExperience()} years, India.
            Open to offers.{" "}
            <Link href="/#work" className="link font-semibold whitespace-nowrap">
              See the work
            </Link>
          </p>
        </div>
        <div className="flex flex-col justify-between gap-4 md:col-span-7">
          <StatusLine live />
          <Controls />
        </div>
      </div>
    </section>
  );
}

export function Hood() {
  return (
    <section id="break" className="overflow-x-clip border-t-2 border-ink">
      <div className={`${wrap} py-14 md:py-24`}>
        <Heading>Built for bad days.</Heading>
        <div className="mt-10 mb-10 grid gap-6 md:mt-14 md:mb-16 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <StatusLine />
          </div>
          <div className="md:col-span-7">
            <Controls poison />
          </div>
        </div>
        <Machine />
        <RealWork />
      </div>
    </section>
  );
}

const PANELS = ["on-ink", "on-white", "on-ink"];

/* The case studies as full-width sheets that slide over each other, each
   showing its real architecture. */
export function SelectedWork() {
  return (
    <section id="work" aria-label="Selected work">
      {projects.map((p, i) => (
        <article
          key={p.slug}
          className={`${PANELS[i % PANELS.length]} top-14 md:[@media(min-height:760px)]:sticky`}
        >
          <div className={`${wrap} flex flex-col gap-8 py-12 md:min-h-[calc(100svh-3.5rem)] md:justify-between md:py-10`}>
            <div>
              <p className="font-semibold">
                {p.title}. {p.context}.
              </p>
              <h2 className="display mt-3 text-[clamp(2rem,4.6vw,5.25rem)] text-balance">{p.headline}</h2>
            </div>
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="text-lg leading-relaxed text-pretty lg:text-xl">{p.summary}</p>
                <Link href={`/work/${p.slug}`} className="btn btn-solid mt-6">
                  Read the case study
                </Link>
              </div>
              <div className="max-md:hidden md:col-span-8">
                <Diagram spec={p.diagram} bare />
              </div>
            </div>
            <ul className="grid gap-5 border-t-2 border-current pt-5 sm:grid-cols-3">
              {p.proof.map((f) => (
                <li key={f.label} className="flex items-baseline gap-3">
                  <span className="display text-4xl whitespace-nowrap lg:text-5xl">{f.value}</span>
                  <span className="leading-snug">{f.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </section>
  );
}

const leaderboard = incidents.find((i) => i.latency)?.latency;

export function Fast() {
  if (!leaderboard) return null;
  return (
    <section id="fast" className={`${wrap} py-20 md:py-32`}>
      <Heading>Feel 4.5 seconds.</Heading>
      <p className="tight mt-8 mb-10 max-w-[38ch] text-balance text-[clamp(1.5rem,2.4vw,2.25rem)] md:mb-14">
        That is how long Playo&apos;s leaderboard took to open. I got it to 50
        milliseconds. Both bars are to scale and run in real time.
      </p>
      <Race beforeMs={leaderboard.beforeMs} afterMs={leaderboard.afterMs} />
      <ul className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 md:mt-28 md:grid-cols-4" aria-label="In numbers">
        {scaleFacts.map((f) => (
          <li key={f.label}>
            <p className="display text-[clamp(2.25rem,5vw,5.5rem)]">{f.value}</p>
            <p className="mt-2 text-lg">{f.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="on-white py-16 md:py-24">
      <div className={wrap}>
        <Heading>What changed.</Heading>
        <ol className="mt-10 md:mt-16">
          {chapters.map((c) => (
            <li key={c.company} className="grid gap-6 border-t-2 border-ink py-8 md:grid-cols-12 md:gap-8 md:py-10">
              <div className="md:col-span-5">
                <h3 className="tight text-[clamp(2.5rem,5vw,5rem)]">{c.company}</h3>
                <p className="mt-2 text-lg">{c.role}</p>
                <p className="tabular-nums">{c.dates.replace(/\d{2}\./g, "")}</p>
              </div>
              <ul className="space-y-4 md:col-span-7">
                {c.items.map((w) => (
                  <li key={w.title} className="grid gap-x-8 sm:grid-cols-2">
                    <span className="leading-snug sm:order-2 sm:pt-0.5">
                      {w.href ? (
                        <Link href={w.href} className="link">
                          {w.title}
                        </Link>
                      ) : (
                        w.title
                      )}
                    </span>
                    <span className="text-lg leading-snug font-semibold max-sm:-order-1">
                      {w.impact.charAt(0).toUpperCase() + w.impact.slice(1)}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="border-t-2 border-ink pt-6 text-lg">{prologue}</p>
      </div>
    </section>
  );
}

/* An outage the visitor causes is filed at the end of the list. */
export function Incidents() {
  return (
    <section id="incidents" className="py-20 md:py-32">
      <div className={wrap}>
        <Heading>The hard ones.</Heading>
      </div>
      <ol className="mt-10 md:mt-16">
        {incidents.map((inc, i) => {
          const post = posts.find((p) => p.incident === inc.id);
          return (
            <IncidentRow key={inc.id} number={i + 1} incident={inc}>
              {post ? (
                <Link href={`/writing/${post.slug}`} className="link inline-block">
                  {post.draft ? "Full write-up (draft)" : "Full write-up"}
                </Link>
              ) : null}
            </IncidentRow>
          );
        })}
        <YourIncident number={incidents.length + 1} />
      </ol>
    </section>
  );
}

export function Stack() {
  return (
    <section id="stack" className="on-ink py-16 md:py-24">
      <div className={wrap}>
        <Heading>What I build with.</Heading>
        <dl className="mt-10 md:mt-16">
          {branchTitles.map(([branch, title]) => (
            <div key={branch} className="grid gap-2 border-t-2 border-current py-6 md:grid-cols-12 md:gap-8">
              <dt className="text-lg md:col-span-3 md:pt-2">{title}</dt>
              <dd className="tight text-[clamp(1.625rem,3.4vw,3.25rem)] md:col-span-9">
                {treeNodes
                  .filter((n) => n.branch === branch)
                  .map((n) => n.label)
                  .join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
