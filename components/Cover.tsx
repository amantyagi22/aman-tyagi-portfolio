/* The picture on each work card: what the product does, drawn rather than
   told. Illustrations, not screenshots or real data. */
const W = "rgb(255 255 255 / 0.9)";

function LaunchRisk() {
  const rows = [0.62, 0.48, 0.92, 0.55, 0.7];
  return (
    <>
      <rect width="300" height="150" fill="#e2552b" />
      <path d="M212 14v122" stroke="#fff" strokeWidth="1.5" strokeDasharray="4 4" />
      <text x="212" y="11" textAnchor="middle" fontSize="8" fontWeight="600" fill="#fff">opening day</text>
      {rows.map((w, i) => {
        const late = i === 2;
        return (
          <g key={i} transform={`translate(26 ${24 + i * 23})`}>
            <rect width={w * 270 - 12} height="14" rx="7" fill={late ? "#2a0d05" : W} />
            <circle cx="7" cy="7" r="3.500" fill={late ? "#ffb199" : "#e2552b"} />
          </g>
        );
      })}
      <rect x="218" y="84" width="50" height="17" rx="8.500" fill="#fff" />
      <text x="243" y="95.500" textAnchor="middle" fontSize="8.500" fontWeight="700" fill="#a83312">at risk</text>
    </>
  );
}

function Rag() {
  const doc = (x: number, y: number, on: boolean) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`} opacity={on ? 1 : 0.38}>
      <rect width="34" height="42" rx="4" fill={on ? "#fff" : "none"} stroke="#fff" strokeWidth="1.500" />
      <path d="M7 11h20M7 19h20M7 27h12" stroke={on ? "#1746d1" : "#fff"} strokeWidth="2.500" strokeLinecap="round" />
    </g>
  );
  return (
    <>
      <rect width="300" height="150" fill="#1746d1" />
      <path d="M190 0v150" stroke="#fff" strokeWidth="6" strokeDasharray="14 5" opacity="0.9" />
      <path d="M78 75C98 75 96 42 122 42M78 75c20 0 18 38 44 38" fill="none" stroke="#fff" strokeWidth="1.500" />
      <rect x="22" y="58" width="56" height="34" rx="12" fill="#ffe14d" />
      <text x="50" y="83" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f2a80">?</text>
      {doc(124, 20, true)}
      {doc(124, 90, true)}
      {doc(214, 20, false)}
      {doc(214, 90, false)}
      {doc(256, 20, false)}
      {doc(256, 90, false)}
    </>
  );
}

function Simulator() {
  return (
    <>
      <rect width="300" height="150" fill="#ffd84a" />
      <rect x="36" y="20" width="228" height="150" rx="9" fill="#17171a" />
      {["#ff6159", "#ffbd2e", "#28c840"].map((c, i) => (
        <circle key={c} cx={50 + i * 11} cy="33" r="3.200" fill={c} />
      ))}
      <path d="M52 120h34l9-6 10 8 11-4 10 3 9-62 11 58 10-6 12 5h70" fill="none" stroke="#ff7a62" strokeWidth="2.500" strokeLinejoin="round" />
      <circle cx="136" cy="72" r="24" fill="#ffd84a" fillOpacity="0.16" stroke="#ffd84a" strokeWidth="4" />
      <path d="M153 89l18 18" stroke="#ffd84a" strokeWidth="7" strokeLinecap="round" />
      <text x="186" y="66" fontSize="9" fill="#d5d5da">What broke first?</text>
    </>
  );
}

const ART: Record<string, () => React.ReactNode> = {
  "launch-risk-agent": LaunchRisk,
  "rag-assistant": Rag,
  "debugging-simulator": Simulator,
};

export function Cover({ slug, className = "" }: { slug: string; className?: string }) {
  const Art = ART[slug];
  return (
    <svg viewBox="0 0 300 150" aria-hidden="true" preserveAspectRatio="xMidYMid slice" className={`block w-full ${className}`}>
      <Art />
    </svg>
  );
}
