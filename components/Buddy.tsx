/* A very small Aman who stands in the headline: headphones, beard, hoodie.
   One letter per pixel. He bobs and blinks. */
const ROWS = [
  "..hhhhhhh..",
  ".hhhhhhhhh.",
  "ghhhhhhhhhg",
  "ghsssssshhg",
  "gsesssssesg",
  ".sssssssss.",
  ".sbbbbbbbs.",
  "..bbbbbbb..",
  ".kkkccckkk.",
  "kkkkccckkkk",
  "kkkkkckkkkk",
  "skkkkkkkkks",
  "..kkkkkkk..",
  "..ppp.ppp..",
  "..ppp.ppp..",
  "..www.www..",
];
const INK: Record<string, string> = {
  h: "#1f1a17",
  s: "#e2a878",
  g: "#8b8f98",
  k: "#2b2e36",
  c: "#efe6d2",
  b: "#3a2a20",
  e: "#171717",
  p: "#3e4d70",
  w: "#171717",
};

export function Buddy() {
  return (
    <span className="buddy group relative mx-2 inline-block align-[-0.12em]">
      <svg viewBox="0 0 11 16" aria-hidden="true" className="h-[0.95em] w-auto" shapeRendering="crispEdges">
        {ROWS.flatMap((row, y) =>
          [...row].map((ch, x) =>
            ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={INK[ch]} className={ch === "e" ? "blink" : undefined} />,
          ),
        )}
      </svg>
      <span aria-hidden="true" className="tip">hey, I&apos;m Aman</span>
    </span>
  );
}
