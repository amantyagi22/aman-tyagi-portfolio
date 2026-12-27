/* Aman's house mark: an A inside a six-sided crest. Used by the nav, the
   intro and the pin relief, so the paths are shared. Drawn in a 100 by 100 box. */
export const CREST = "M50 4 92 27V70L50 96 8 70V27Z";
export const MARK = "M30 74 50 24 70 74M37 58Q50 49 63 58";

export function Glyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="none" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
      <path pathLength="1" d={CREST} stroke="currentColor" />
      <path pathLength="1" d={MARK} stroke="#d5363b" />
    </svg>
  );
}
