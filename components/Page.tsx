import Link from "next/link";
import { CopyEmail } from "@/components/CopyEmail";
import { FixBar } from "@/components/System";
import { links } from "@/lib/data";
import { posts } from "@/lib/writing";

export const wrap = "w-full px-4 md:px-8";

const NAV = [
  { label: "Work", href: "/#work" },
  { label: "Recruiters", href: "/recruiters" },
];

const FOOTER = [
  { label: "How I build", href: "/how-i-build" },
  { label: "Resume", href: "/resume" },
  ...(posts.length ? [{ label: "Writing", href: "/writing" }] : []),
];

/* Every page: the top bar, the content, the contact block, the footer. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div id="top" className="min-h-[100dvh] pt-14">
      <a
        href="#content"
        className="on-ink sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Nav />
      <main id="content">
        {children}
        <Contact />
      </main>
      <Footer />
      <FixBar />
    </div>
  );
}

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b-2 border-ink bg-ground">
      <nav
        aria-label="Main"
        className="flex h-[3.375rem] items-stretch justify-between pl-4 text-[0.9375rem] font-semibold whitespace-nowrap max-[359px]:pl-3 max-[359px]:text-[0.8125rem] md:pl-8"
      >
        <Link href="/" className="flex items-center hover:underline">
          Aman Tyagi
        </Link>
        <div className="flex items-stretch">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="flex items-center px-2.5 hover:underline max-[359px]:px-1.5 sm:px-4">
              {n.label}
            </Link>
          ))}
          <CopyEmail
            email={links.email}
            className="ml-1.5 bg-ink px-3 text-ground hover:underline max-[359px]:[&_svg]:hidden sm:ml-3 sm:px-5"
          />
        </div>
      </nav>
    </header>
  );
}

/* The top of a sub-page: a way back, a very wide title, one line of why. */
export function PageHeader({
  crumb,
  title,
  lede,
  aside,
  children,
}: {
  crumb?: { label: string; href: string };
  title: string;
  lede: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className={`${wrap} pt-8 pb-14 md:pt-12 md:pb-20`}>
      {crumb ? (
        <Link href={crumb.href} className="link mb-8 inline-block font-semibold">
          {crumb.label}
        </Link>
      ) : null}
      <h1 className="display max-w-[14ch] text-[clamp(2.25rem,8.2vw,8.5rem)] text-balance">
        {title}
      </h1>
      <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-12">
        <div className="md:col-span-7 md:col-start-5">
          <p className="tight max-w-[34ch] text-[clamp(1.5rem,2.6vw,2.5rem)] text-pretty">{lede}</p>
          {children}
          {aside ? <div className="mt-8">{aside}</div> : null}
        </div>
      </div>
    </section>
  );
}

/* A heavy rule, the title on the left, the content on the right. */
export function TextSection({
  id,
  title,
  body,
  steps,
  children,
}: {
  id?: string;
  title: string;
  body: string[];
  steps?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} className={wrap}>
      <div className="grid gap-5 border-t-2 border-ink py-8 md:grid-cols-12 md:gap-8 md:py-12">
        <h2 className="tight text-2xl md:col-span-4 md:text-4xl">{title}</h2>
        <div className="min-w-0 md:col-span-8">
          {children}
          {steps ? (
            <ol className="max-w-[62ch] space-y-4">
              {body.map((t, i) => (
                <li key={i} className="grid grid-cols-[2.5rem_1fr] text-lg leading-relaxed">
                  <span className="tight pt-1 text-xl tabular-nums">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="max-w-[62ch] space-y-4">
              {body.map((t, i) => (
                <p key={i} className="text-lg leading-relaxed text-pretty">
                  {t}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Pill({
  href,
  children,
  solid = false,
}: {
  href: string;
  children: React.ReactNode;
  solid?: boolean;
}) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className={`btn ${solid ? "btn-solid" : ""}`}
    >
      {children}
      {external ? <span aria-hidden="true">↗</span> : null}
    </a>
  );
}

function Contact() {
  return (
    <section id="contact" className={`${wrap} mt-24 border-t-2 border-ink pt-10 pb-16 md:mt-36 md:pt-14 md:pb-24`}>
      <h2 className="display stretch text-[min(8.6vw,9.5rem)] whitespace-nowrap">Put me on call.</h2>
      <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-8">
        <p className="tight max-w-[30ch] text-[clamp(1.5rem,2.4vw,2.25rem)] md:col-span-6">
          Hiring for SDE 2, AI or backend roles? I&apos;m in India (IST), open to
          remote and available immediately.
        </p>
        <div className="flex flex-col items-start gap-6 md:col-span-6">
          <CopyEmail
            email={links.email}
            label={links.email.replace(/^mailto:/, "")}
            className="btn btn-solid px-5 py-4 text-lg md:text-2xl"
          />
          <SocialIcons />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="on-ink">
      <div className={`${wrap} flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between`}>
        <span>© {new Date().getFullYear()} Aman Tyagi, India</span>
        <nav aria-label="More" className="flex flex-wrap gap-x-6 gap-y-2">
          {FOOTER.map((n) => (
            <Link key={n.href} href={n.href} className="hover:underline">
              {n.label}
            </Link>
          ))}
        </nav>
        <a href="#top" className="hover:underline">
          Back to top
        </a>
      </div>
    </footer>
  );
}

/* Brand marks (official glyphs) and a page */
const ICONS = [
  {
    label: "LinkedIn",
    href: links.linkedin,
    fill: true,
    d: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zm1.78 13.02H3.56V9h3.56v11.45z",
  },
  {
    label: "GitHub",
    href: links.github,
    fill: true,
    d: "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57l-.02-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3",
  },
  {
    label: "Resume",
    href: "/resume",
    fill: false,
    d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8",
  },
];

export function SocialIcons() {
  return (
    <ul className="flex flex-wrap gap-2">
      {ICONS.map((i) => (
        <li key={i.label}>
          <a
            href={i.href}
            {...(i.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
            className="btn"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4"
              {...(i.fill
                ? { fill: "currentColor" }
                : { fill: "none", stroke: "currentColor", strokeWidth: 2 })}
            >
              <path d={i.d} />
            </svg>
            {i.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
