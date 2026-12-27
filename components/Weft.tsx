/* Weft, the spider who lives on this site. An original character: eight eyes,
   eight limbs, a marigold hoodie and Aman's headphones. The origin is the hand
   that holds the thread. */

const INK = "#0b0910";
const HOOD = "#ffa51f";
const MINT = "#4ff0bd";
const HEAD = "M4-70C34-62 55-38 53-4 51 32 30 57 0 58-30 57-51 32-53-4-55-38-32-58 4-70Z";
const EYES = [[13, 9, 9.5], [28, -1, 5.5], [9, -14, 4.5], [22, -18, 3.5]];

/** The head on its own, centred on 0,0 */
export function WeftHead({ id }: { id: string }) {
  return (
    <g>
      <pattern id={`${id}-dots`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <circle cx="3" cy="3" r="1.8" fill="#d9650b" />
      </pattern>
      <path d={HEAD} fill={HOOD} />
      <path d="M20-62C54-40 60 10 24 52 44 20 44-30 20-62Z" fill={`url(#${id}-dots)`} />
      <path d={HEAD} fill="none" stroke={INK} strokeWidth="5" />
      <path d="M0-36C27-36 39-20 39 4 39 30 21 44 0 44-21 44-39 30-39 4-39-20-27-36 0-36Z" fill="#1a1433" stroke={INK} strokeWidth="5" />
      <g className="blink" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
        {[1, -1].map((s) =>
          EYES.map(([x, y, r]) => (
            <g key={`${s}${x}`}>
              <circle cx={x * s} cy={y} r={r} fill={MINT} />
              <circle cx={x * s - r * 0.3} cy={y - r * 0.35} r={r * 0.34} fill="#fff" />
            </g>
          )),
        )}
      </g>
      <path d="M-8 28Q0 35 8 28" fill="none" stroke={MINT} strokeWidth="3" strokeLinecap="round" />
      <path d="M-54-4C-58-88 58-88 54-4" fill="none" stroke={INK} strokeWidth="14" />
      <path d="M-54-4C-58-88 58-88 54-4" fill="none" stroke="#a9abb8" strokeWidth="6" />
      {[1, -1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <rect x="43" y="-20" width="22" height="42" rx="9" fill="#4b4d5b" stroke={INK} strokeWidth="5" />
          <path d="M57-11v24" stroke="#c9ccd8" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

const SPINDLES = ["M20 178 82 142 112 204", "M20 198 80 214 92 270", "M-20 186-70 212-104 200", "M-20 200-72 240-88 284"];
const SLEEVES = ["M32 172 84 118 34 42", "M-32 172-76 172-104 142"];
const HANDS = ["M22 34 2 30", "M-108 137-116 128"];
const LEGS = ["M15 236 44 266 30 300", "M-15 236-34 272-24 310"];
const BOOTS = ["M30 302 48 306", "M-24 312-44 316"];
const BODY = "M-34 160C-46 190-44 224-34 242H34C44 224 46 190 34 160Z";

function Limbs({ d, w, fill }: { d: string[]; w: number; fill: string }) {
  return [[w, INK], [w - 9, fill]].map(([width, stroke]) => (
    <path key={width} d={d.join("")} fill="none" stroke={stroke as string} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  ));
}

export function Weft() {
  return (
    <g>
      {/* a cut-out edge, so he reads against anything */}
      <g fill="#fff" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
        <path d={SPINDLES.join("")} fill="none" strokeWidth="21" />
        <path d={[...SLEEVES, ...HANDS, ...LEGS, ...BOOTS].join("")} fill="none" strokeWidth="39" />
        <path d={BODY} strokeWidth="14" />
        <path d={HEAD} transform="translate(0 106)" strokeWidth="34" />
      </g>
      <Limbs d={SPINDLES} w={14} fill="#7a4df0" />
      <Limbs d={LEGS} w={30} fill="#3a2b93" />
      <Limbs d={BOOTS} w={31} fill={MINT} />
      <path d={BODY} fill={HOOD} stroke={INK} strokeWidth="5" />
      <path d="M0 164V240M-24 236-18 212H18L24 236" fill="none" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <Limbs d={SLEEVES} w={30} fill={HOOD} />
      <g transform="translate(0 106)">
        <WeftHead id="weft" />
      </g>
      <Limbs d={HANDS} w={29} fill={MINT} />
    </g>
  );
}
