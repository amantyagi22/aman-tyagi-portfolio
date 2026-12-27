import Image from "next/image";
import { Cape } from "@/components/Cape";
import { Glyph } from "@/components/Glyph";
import { Race, Relief, Signal, Transfer, Worlds } from "@/components/Records";
import { Sky } from "@/components/Sky";
import { issues, links, powers, years } from "@/lib/data";
import { jsonLd, personJsonLd } from "@/lib/seo";

const NAV = [
  ["Records", "#stories"],
  ["Service", "#issues"],
  ["Tools", "#powers"],
];

const PROOF = [
  ["600,000+", "people moved between chat systems, with zero downtime"],
  ["90x", "faster leaderboard: 4.5 seconds down to 50 milliseconds"],
  ["110+", "tests on an AI agent I took from my own idea to beta"],
];

const out = { target: "_blank", rel: "noopener" };
const H2 = "metal text-[clamp(1.6rem,6.4vw,2.75rem)]";

function Record({
  id,
  n,
  title,
  open,
  children,
  how,
  note,
}: {
  id: string;
  n: number;
  title: string;
  open: string;
  children: React.ReactNode;
  how: string[];
  note: string;
}) {
  return (
    <article id={id} className="plate rise p-4 sm:p-8">
      <p className="eyebrow">Record 0{n}</p>
      <h2 className={`${H2} mt-2`}>{title}</h2>
      <p className="mt-4 mb-6 max-w-[36em] text-lg text-pretty">{open}</p>
      {children}
      <ol className="mt-8 grid gap-x-6 sm:grid-cols-3">
        {how.map((h, i) => (
          <li key={h} className="border-t border-steel/25 py-4 text-[0.9375rem] text-steel">
            <span className="mb-1 block font-display text-xs text-sun">0{i + 1}</span>
            {h}
          </li>
        ))}
      </ol>
      <p className="border-t border-steel/25 pt-4 text-sm text-steel">{note}</p>
    </article>
  );
}

export default function Home() {
  return (
    <div id="top" className="relative isolate">
      <a href="#stories" className="btn sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">Skip to the records</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd) }} />
      <div aria-hidden="true" className="intro">
        <Glyph />
      </div>
      <Sky />
      <Cape />
      <div className="mx-auto max-w-[748px] px-3 md:px-0">
        <header className="flex min-h-svh flex-col justify-center py-10">
          <p className="eyebrow !text-frost [text-shadow:0_1px_8px_#000]">AI and backend engineer</p>
          <h1 className="metal mt-2 text-[min(9.6vw,4.5rem)] whitespace-nowrap">Aman Tyagi</h1>
          <div className="screen relative mt-6">
            <noscript>
              <Image src="/aman.webp" alt="" fill unoptimized className="object-contain p-2" />
            </noscript>
            <Relief />
          </div>
          <div className="plate mt-3 p-4 sm:p-6">
            <p className="text-xl text-balance sm:text-2xl">I build the systems everything else leans on. They hold.</p>
            <p className="mt-2 text-steel">Senior Software Engineer at Delightree. {years()} years. India. Open to offers.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={`mailto:${links.email}`} className="btn btn-cape">Email me</a>
              <a href="#stories" className="btn">Take off</a>
            </div>
          </div>
        </header>

        <nav aria-label="Main" className="plate sticky top-0 z-30 flex items-stretch justify-between !bg-ink/95">
          <a href="#top" className="flex items-center gap-2 px-3 font-display text-sm tracking-[0.12em] uppercase max-sm:px-2">
            <Glyph className="size-7" />
            <span className="max-sm:sr-only">Aman Tyagi</span>
          </a>
          <div className="flex text-[0.8125rem] tracking-[0.14em] uppercase max-sm:flex-1 max-sm:justify-end max-sm:text-xs max-sm:tracking-[0.06em]">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="flex min-h-11 items-center px-3 text-steel hover:text-frost max-sm:px-1.5">{label}</a>
            ))}
            <a href={`mailto:${links.email}`} className="flex min-h-11 items-center bg-cape px-4 hover:bg-[#d5363b] max-sm:px-3">Email</a>
          </div>
        </nav>

        <main className="grid gap-24 pt-24">
          <dl className="plate rise grid sm:grid-cols-3">
            {PROOF.map(([big, small]) => (
              <div key={big} className="border-steel/25 p-5 max-sm:border-b max-sm:last:border-0 sm:border-r sm:last:border-0">
                <dt className="metal font-display text-3xl">{big}</dt>
                <dd className="mt-2 text-[0.9375rem] text-steel">{small}</dd>
              </div>
            ))}
          </dl>

          <div id="stories" className="grid gap-24">
            <Record
              id="sense"
              n={1}
              title="The signal"
              open="Some new stores are going to open late, and nobody knows it yet. At Delightree I built an AI agent that hears it first."
              how={[
                "It wakes up every night and scores every opening. Nobody has to remember to run it.",
                "The score is plain, tested maths. AI only ranks what's in the way and drafts the message.",
                "It started as my own experiment. Now it's in beta, with 110+ tests.",
              ]}
              note="Python, EventBridge, Lambda, SQS, Bedrock. The stores here are made up and the client work is under NDA."
            >
              <Signal />
            </Record>

            <Record
              id="worlds"
              n={2}
              title="Four worlds"
              open="Many companies, one assistant. Each gets answers from its own documents, and nothing ever crosses into another world. I built this one at Delightree too."
              how={[
                "Two separate checks guard every world, so one bug can't open a door.",
                "Every answer names its source. If it isn't sure, it says so.",
                "Every answer is recorded step by step, so a bad one can be replayed.",
              ]}
              note="Python, Weaviate, Bedrock, Langfuse. These four companies are made up."
            >
              <Worlds />
            </Record>

            <Record
              id="train"
              n={3}
              title="Mid-flight"
              open="Playo had to move 600,000+ people from one chat system to another while they were still chatting. Nobody could be asked to land first."
              how={[
                "First, send every new message to both systems, so none can fall between them.",
                "Then carry the history over in batches and check each one against the original.",
                "Move people in small groups, with a way back at every step. All done in under 50 minutes.",
              ]}
              note="CometChat to SendBird. Zero downtime, 100% of the data intact."
            >
              <Transfer />
            </Record>

            <Record
              id="chase"
              n={4}
              title="Faster than a blink"
              open="Playo's leaderboard took 4.5 seconds to open. Now it takes 50 milliseconds. Watch both, in real time."
              how={[
                "The database was the obvious suspect. I measured first, and it was innocent.",
                "The ranks were being worked out again on every single visit.",
                "So I work them out once, when a score changes, and keep them ready.",
              ]}
              note="Node.js, Redis, MongoDB. 90 times faster."
            >
              <Race />
            </Record>

            <article id="training" className="plate rise border-l-4 !border-l-cape p-4 sm:p-8">
              <p className="eyebrow">Your turn</p>
              <h2 className={`${H2} mt-2`}>The simulator</h2>
              <p className="mt-4 mb-6 max-w-[34em] text-lg">
                Something is broken in production and you have to find out what. My AI Debugging Simulator scores how you
                look, not just what you answer, then an AI coach tells you what you missed.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href={links.play} {...out} className="btn btn-cape">Play it</a>
                <a href={links.code} {...out} className="btn">See the code</a>
              </div>
            </article>
          </div>

          <section id="issues" className="plate rise p-4 sm:p-8">
            <p className="eyebrow">Where I have served</p>
            <h2 className={`${H2} mt-2`}>Service record</h2>
            {issues.map((job) => (
              <article key={job.company} className="mt-8 border-t border-steel/25 pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-xl">{job.company}</h3>
                  <p className="text-sm tracking-[0.1em] text-sun uppercase">{job.dates}</p>
                </div>
                <p className="text-steel">{job.role}</p>
                <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[13rem_1fr]">
                  {job.feats.map((f) => (
                    <div key={f.what} className="contents">
                      <dt>{f.what}</dt>
                      <dd className="text-steel max-sm:-mt-3 max-sm:mb-1">{f.result}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </section>

          <section id="powers" className="plate rise p-4 sm:p-8">
            <p className="eyebrow">What I build with</p>
            <h2 className={`${H2} mt-2`}>Tools</h2>
            <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-[13rem_1fr]">
              {powers.map((p) => (
                <div key={p.group} className="contents">
                  <dt className="text-sm tracking-[0.14em] text-sun uppercase sm:pt-1.5">{p.group}</dt>
                  <dd className="flex flex-wrap gap-2 max-sm:-mt-2">
                    {p.names.map((name) => (
                      <span key={name} className="border border-steel/30 px-2.5 py-1 text-[0.9375rem]">{name}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="origin" className="plate rise p-4 sm:p-8">
            <p className="eyebrow">Before all this</p>
            <h2 className={`${H2} mt-2`}>Origin</h2>
            <ol className="mt-6 grid gap-x-6 sm:grid-cols-3">
              {[
                ["2019 to 2023", "A computer science degree at Dr. A.P.J. Abdul Kalam Technical University. GPA 8.23."],
                ["2022", "Still a student, and already the founding engineer at Duckcart."],
                ["2022 to 2023", "A DevOps internship at Recruit CRM."],
              ].map(([when, what]) => (
                <li key={when} className="border-t border-steel/25 py-4 text-steel">
                  <span className="mb-1 block font-display text-sm text-frost">{when}</span>
                  {what}
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer id="contact" className="flex min-h-svh flex-col items-center justify-center py-24 text-center">
          <p className="eyebrow !text-frost">You made it to orbit</p>
          <h2 className="metal mt-3 text-[min(8.4vw,3.6rem)]">The sun is up. Let&apos;s build.</h2>
          <div className="plate rise mt-12 w-full max-w-[34rem] p-5 sm:p-8">
            <p className="mb-5 text-steel">I&apos;m looking for SDE 2, AI and backend roles, remote or in India.</p>
            <a href={`mailto:${links.email}`} className="btn btn-cape w-full normal-case tracking-[0.04em] sm:text-base">{links.email}</a>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <a href={links.linkedin} {...out} className="btn">LinkedIn</a>
              <a href={links.github} {...out} className="btn">GitHub</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
