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
    outcome: string;
    impact: string;
    resolution: string;
    learning: string;
  };
  children?: React.ReactNode;
}) {
  return (
    <li id={id} className="border-t border-line first:border-t-0">
      <details open={open} className="group">
        <summary className="flex items-center gap-3 px-4 py-3.5 hover:bg-soft">
          <span className="w-4 shrink-0 text-sm text-mute tabular-nums">{number}</span>
          <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
            <span className="block font-medium text-ink">{inc.title}</span>
            <span className="block shrink-0 text-sm text-mute">{inc.outcome}</span>
          </span>
          <span aria-hidden="true" className="plus text-xl leading-none font-light text-mute">
            +
          </span>
        </summary>
        <div className="space-y-2.5 px-4 pb-5 sm:pl-11">
          <p>{inc.impact}</p>
          <p className="font-medium text-ink">{inc.resolution}</p>
          <p>{inc.learning}</p>
          {children}
        </div>
      </details>
    </li>
  );
}
