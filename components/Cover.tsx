"use client";

import { useEffect, useRef } from "react";

/* The drawing at the top: the letters A and T as flat slabs, seen from above
   and to one side the way a draughtsman would set them out. Built from two
   small grids, so every line is worked out, none is drawn by hand.
   On the ground, x runs down the letters and y runs backwards along the word,
   which puts the word on a line rising to the right, where it reads easily.
   The lines near the pointer take on colour, and pressing flattens the slabs. */

const A = ["0110", "1001", "1111", "1001", "1001"];
const T = ["111", "010", "010", "010", "010"];
const WORD = A.map((row, i) => row + "0" + T[i]);
const [ROWS, COLS] = [WORD.length, WORD[0].length];
const filled = (x: number, y: number) => WORD[x]?.[COLS - 1 - y] === "1";

const [U, H, OX, OY] = [40, 0.55, 426, 72];
const at = (x: number, y: number, z = H) => `${(OX + (x - y) * U * 0.866).toFixed(1)},${(OY + (x + y) * U * 0.5 - z * U).toFixed(1)}`;
const line = (a: string, b: string) => `M${a}L${b}`;

function slab(x: number, y: number) {
  const [faces, walls, rim]: string[][] = [[], [], []];
  const side = (x1: number, y1: number, x2: number, y2: number, start: boolean, end: boolean) => {
    faces.push(`M${at(x1, y1)}L${at(x2, y2)}L${at(x2, y2, 0)}L${at(x1, y1, 0)}Z`);
    walls.push(line(at(x1, y1, 0), at(x2, y2, 0)));
    if (start) walls.push(line(at(x1, y1), at(x1, y1, 0)));
    if (end) walls.push(line(at(x2, y2), at(x2, y2, 0)));
  };
  // a wall only shows where nothing stands in front of it, and its corner
  // lines only where the wall does not carry on into the next slab
  const wallX = (yy: number) => filled(x, yy) && !filled(x + 1, yy);
  const wallY = (xx: number) => filled(xx, y) && !filled(xx, y + 1);
  if (!filled(x + 1, y)) side(x + 1, y, x + 1, y + 1, !wallX(y - 1), !wallX(y + 1));
  if (!filled(x, y + 1)) side(x, y + 1, x + 1, y + 1, !wallY(x - 1), !wallY(x + 1));
  if (!filled(x, y - 1)) rim.push(line(at(x, y), at(x + 1, y)));
  if (!filled(x + 1, y)) rim.push(line(at(x + 1, y), at(x + 1, y + 1)));
  if (!filled(x, y + 1)) rim.push(line(at(x + 1, y + 1), at(x, y + 1)));
  if (!filled(x - 1, y)) rim.push(line(at(x, y + 1), at(x, y)));
  const top = `M${at(x, y)}L${at(x + 1, y)}L${at(x + 1, y + 1)}L${at(x, y + 1)}Z`;
  return { key: `${x}-${y}`, depth: x + y, faces: faces.join(""), walls: walls.join(""), top, rim: rim.join("") };
}

const SLABS = Array.from({ length: ROWS * COLS }, (_, i) => [i % ROWS, Math.floor(i / ROWS)])
  .filter(([x, y]) => filled(x, y))
  .map(([x, y]) => slab(x, y))
  .sort((a, b) => a.depth - b.depth);

/* a short, dry tick, made on the spot so there is no sound file to load */
let audio: AudioContext | undefined;
function tick() {
  audio ??= new AudioContext();
  const [osc, gain, t] = [audio.createOscillator(), audio.createGain(), audio.currentTime];
  osc.type = "square";
  osc.frequency.setValueAtTime(1500, t);
  osc.frequency.exponentialRampToValueAtTime(180, t + 0.05);
  gain.gain.setValueAtTime(0.07, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + 0.07);
}

// both strokes of a line: the plain one, and the coloured one that only shows near the pointer
const Lines = ({ d }: { d: string }) => (
  <>
    <path d={d} stroke="var(--draw)" strokeLinecap="round" />
    <path d={d} stroke="url(#spot)" strokeLinecap="round" />
  </>
);

export function Cover() {
  const svg = useRef<SVGSVGElement>(null);
  const spot = useRef<SVGRadialGradientElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const follow = (e: MouseEvent) => {
      const m = svg.current?.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      spot.current?.setAttribute("cx", p.x.toFixed(0));
      spot.current?.setAttribute("cy", p.y.toFixed(0));
    };
    addEventListener("mousemove", follow, { passive: true });
    return () => removeEventListener("mousemove", follow);
  }, []);

  const press = (down: boolean) => {
    if (down) tick();
    svg.current?.toggleAttribute("data-pressed", down);
  };

  return (
    <svg
      ref={svg}
      viewBox="0 0 748 400"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      className="cover absolute inset-0 size-full cursor-pointer touch-manipulation select-none"
      fill="none"
      strokeWidth="1"
      onPointerDown={() => press(true)}
      onPointerUp={() => press(false)}
      onPointerLeave={() => press(false)}
      onPointerCancel={() => press(false)}
    >
      <defs>
        <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <path d="M0 0V5" stroke="var(--accent)" strokeOpacity="0.38" />
        </pattern>
        <radialGradient ref={spot} id="spot" gradientUnits="userSpaceOnUse" cx="520" cy="130" r="170">
          <stop stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* construction lines, left in as a draughtsman would */}
      <path d={line(at(-3, COLS, 0), at(9, COLS, 0)) + line(at(0, -3, 0), at(0, 12, 0)) + line(at(ROWS, -3, 0), at(ROWS, 11, 0))} stroke="var(--line)" strokeDasharray="3 4" />
      {/* the width of the sheet */}
      <g stroke="var(--faint)">
        <path className="max-sm:hidden" d="M0 18H352M396 18H748M0 12V24M748 12V24M0 18l7-3v6ZM748 18l-7-3v6Z" />
        <path d={`M${at(0, 0)}h44M${at(0, 0)}m38 0a38 38 0 0 1-5 19`} />
      </g>
      <g fill="var(--faint)" className="font-mono text-[10px]">
        <text x="374" y="21.5" textAnchor="middle" className="max-sm:hidden">748</text>
        <text x={OX + 46} y={OY - H * U + 14}>30°</text>
      </g>
      {SLABS.map((s) => (
        <g key={s.key}>
          <g className="wall">
            <path d={s.faces} fill="var(--bg)" />
            <Lines d={s.walls} />
          </g>
          <g className="top">
            <path d={s.top} fill="var(--bg)" />
            <path d={s.top} fill="url(#hatch)" />
            <Lines d={s.rim} />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* The same two letters, small and solid, as the mark in the header */
export function Mark() {
  return (
    <svg viewBox="0 0 8 5" aria-hidden="true" className="h-5 w-8" shapeRendering="crispEdges" fill="currentColor">
      {WORD.flatMap((row, y) => [...row].map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1.03" height="1.03" /> : null)))}
    </svg>
  );
}
