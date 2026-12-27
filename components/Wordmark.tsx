"use client";

import { useEffect, useRef } from "react";

/* The name set very large at the foot of the page, in letters built on a grid
   and filled with hatching. Two rows above the letters for the tall strokes
   of t and i, two below for the tails of y and g.
   It is laid out like a type specimen: the four lines every letter sits on
   are drawn and named. The squares are plotted in from the left when the
   name scrolls into view, and they fill with colour under the pointer. */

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

const GUIDES = [
  [0, "ascender"],
  [2, "x-height"],
  [7, "baseline"],
  [9, "descender"],
] as const;

export function Wordmark() {
  const svg = useRef<SVGSVGElement>(null);
  const spot = useRef<SVGRadialGradientElement>(null);

  useEffect(() => {
    const el = svg.current!;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.plot = "";
        seen.disconnect();
      },
      { threshold: 0.25 },
    );
    seen.observe(el);
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return () => seen.disconnect();
    const follow = (e: MouseEvent) => {
      const m = el.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      spot.current?.setAttribute("cx", p.x.toFixed(2));
      spot.current?.setAttribute("cy", p.y.toFixed(2));
    };
    addEventListener("mousemove", follow, { passive: true });
    return () => {
      seen.disconnect();
      removeEventListener("mousemove", follow);
    };
  }, []);

  return (
    <div aria-hidden="true" className="rule overflow-hidden px-4 pt-14">
      <svg ref={svg} viewBox={`-3.2 -0.6 ${width + 3.4} 10.2`} className="wordmark mx-auto block w-full max-w-[1280px]" fill="none">
        <defs>
          <pattern id="hatch-word" width="0.22" height="0.22" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <path d="M0 0V0.22" stroke="var(--accent)" strokeOpacity="0.32" strokeWidth="0.03" />
          </pattern>
          <radialGradient ref={spot} id="spot-word" gradientUnits="userSpaceOnUse" cx="-20" cy="-20" r="4.5">
            <stop stopColor="var(--accent)" stopOpacity="0.85" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {GUIDES.map(([y, name]) => (
          <g key={name}>
            <path d={`M-0.6 ${y}H${width + 0.2}`} stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="3 4" />
            <text x="-0.9" y={y + 0.1} textAnchor="end" fill="var(--faint)" className="font-mono" fontSize="0.3">{name}</text>
          </g>
        ))}
        {all.map(([x, y]) => (
          <rect key={`${x},${y}`} className="cell" x={x} y={y} width="1" height="1" fill="url(#hatch-word)" style={{ "--x": x } as React.CSSProperties} />
        ))}
        <path d={FILL} fill="url(#spot-word)" />
        <path d={EDGE} stroke="var(--draw)" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeOpacity="0.7" />
        <path d={EDGE} stroke="url(#spot-word)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="mx-auto mt-5 flex max-w-[1280px] items-center gap-3 border-x border-faint pb-6 font-mono text-[10px] text-faint">
        <span className="h-px flex-1 bg-faint" />
        amantyagi.me, set on a {width} by 9 grid
        <span className="h-px flex-1 bg-faint" />
      </p>
    </div>
  );
}
