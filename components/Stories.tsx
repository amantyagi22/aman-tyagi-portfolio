"use client";

import { useEffect, useRef, useState } from "react";
import { WeftHead } from "@/components/Weft";

/* The toys inside the stories. Each one acts out what the real system does;
   shops, tenants and documents are made up, and the page says so. */

function useTimers() {
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return {
    after: (ms: number, fn: () => void) => void ids.current.push(setTimeout(fn, ms)),
    clear: () => {
      ids.current.forEach(clearTimeout);
      ids.current = [];
    },
  };
}

/* 1. The tremor: a street of shops, one of which is going to open late */
const AWNINGS = ["#2347d8", "#c2410c", "#0f8a5f", "#e0207a", "#ff8a1f", "#6b35c9"];
const LATE = 7;

export function Sense() {
  const [at, setAt] = useState(-1); // the shop being checked; 12 is done
  const { after, clear } = useTimers();
  const go = () => {
    clear();
    for (let i = 0; i <= 12; i++) after(i * 170, () => setAt(i));
  };
  const night = at >= 0;
  const done = at >= 12;
  return (
    <div>
      <div className={`panel transition-colors duration-500 ${night ? "bg-[#17143f]" : "bg-cyan"}`}>
        <svg viewBox="0 0 640 250" className="block w-full" role="img" aria-label="Twelve shops on two streets, each getting ready to open">
          <circle cx="585" cy="42" r="22" fill={night ? "#fff" : "#ffcb29"} stroke="#0b0910" strokeWidth="3" />
          {Array.from({ length: 12 }, (_, i) => {
            const x = 18 + (i % 6) * 103;
            const y = i < 6 ? 58 : 158;
            const late = i === LATE;
            const lit = night && (at === i || (done && late));
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect width="88" height="70" fill={lit ? "#ffe89a" : night ? "#2b2760" : "#fff"} stroke="#0b0910" strokeWidth="3" />
                <rect x="10" y="30" width="38" height="26" fill={lit ? "#fff" : night ? "#0f0d2c" : "#d4f3fe"} stroke="#0b0910" strokeWidth="2.5" />
                <rect x="58" y="28" width="20" height="42" fill={AWNINGS[(i + 2) % 6]} stroke="#0b0910" strokeWidth="2.5" />
                <path d="M-5 6H93L87 24H1Z" fill={AWNINGS[i % 6]} stroke="#0b0910" strokeWidth="3" strokeLinejoin="round" />
                {done && late ? (
                  <g className="tingle" style={{ transformBox: "fill-box", transformOrigin: "center bottom" }} fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {["#0b0910", "#ffcb29"].map((c, k) => (
                      <path key={c} stroke={c} strokeWidth={k ? 5 : 11} d="M8-8-6-22 6-28-8-44M30-12 24-28 36-34 28-54M58-12 64-28 52-34 60-54M80-8 94-22 82-28 96-44" />
                    ))}
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={go} disabled={night && !done} className="btn btn-violet">
          {done ? "Run it again" : "Let night fall"}
        </button>
        <p role="status" className="min-h-[3em] flex-1 basis-60">
          {done
            ? "That one is going to open late. Here is what's blocking it, worst first, and a message ready to send."
            : night
              ? "Checking every shop..."
              : "Twelve shops are getting ready to open. One is in trouble, and nobody has noticed."}
        </p>
      </div>
    </div>
  );
}

/* 2. Four worlds: the same question, answered only from your own world */
const WORLDS = [
  { name: "Bakery", bg: "#ffcb29", ink: "#0b0910", answer: "Ovens on, trays out, till counted." },
  { name: "Gym", bg: "#c2410c", ink: "#fff", answer: "Lights on, mats wiped, lockers open." },
  { name: "Pizzeria", bg: "#0f8a5f", ink: "#fff", answer: "Dough out, oven hot, tables set." },
  { name: "Salon", bg: "#6b35c9", ink: "#fff", answer: "Chairs clean, towels warm, bookings up." },
];

export function Worlds() {
  const [world, setWorld] = useState(0);
  const [known, setKnown] = useState(true);
  const w = WORLDS[world];
  return (
    <div>
      <div className="panel bg-ink">
        <svg viewBox="0 0 640 300" className="block w-full" role="img" aria-label={`Four worlds side by side. Threads reach only into the ${w.name.toLowerCase()}.`}>
          {WORLDS.map((o, i) => {
            const x = i * 160;
            const on = i === world;
            return (
              <g key={o.name}>
                <path d={`M${x + (i ? 14 : 0)} 0H${x + 160 + (i < 3 ? 14 : 0)}L${x + 160 - (i < 3 ? 14 : 0)} 300H${x - (i ? 14 : 0)}Z`} fill={o.bg} stroke="#0b0910" strokeWidth="6" opacity={on ? 1 : 0.35} />
                {i === 0 ? <path d="M8 210h128v90H0z" fill="url(#dots-m)" opacity=".25" /> : null}
                <text x={x + 80} y="38" textAnchor="middle" className="font-display" fontSize="19" fill={on ? o.ink : "#fff"}>
                  {o.name}
                </text>
                {[0, 1, 2].map((k) => (
                  <g key={k} transform={`translate(${x + 32 + k * 34} ${66 + (k % 2) * 16}) rotate(${(k - 1) * 7})`} opacity={on ? 1 : 0.4}>
                    <rect width="30" height="38" fill="#fff" stroke="#0b0910" strokeWidth="3" />
                    <path d="M7 11h16M7 19h16M7 27h9" stroke="#0b0910" strokeWidth="2.5" />
                  </g>
                ))}
              </g>
            );
          })}
          <pattern id="dots-m" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.6" fill="#0b0910" /></pattern>
          {/* he hangs in the chosen world and throws threads at its papers only */}
          <g key={`${world}-${known}`} transform={`translate(${world * 160 + 80} 218)`}>
            {[-34, 0, 34].map((d, k) => (
              <path key={d} className="strand" pathLength="1" d={`M0 0Q${d * 0.2} -60 ${d} ${k % 2 ? -106 : -122}`} fill="none" stroke={known ? "#fff" : "#0b0910"} strokeWidth="4" style={known ? undefined : { strokeDasharray: "0.06 0.06", animation: "none" }} />
            ))}
            <g transform="scale(.72)">
              <WeftHead id="m" />
            </g>
          </g>
        </svg>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Pick a world">
        {WORLDS.map((o, i) => (
          <button key={o.name} type="button" aria-pressed={i === world} onClick={() => setWorld(i)} className="btn">
            {o.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col items-start gap-2">
          {[true, false].map((k) => (
            <button key={String(k)} type="button" aria-pressed={known === k} onClick={() => setKnown(k)} className="btn text-left">
              {k ? "What do we check before opening?" : "Who won the match last night?"}
            </button>
          ))}
        </div>
        <p role="status" className="bubble self-start">
          {known ? (
            <>
              {w.answer} <span className="text-violet">Source: {w.name}, opening checklist.</span>
            </>
          ) : (
            "I couldn't find that in your documents, so I won't guess."
          )}
        </p>
      </div>
    </div>
  );
}

/* 3. The train: 60 dots, 10,000 people each, moved without stopping */
export function Train() {
  const [moved, setMoved] = useState(0);
  const { after, clear } = useTimers();
  const go = () => {
    clear();
    setMoved(0);
    for (let i = 1; i <= 60; i++) after(350 + i * 62, () => setMoved(i));
  };
  const busy = moved > 0 && moved < 60;
  return (
    <div>
      <div className="panel dots bg-cyan px-3 py-5 [--dot:#5cc4ea] sm:px-6">
        {/* threads between the two trains while both are running */}
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full transition-opacity duration-500 ${busy ? "" : "opacity-0"}`}>
          {[8, 22, 36, 50, 64, 78, 92].map((x, i) => (
            <path key={x} d={`M${x} 30L${x + (i % 2 ? 5 : -5)} 72`} stroke="#fff" strokeWidth="4" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        {[
          { name: "Old chat provider", bg: "bg-[#8d8f9c]" },
          { name: "New chat provider", bg: "bg-violet" },
        ].map((car, c) => (
          <div key={car.name} className={`relative h-[7.5rem] rounded-[16px_16px_6px_6px] border-3 border-ink ${car.bg} ${c ? "mt-12" : ""} ${c === 0 && moved === 60 ? "opacity-45" : ""} transition-opacity duration-700`}>
            <p className="px-3 pt-1 text-white">{car.name}</p>
            <div className="mx-2 mt-1 h-[4.4rem] border-3 border-ink bg-[#12103a]" />
            <div aria-hidden="true" className="absolute -bottom-4 left-0 flex w-full justify-around">
              {[0, 1, 2, 3].map((i) => <span key={i} className="size-5 rounded-full border-3 border-ink bg-white" />)}
            </div>
          </div>
        ))}
        <div aria-hidden="true" className="absolute inset-x-3 top-[4.05rem] mx-4 grid grid-cols-[repeat(20,1fr)] gap-y-1.5 sm:inset-x-6">
          {Array.from({ length: 60 }, (_, i) => (
            <span
              key={i}
              className="mx-auto size-2.5 rounded-full bg-yellow transition-transform duration-500 ease-in-out sm:size-3.5"
              style={{ transform: (i * 17) % 60 < moved ? "translateY(10.5rem)" : undefined }}
            />
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={go} disabled={busy} className="btn btn-violet">
          {moved === 60 ? "Do it again" : "Move everyone"}
        </button>
        <p className="flex-1 basis-60">
          <span className="font-display text-2xl font-normal tabular-nums">{(moved * 10000).toLocaleString("en-US")}</span> of 600,000 people across.
          Each dot is 10,000.
        </p>
      </div>
    </div>
  );
}

/* 4. The chase: 4.5 seconds on foot against 50 milliseconds on a web */
export function Chase() {
  const [run, setRun] = useState(0);
  const [over, setOver] = useState(true);
  const { after, clear } = useTimers();
  const go = () => {
    clear();
    setRun(run + 1);
    setOver(false);
    after(4500, () => setOver(true));
  };
  return (
    <div>
      <div className="grid gap-3">
        {[
          { name: "Before, on foot", ms: 4500, time: "4.5s", bg: "bg-[#c9ccd8]" },
          { name: "After, by web", ms: 50, time: "50ms", bg: "bg-yellow" },
        ].map((r, i) => (
          <div key={r.name} className={`panel h-28 ${r.bg}`}>
            <p className="px-3 pt-1">{r.name}</p>
            <p className="absolute top-0.5 right-3 font-display text-2xl">{r.time}</p>
            {i && run ? <svg key={run} aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute top-14 left-6 h-6 w-[calc(100%-8rem)]"><path className="strand" pathLength="1" style={{ animationDuration: "50ms" }} d="M0 0Q50 16 100 0" fill="none" stroke="#fff" strokeWidth="4" vectorEffect="non-scaling-stroke" /></svg> : null}
            <div className="absolute top-9 right-[7.5rem] left-3 h-16">
              <div key={run} className={run ? "run absolute" : "absolute left-0"} style={{ animationDuration: `${r.ms}ms`, left: run ? undefined : 0 }}>
                <svg viewBox="-68 -72 136 136" className={`size-14 -translate-x-1 ${run && !i && !over ? "jog" : ""}`} aria-hidden="true">
                  <WeftHead id={`c${i}`} />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={go} disabled={!over} className="btn btn-violet mt-4">
        {run ? "Race again" : "Race"}
      </button>
    </div>
  );
}
