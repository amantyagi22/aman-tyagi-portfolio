import Link from "next/link";
import { Clock, Dock, TopBar } from "@/components/Chrome";
import { CopyEmail } from "@/components/CopyEmail";
import { Icon } from "@/components/Icon";
import { Scene } from "@/components/Scene";
import { links } from "@/lib/data";
import { posts } from "@/lib/writing";

const FOOTER = [
  { label: "For recruiters", href: "/recruiters" },
  { label: "How I build", href: "/how-i-build" },
  { label: "Resume", href: "/resume" },
  ...(posts.length ? [{ label: "Writing", href: "/writing" }] : []),
];

const address = links.email.replace(/^mailto:/, "");

/* Every page: one narrow column between hatched rails, the contact block and
   the view from the lighthouse at the end of the day. */
export function PageShell({ children, plain = false }: { children: React.ReactNode; plain?: boolean }) {
  return (
    <div id="top" className="relative">
      <a href="#content" className="btn btn-solid sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
        Skip to content
      </a>
      <div aria-hidden="true" className="rain no-print pointer-events-none fixed inset-0" />
      <TopBar />
      <div className="hatch relative mx-auto max-w-[748px] md:border-x md:border-line md:px-[13px] md:shadow-[0_0_50px_-20px_rgb(0_0_0/0.18)] print:border-0 print:p-0 print:shadow-none">
        <div className="min-h-dvh bg-panel md:border-x md:border-line print:border-0">
          <main id="content" className="pt-13 print:pt-0">
            {children}
          </main>
          {plain ? <div className="h-24 print:hidden" /> : <Contact />}
        </div>
      </div>
      <Dock />
    </div>
  );
}

/* A block of the column, with a hatched seam above it */
export function Section({
  id,
  title,
  note,
  aside,
  children,
}: {
  id?: string;
  title?: string;
  note?: string;
  aside?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id}>
      <div aria-hidden="true" className="hatch h-3 border-y border-line print:hidden" />
      <div className="px-4 py-9 md:px-7">
        {title ? (
          <div className="mb-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="flex items-center gap-2 text-[1.0625rem]">
                <span aria-hidden="true" className="size-[7px] rounded-[2px] bg-mute/60" />
                {title}
              </h2>
              {aside ? <span className="shrink-0 text-xs text-mute">{aside}</span> : null}
            </div>
            {note ? <p className="text-sm text-mute">{note}</p> : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}

export function PageHeader({
  crumb,
  title,
  lede,
  cover,
  children,
}: {
  crumb?: { label: string; href: string };
  title: string;
  lede: string;
  cover?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="px-4 pb-9 md:px-6">
      <div className="overflow-hidden rounded-[14px]">{cover ?? <Scene className="h-40 md:h-48" />}</div>
      <div className="md:px-1">
        <Link href={crumb?.href ?? "/"} className="mt-6 inline-block text-sm text-mute hover:text-ink">
          ← {crumb?.label ?? "Aman Tyagi"}
        </Link>
        <h1 className="mt-2 text-[1.75rem] leading-tight tracking-[-0.025em] text-balance">{title}</h1>
        <p className="mt-3 text-[1.0625rem] text-pretty">{lede}</p>
        {children}
      </div>
    </div>
  );
}

export function TextSection({
  title,
  body,
  steps,
  children,
}: {
  title: string;
  body: string[];
  steps?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Section title={title}>
      {children}
      {steps ? (
        <ol className="space-y-3">
          {body.map((t, i) => (
            <li key={i} className="grid grid-cols-[1.75rem_1fr]">
              <span className="text-mute tabular-nums">{i + 1}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="space-y-3">
          {body.map((t, i) => (
            <p key={i} className="text-pretty">
              {t}
            </p>
          ))}
        </div>
      )}
    </Section>
  );
}

const out = { target: "_blank", rel: "noopener" };

export function Pill({ href, solid, children }: { href: string; solid?: boolean; children: React.ReactNode }) {
  return (
    <a href={href} {...(href.startsWith("http") ? out : {})} className={`btn ${solid ? "btn-solid" : ""}`}>
      {children}
      <Icon name="out" className="size-3.5 opacity-70" />
    </a>
  );
}

/* Email first, then the places to check up on me */
export function Actions() {
  return (
    <div className="flex flex-wrap gap-2">
      <CopyEmail email={links.email} label={address} className="btn-solid" />
      <Link href="/resume" className="btn">
        <Icon name="file" />
        Resume
      </Link>
      <a href={links.github} {...out} className="btn sm:ml-auto">
        <Icon name="github" />
        GitHub
      </a>
      <a href={links.linkedin} {...out} className="btn btn-blue">
        <Icon name="linkedin" />
        LinkedIn
      </a>
    </div>
  );
}

function Contact() {
  return (
    <>
      <div id="contact" className="no-print">
        <Section>
          <h2 className="text-[1.0625rem]">Put me on call.</h2>
          <p className="mt-1 mb-5 max-w-[46ch]">
            Hiring for SDE 2, AI or backend roles? I&apos;m in India (IST), open to remote and available immediately.
          </p>
          <Actions />
          <div className="mt-9 border-t border-line pt-10 text-center">
            <p aria-hidden="true" className="sign inline-block -rotate-3 font-hand text-6xl text-ink">
              Aman Tyagi
            </p>
            <p className="mt-4 text-sm text-mute">Thanks for scrolling all the way down.</p>
            <nav aria-label="More" className="mt-4 flex flex-wrap justify-center gap-2">
              {FOOTER.map((n) => (
                <Link key={n.href} href={n.href} className="btn">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </Section>
      </div>
      <footer className="no-print">
        <div className="mx-4 flex items-center justify-between border-t border-line py-4 text-xs md:mx-7">
          <span>© {new Date().getFullYear()} Aman Tyagi</span>
          <Clock />
        </div>
        <Scene dusk className="h-72 [mask-image:linear-gradient(transparent,#000_35%)]" />
      </footer>
    </>
  );
}
