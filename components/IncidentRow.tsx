/* One postmortem: number, title, severity, a pill that opens the rest.
   Native <details>, so it works without JS. */
export function IncidentRow({
  id,
  number,
  open,
  incident: inc,
  children,
}: {
  id?: string;
  number: number;
  open?: boolean;
  incident: {
    title: string;
    severity: "high" | "moderate";
    impact: string;
    resolution: string;
    learning: string;
  };
  children?: React.ReactNode;
}) {
  return (
    <li
      id={id}
      className="scroll-mt-28 border-t border-line has-[details[open]]:border-transparent [li:has(details[open])+&]:border-transparent"
    >
      <details open={open} className="group rounded-[2rem] px-4 transition-colors duration-500 open:bg-orange/10 md:px-8">
        <summary className="grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-4 py-8 md:grid-cols-12 md:gap-10 md:py-10">
          <span className="label self-start pt-2 tabular-nums md:col-span-1 md:self-center md:pt-0">
            {String(number).padStart(2, "0")}
          </span>
          <span className="text-[clamp(1.75rem,3.2vw,3rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance md:col-span-7">
            {inc.title}
          </span>
          <span className="col-start-2 flex items-center justify-between gap-4 md:col-span-4 md:col-start-auto">
            <span className="label text-soft">
              <span
                className={`capitalize ${inc.severity === "high" ? "text-orange" : ""}`}
              >
                {inc.severity}
              </span>{" "}
              severity
            </span>
            <span className="press inline-flex items-center gap-2 rounded-full border border-current/25 px-5 py-2.5 text-sm font-medium group-open:border-ink group-open:bg-ink group-open:text-paper">
              <span className="group-open:hidden">Read</span>
              <span className="hidden group-open:inline">Close</span>
              <span className="plus text-base leading-none">+</span>
            </span>
          </span>
        </summary>
        <div className="grid gap-4 pb-12 md:grid-cols-12 md:gap-10">
          <div className="max-w-[60ch] space-y-5 max-md:pl-14 md:col-span-7 md:col-start-2">
            <p className="text-xl leading-relaxed text-ink/75">
              {inc.impact}
            </p>
            <p className="display text-[clamp(1.75rem,3vw,2.5rem)]">
              {inc.resolution}
            </p>
            <p className="text-xl leading-relaxed">{inc.learning}</p>
            {children}
          </div>
        </div>
      </details>
    </li>
  );
}
