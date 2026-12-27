import { City } from "@/components/City";
import { Companion } from "@/components/Companion";
import { Powers } from "@/components/Powers";
import { Chase, Sense, Train, Worlds } from "@/components/Stories";
import { Unmask } from "@/components/Unmask";
import { issues, links, years, type Issue } from "@/lib/data";
import { jsonLd, personJsonLd } from "@/lib/seo";

/* What Weft says next to each part, on screens with room for him */
const LINES = {
  stories: "Mind the towers.",
  sense: "Something just tugged.",
  worlds: "No doors between them.",
  train: "Nobody gets dropped.",
  chase: "Blink and you'll miss me.",
  training: "Your turn.",
  issues: "Collect them all.",
  powers: "Go on, pull one.",
  origin: "Everyone starts small.",
  contact: "This is my stop.",
};

const NAV = [
  ["Stories", "#stories"],
  ["Jobs", "#issues"],
  ["Tools", "#powers"],
];

const out = { target: "_blank", rel: "noopener" };

function Burst({ children, className = "", fill = "#ffcb29" }: { children: React.ReactNode; className?: string; fill?: string }) {
  const pts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 39 : 49 - ((i * 7) % 5);
    return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <div className={`grid place-items-center text-center ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full overflow-visible">
        <polygon points={pts} fill="#0b0910" transform="translate(2 2.5)" />
        <polygon points={pts} fill={fill} stroke="#0b0910" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      {children}
    </div>
  );
}

function Cover() {
  return (
    <header className="relative flex min-h-svh flex-col px-3 pt-[4.5svh] pb-6 sm:px-0">
      {/* the thread comes down between the two words */}
      <h1 aria-label="Aman Tyagi" className="pow grid grid-cols-2 gap-[5%] text-[min(13.2vw,6.1rem)] leading-none uppercase">
        <span aria-hidden="true" className="text-right">Aman</span>
        <span aria-hidden="true">Tyagi</span>
      </h1>
      <div className="relative flex-1">
        <Burst className="absolute top-[24%] left-0 isolate h-40 w-48 -rotate-6 max-sm:top-[4%] max-sm:h-24 max-sm:w-28">
          <p className="w-36 text-[1.0625rem] leading-tight max-sm:w-20 max-sm:text-xs">600,000 people moved. Nobody dropped.</p>
        </Burst>
        <Burst fill="#7fdcfb" className="absolute top-[42%] right-0 isolate h-36 w-44 rotate-6 max-sm:top-[62%] max-sm:h-24 max-sm:w-28">
          <p className="w-28 leading-tight max-sm:w-16 max-sm:text-xs">
            <span className="block font-display text-4xl font-normal max-sm:text-2xl">90x</span> faster than before
          </p>
        </Burst>
      </div>
      <div className="sheet mt-[52svh] flex items-start gap-4 p-3 sm:gap-5 sm:p-4">
        <Unmask />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[clamp(1.1rem,4.4vw,1.75rem)] leading-tight font-normal">
            AI and backend engineer. I build things that hold.
          </p>
          <p className="mt-2 leading-snug max-sm:text-[0.9375rem]">
            Senior Software Engineer at Delightree. {years()} years, India. Open to offers.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a href={`mailto:${links.email}`} className="btn btn-violet">Email me</a>
            <a href="#stories" className="btn">Jump</a>
          </div>
        </div>
      </div>
    </header>
  );
}

function Nav() {
  return (
    <nav aria-label="Main" className="sticky top-0 z-30 flex items-stretch justify-between border-3 border-ink bg-yellow">
      <a href="#top" className="flex items-center px-3 font-display text-lg font-normal hover:underline max-sm:hidden">Aman Tyagi</a>
      <div className="flex max-sm:flex-1">
        {NAV.map(([label, href]) => (
          <a key={href} href={href} className="flex min-h-11 items-center px-3 hover:bg-white max-sm:flex-1 max-sm:justify-center max-sm:px-1">{label}</a>
        ))}
        <a href={`mailto:${links.email}`} className="flex min-h-11 items-center bg-violet px-4 text-white hover:bg-ink">Email me</a>
      </div>
    </nav>
  );
}

function Story({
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
    <article id={id} className="sheet p-4 sm:p-7">
      <p className="caption -mt-8 -ml-6 -rotate-2 sm:-mt-11 sm:-ml-10">Story {n}</p>
      <h2 className="mt-4 text-[clamp(2.1rem,9vw,4rem)] uppercase">{title}</h2>
      <p className="mt-3 mb-5 max-w-[34em] text-[1.1875rem] leading-snug text-pretty">{open}</p>
      {children}
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {how.map((h, i) => (
          <li key={h} className={`border-3 border-ink p-3 leading-snug ${["bg-white", "bg-cyan", "bg-yellow"][i]}`}>{h}</li>
        ))}
      </ul>
      <p className="mt-4 text-[0.9375rem]">{note}</p>
    </article>
  );
}

/* a cover for each job, drawn from shapes */
function IssueArt({ no }: { no: number }) {
  const ray = (n: number, fill: string) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const b = a + Math.PI / n;
      return <path key={i} d={`M100 150L${100 + Math.cos(a) * 260} ${150 + Math.sin(a) * 260}L${100 + Math.cos(b) * 260} ${150 + Math.sin(b) * 260}Z`} fill={fill} />;
    });
  if (no === 3)
    return (
      <>
        <rect width="200" height="230" fill="#2347d8" />
        <circle cx="146" cy="56" r="34" fill="#ffcb29" stroke="#0b0910" strokeWidth="4" />
        {[[-6, 120, 46], [36, 86, 40], [72, 134, 44], [112, 102, 38], [146, 142, 60]].map(([x, y, w], i) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height="150" fill={["#5b2bd6", "#0b0910", "#e0207a", "#6b35c9", "#5b2bd6"][i]} stroke="#0b0910" strokeWidth="4" />
            {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x + 9 + (k % 2) * 17} y={y + 12 + Math.floor(k / 2) * 20} width="9" height="11" fill="#ffcb29" />)}
          </g>
        ))}
        <path d="M0 24Q60 70 56 84M56 84Q100 84 128 100M128 100Q170 84 200 20M56 84Q80 150 92 132M128 100Q110 140 92 132M0 90Q30 70 56 84M200 96Q160 92 128 100" fill="none" stroke="#fff" strokeWidth="3" />
      </>
    );
  if (no === 2)
    return (
      <>
        <rect width="200" height="230" fill="#ffcb29" />
        {ray(12, "#ff8a1f")}
        <path d="M-10 190 118 96M-10 214 128 118M10 232 136 138" stroke="#0b0910" strokeWidth="5" />
        <circle cx="138" cy="92" r="46" fill="#fff" stroke="#0b0910" strokeWidth="5" />
        <path d="M112 54Q138 92 112 130M164 54Q138 92 164 130" fill="none" stroke="#5b2bd6" strokeWidth="5" strokeDasharray="9 6" />
      </>
    );
  return (
    <>
      <rect width="200" height="230" fill="#0b7a53" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={`translate(${[20, 104, 58, 128, 8, 86, 40, 118, 70][i]} ${[14, 24, 62, 88, 104, 128, 160, 164, 196][i]}) rotate(${[-14, 9, 5, 18, -6, -12, 10, -8, 4][i]})`}>
          <rect width="52" height="64" fill="#fff" stroke="#0b0910" strokeWidth="4" />
          <path d="M10 16h32M10 27h32M10 38h20" stroke="#0b0910" strokeWidth="4" />
        </g>
      ))}
      <path d="M100 -4V96" stroke="#fff" strokeWidth="4" />
      <circle cx="100" cy="120" r="26" fill="#5b2bd6" stroke="#0b0910" strokeWidth="5" />
      <path d="M100 98v44M78 120h44M85 105l30 30M115 105l-30 30" stroke="#0b0910" strokeWidth="2.5" />
    </>
  );
}

function IssueCard({ issue }: { issue: Issue }) {
  return (
    <article className="grid gap-5 border-t-3 border-ink py-7 sm:grid-cols-[200px_1fr]">
      <div aria-hidden="true" className={`self-start border-3 border-ink bg-white shadow-[6px_6px_0_#0b0910] max-sm:w-52 ${issue.no % 2 ? "-rotate-2" : "rotate-2"}`}>
        <p className="flex items-baseline justify-between border-b-3 border-ink bg-violet px-2 text-white">
          <span className="font-display text-[1.35rem] leading-snug font-normal">{issue.company}</span>
          <span className="text-sm">No. {issue.no}</span>
        </p>
        <svg viewBox="0 0 200 230" className="block w-full"><IssueArt no={issue.no} /></svg>
        <p className="border-t-3 border-ink bg-yellow px-2 py-1 text-[0.9375rem] leading-tight">{issue.line}</p>
      </div>
      <div>
        <h3 className="text-3xl">{issue.company}</h3>
        <p className="mt-1">{issue.role}, {issue.dates}</p>
        <ul className="mt-4 space-y-3">
          {issue.feats.map((f) => (
            <li key={f.what} className="border-l-6 border-violet pl-3 leading-snug">
              <span className="block text-violet">{f.what}</span>
              {f.result}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <div id="top" className="relative isolate">
      <a href="#stories" className="btn sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">Skip to the stories</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd) }} />
      <City />
      <Companion lines={LINES} />
      <div className="mx-auto max-w-[748px]">
        <Cover />
        <main className="px-3 md:px-0">
          <Nav />
          <div id="stories" className="grid gap-20 pt-20">
            <Story
              id="sense"
              n={1}
              title="The tremor"
              open="Some new stores are going to open late, and nobody knows it yet. I built an AI agent at Delightree that feels the tremor first."
              how={[
                "It wakes up every night and scores every opening. Nobody has to remember to run it.",
                "The score is plain, tested maths. AI only ranks what's in the way and drafts the message.",
                "It started as my own experiment. Now it's in beta, with 110+ tests.",
              ]}
              note="Python, EventBridge, Lambda, SQS, Bedrock. The shops here are made up and the client work is under NDA."
            >
              <Sense />
            </Story>

            <Story
              id="worlds"
              n={2}
              title="Four worlds"
              open="Many companies, one assistant. Each gets answers from its own documents, and nothing ever crosses into another world. I built this one at Delightree too."
              how={[
                "Two separate checks guard every world, so one bug can't open a door.",
                "Every answer names its source. If it isn't sure, it says so.",
                "Every answer is recorded step by step, so a bad one can be replayed.",
              ]}
              note="Python, Weaviate, Bedrock, Langfuse. These four worlds are made up."
            >
              <Worlds />
            </Story>

            <Story
              id="train"
              n={3}
              title="The moving train"
              open="Playo had to move 600,000+ people from one chat system to another, while they were still chatting. The train could not stop."
              how={[
                "First, send every new message to both trains, so none can fall between them.",
                "Then carry the history over in batches and check each one against the original.",
                "Move people in small groups, with a way back at every step. All done in under 50 minutes.",
              ]}
              note="CometChat to SendBird. Zero downtime, 100% of the data intact."
            >
              <Train />
            </Story>

            <Story
              id="chase"
              n={4}
              title="The chase"
              open="Playo's leaderboard took 4.5 seconds to open. Now it takes 50 milliseconds. Watch both, in real time."
              how={[
                "The database was the obvious suspect. I measured first, and it was innocent.",
                "The ranks were being worked out again on every single visit.",
                "So I work them out once, when a score changes, and keep them ready.",
              ]}
              note="Node.js, Redis, MongoDB. 90 times faster."
            >
              <Chase />
            </Story>

            <article id="training" className="sheet overflow-hidden bg-violet p-4 text-white sm:p-7">
              <div aria-hidden="true" className="dots absolute inset-y-0 right-0 w-2/5 [--dot:#4319ad] [mask-image:linear-gradient(90deg,transparent,#000)]" />
              <div className="relative">
                <h2 className="pow text-[clamp(2.1rem,9vw,4rem)] uppercase [text-shadow:.07em_.07em_0_#0b0910]">The training room</h2>
                <p className="mt-4 mb-5 max-w-[32em] text-[1.1875rem] leading-snug">
                  Something is broken in production and you have to find out what. My AI Debugging Simulator scores how you
                  look, not just what you answer, then an AI coach tells you what you missed.
                </p>
                <div className="flex flex-wrap gap-3 text-ink">
                  <a href={links.play} {...out} className="btn bg-yellow">Play it</a>
                  <a href={links.code} {...out} className="btn">See the code</a>
                </div>
              </div>
            </article>

            <section id="issues" className="sheet p-4 pb-1 sm:p-7 sm:pb-2">
              <h2 className="mb-7 text-[clamp(2.1rem,9vw,4rem)] uppercase">Back issues</h2>
              {issues.map((i) => <IssueCard key={i.no} issue={i} />)}
            </section>

            <section id="powers" className="sheet p-4 sm:p-7">
              <h2 className="text-[clamp(2.1rem,9vw,4rem)] uppercase">The web</h2>
              <p className="mt-3 mb-5 text-[1.1875rem] leading-snug">
                <span className="max-md:hidden">Everything I build with, caught in one web. Grab a word and pull.</span>
                <span className="md:hidden">Everything I build with.</span>
              </p>
              <Powers />
            </section>

            <section id="origin" className="sheet p-4 sm:p-7">
              <h2 className="text-[clamp(2.1rem,9vw,4rem)] uppercase">The origin</h2>
              <ol className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  ["2019 to 2023", "A computer science degree at Dr. A.P.J. Abdul Kalam Technical University. GPA 8.23.", "bg-cyan"],
                  ["2022", "Still a student, and already the founding engineer at Duckcart.", "bg-white"],
                  ["2022 to 2023", "A DevOps internship at Recruit CRM.", "bg-yellow"],
                ].map(([when, what, bg]) => (
                  <li key={when} className={`border-3 border-ink p-4 leading-snug ${bg}`}>
                    <span className="mb-2 block font-display text-xl font-normal">{when}</span>
                    {what}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </main>

        <footer id="contact" className="flex min-h-svh flex-col items-center justify-center px-3 py-24 text-center">
          <p className="pow text-[min(10.5vw,5.2rem)] leading-[1.02] font-normal uppercase [font-family:var(--font-display)]">
            Got something heavy? Hang it on me.
          </p>
          <div className="sheet mt-12 w-full max-w-[34rem] p-5 sm:p-7">
            <h2 className="text-2xl sm:text-3xl">Need a hand? Or eight?</h2>
            <p className="mt-2 mb-5">I&apos;m looking for SDE 2, AI and backend roles, remote or in India.</p>
            <a href={`mailto:${links.email}`} className="btn btn-violet w-full text-lg sm:text-xl">{links.email}</a>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <a href={links.linkedin} {...out} className="btn">LinkedIn</a>
              <a href={links.github} {...out} className="btn">GitHub</a>
            </div>
          </div>
          <p className="caption mt-12 -rotate-2 text-lg">To be continued, maybe with you.</p>
        </footer>
      </div>
    </div>
  );
}
