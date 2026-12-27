/* The name set very large at the foot of the page, in letters built on a grid
   and filled with hatching. Two rows above the letters for the tall strokes
   of t and i, two below for the tails of y and g. */

const LETTERS: Record<string, string[]> = {
  a: ["", "", ".##.", "...#", ".###", "#..#", ".###", "", ""],
  m: ["", "", "####.", "#.#.#", "#.#.#", "#.#.#", "#.#.#", "", ""],
  n: ["", "", "###.", "#..#", "#..#", "#..#", "#..#", "", ""],
  t: [".#.", ".#.", "###", ".#.", ".#.", ".#.", ".##", "", ""],
  y: ["", "", "#..#", "#..#", "#..#", "#..#", ".###", "...#", "###."],
  g: ["", "", ".###", "#..#", "#..#", "#..#", ".###", "...#", "###."],
  i: ["#", "", "#", "#", "#", "#", "#", "", ""],
};

const CELLS = new Set<string>();
let width = 0;
for (const ch of "amantyagi") {
  const rows = LETTERS[ch];
  rows.forEach((row, y) => [...row].forEach((c, x) => c === "#" && CELLS.add(`${width + x},${y}`)));
  width += Math.max(...rows.map((r) => r.length)) + 1;
}
width -= 1;

const on = (x: number, y: number) => CELLS.has(`${x},${y}`);
const all = [...CELLS].map((k) => k.split(",").map(Number));
const FILL = all.map(([x, y]) => `M${x} ${y}h1v1h-1Z`).join("");
// only the outside edge of each letter is drawn, so the squares read as one shape
const EDGE = all
  .map(([x, y]) => (on(x, y - 1) ? "" : `M${x} ${y}h1`) + (on(x, y + 1) ? "" : `M${x} ${y + 1}h1`) + (on(x - 1, y) ? "" : `M${x} ${y}v1`) + (on(x + 1, y) ? "" : `M${x + 1} ${y}v1`))
  .join("");

export function Wordmark() {
  return (
    <div aria-hidden="true" className="rule overflow-hidden px-4 pt-14">
      <svg viewBox={`-0.1 -0.1 ${width + 0.2} 9.2`} className="mx-auto block w-full max-w-[1280px]" fill="none">
        <defs>
          <pattern id="hatch-word" width="0.22" height="0.22" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <path d="M0 0V0.22" stroke="var(--accent)" strokeOpacity="0.32" strokeWidth="0.03" />
          </pattern>
        </defs>
        <path d={FILL} fill="url(#hatch-word)" />
        <path d={EDGE} stroke="var(--draw)" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeOpacity="0.7" />
      </svg>
      <p className="mx-auto mt-5 flex max-w-[1280px] items-center gap-3 border-x border-faint pb-6 font-mono text-[10px] text-faint">
        <span className="h-px flex-1 bg-faint" />
        amantyagi.me
        <span className="h-px flex-1 bg-faint" />
      </p>
    </div>
  );
}
