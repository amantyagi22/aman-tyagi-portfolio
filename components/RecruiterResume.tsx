"use client";

import {
  branchTitles,
  chapters,
  focusAreas,
  links,
  treeNodes,
  yearsOfExperience,
} from "@/lib/data";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
/* "06.2025 - present" reads as "Jun 2025 - Present" */
const prettyDates = (d: string) =>
  d
    .replace(/(\d{2})\.(\d{4})/g, (_, m, y) => `${MONTHS[Number(m) - 1]} ${y}`)
    .replace("present", "Present");

const CONTACT = [
  { label: links.email.replace(/^mailto:/, ""), href: links.email },
  { label: "+91 639 695 2072", href: links.phone },
  { label: "github.com/amantyagi22", href: links.github },
  {
    label: links.linkedin.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""),
    href: links.linkedin,
  },
  { label: "amantyagi.me", href: links.site },
];

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn-solid"
    >
      Save PDF
    </button>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-7 print:py-5">
      <h2 className="mb-4 text-[1.0625rem]">{label}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function RecruiterResume() {
  return (
    <div className="px-4 pt-6 md:px-7 print:p-0">
      <header className="pb-7 print:pb-5">
        <h1 className="text-3xl tracking-[-0.025em]">Aman Tyagi</h1>
        <p className="mt-1 text-[1.0625rem] font-medium text-ink">
          Senior Software Engineer, AI &amp; Backend
          <span> · India</span>
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {CONTACT.map((c) => (
            <li key={c.href}>
              <a
                href={c.href}
                className="link"
              >
                {c.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-pretty">
          {yearsOfExperience()} years building production RAG, LLM agents and
          multi-tenant backends on Node.js, Python, MongoDB and AWS. I take
          features from prototype to production and lead cross-team releases.
        </p>
      </header>

      <Row label="Experience">
        <div className="space-y-9 print:space-y-7">
          {chapters.map((c) => (
            <article key={c.company}>
              <div className="flex break-after-avoid flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="text-[1.0625rem]">{c.company}</h3>
                <p className="text-sm text-mute tabular-nums">{prettyDates(c.dates)}</p>
              </div>
              <p className="break-after-avoid text-mute">
                {c.role} <span>· {c.location}</span>
              </p>
              <ul className="mt-4 space-y-4">
                {c.items.map((item) => (
                  <li key={item.title} className="break-inside-avoid">
                    <p className="font-medium text-ink">{item.title}</p>
                    <p>
                      {item.description}
                    </p>
                    <p className="text-ink first-letter:uppercase">{item.impact}</p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
          <p>
            <span className="font-semibold text-ink">Earlier</span>
            <span> · </span>
            Founding Engineer, Duckcart (2022)
            <span> · </span>
            DevOps Engineer Intern, Recruit CRM (2022-23)
          </p>
        </div>
      </Row>

      <Row label="Skills">
        <dl className="divide-y divide-line">
          {branchTitles.map(([b, title]) => (
            <div key={b} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="pt-1">{title}</dt>
              <dd className="leading-relaxed">
                {treeNodes
                  .filter((n) => n.branch === b)
                  .map((n) => n.label)
                  .join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </Row>

      <Row label="Focus areas">
        <ul className="flex flex-wrap gap-2">
          {focusAreas.map((f) => (
            <li key={f.label} className="chip">
              {f.label}
            </li>
          ))}
        </ul>
      </Row>
    </div>
  );
}
