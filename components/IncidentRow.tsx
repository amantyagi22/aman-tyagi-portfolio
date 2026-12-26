/* One postmortem. Native <details>, so it works without JS. */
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
    <li id={id} className="border-t-2 border-ink last:border-b-2">
      <details open={open} className="group open:bg-white">
        <summary className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 px-4 py-6 hover:bg-white md:grid-cols-12 md:gap-8 md:px-8 md:py-8">
          <span className="display hidden text-4xl tabular-nums md:col-span-1 md:block">{number}</span>
          <span className="tight text-[clamp(1.75rem,3.6vw,3.5rem)] text-balance md:col-span-8">
            {inc.title}
          </span>
          <span className="font-semibold first-letter:uppercase max-md:row-start-2 md:col-span-2">
            {inc.severity === "high" ? "High" : "Moderate"} severity
          </span>
          <span aria-hidden="true" className="plus justify-self-end text-5xl leading-none font-light">
            +
          </span>
        </summary>
        <div className="grid gap-6 px-4 pb-10 md:grid-cols-12 md:gap-8 md:px-8 md:pb-14">
          <p className="display text-[clamp(1.75rem,3vw,3rem)] text-balance md:col-span-6 md:col-start-2">
            {inc.resolution}
          </p>
          <div className="max-w-[56ch] space-y-4 text-lg leading-relaxed md:col-span-5">
            <p>{inc.impact}</p>
            <p className="font-semibold">{inc.learning}</p>
            {children}
          </div>
        </div>
      </details>
    </li>
  );
}
