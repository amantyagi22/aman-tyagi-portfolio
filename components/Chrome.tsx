"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/Icon";
import { fixEverything, loadOf, peek, setStorm, useSystem } from "@/lib/system";

/* Everything that floats over the page: the top bar, the section list on wide
   screens and the dock. */

function onSecond(fn: () => void) {
  const id = setInterval(fn, 1000);
  return () => clearInterval(id);
}
const IST = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
export function Clock() {
  const s = useSyncExternalStore(onSecond, () => Math.floor(Date.now() / 1000), () => 0);
  return (
    <span className="whitespace-nowrap tabular-nums">
      <span className="font-semibold text-ink">{s ? IST.format(s * 1000) : "--:--:--"}</span> IST
    </span>
  );
}

const root = () => document.documentElement;
function onTheme(fn: () => void) {
  const mo = new MutationObserver(fn);
  mo.observe(root(), { attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const useDark = () =>
  useSyncExternalStore(onTheme, () => root().dataset.theme === "dark", () => false);
function flipTheme() {
  const next = root().dataset.theme === "dark" ? "light" : "dark";
  root().dataset.theme = next;
  try {
    localStorage.theme = next;
  } catch {
    // private mode: the choice lasts until the page is closed
  }
}

export function TopBar() {
  const { faults, sim } = useSystem();
  const dark = useDark();
  const storm = faults.spike || faults.cache || faults.workers;
  const load = Math.round(loadOf(sim) * 100);
  return (
    <header className="no-print pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex h-13 max-w-[720px] items-center justify-between bg-linear-to-b from-panel from-65% to-transparent px-4 text-xs md:px-7 *:pointer-events-auto">
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={storm}
            onClick={() => setStorm(!storm)}
            className="flex min-h-9 items-center gap-1.5"
          >
            <span className={`h-[18px] w-8 rounded-full p-0.5 transition-colors ${storm ? "bg-[#cf3a2b]" : "bg-[#8d8d96]"}`}>
              <span className={`block size-3.5 rounded-full bg-white transition-transform ${storm ? "translate-x-3.5" : ""}`} />
            </span>
            Storm
          </button>
          <span className="relative flex w-24 justify-between max-[359px]:hidden overflow-hidden rounded-md bg-soft px-2 py-0.5">
            <span
              className="absolute inset-0 origin-left bg-ink/12"
              style={{ transform: `scaleX(${load / 100})` }}
            />
            <span>Load</span>
            <span className="tabular-nums">{load}%</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="max-sm:hidden">India ·</span>
          <Clock />
          <button
            type="button"
            onClick={flipTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="ml-1 flex rounded-full bg-soft p-0.5"
          >
            {["sun", "moon"].map((n) => (
              <span
                key={n}
                className={`rounded-full p-1 ${(n === "moon") === dark ? "bg-panel text-ink shadow-sm" : "text-mute"}`}
              >
                <Icon name={n} className="size-3" />
              </span>
            ))}
          </button>
        </div>
      </div>
    </header>
  );
}

const SECTIONS = [
  ["top", "Overview"],
  ["work", "Work"],
  ["live", "Live system"],
  ["fast", "Speed"],
  ["experience", "Experience"],
  ["incidents", "Hard ones"],
  ["stack", "Tools"],
  ["contact", "Contact"],
] as const;

function onScroll(fn: () => void) {
  addEventListener("scroll", fn, { passive: true });
  addEventListener("resize", fn);
  return () => {
    removeEventListener("scroll", fn);
    removeEventListener("resize", fn);
  };
}
/* the last section whose top has passed the upper part of the screen */
function currentSection() {
  if (scrollY + innerHeight >= root().scrollHeight - 80) return "contact";
  let now = "top";
  for (const [id] of SECTIONS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < innerHeight * 0.4) now = id;
  }
  return now;
}
const useSection = () => useSyncExternalStore(onScroll, currentSection, () => "top");

export function SectionNav() {
  const now = useSection();
  return (
    <nav aria-label="Sections" className="no-print fixed top-1/2 right-[calc(50%+388px)] -translate-y-1/2 max-[1080px]:hidden">
      <ul className="border-r border-line text-right text-xs">
        {SECTIONS.map(([id, label]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={now === id ? "true" : undefined}
              className={`relative block py-1 pr-4 after:absolute after:top-1/2 after:-right-px after:h-0.5 after:bg-ink after:transition-[width] hover:text-ink ${
                now === id ? "font-semibold text-ink after:w-2.5" : "text-mute after:w-0"
              }`}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* The sea: filtered noise that swells, and gets rough in a storm */
function startSea() {
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let v = 0;
  for (let i = 0; i < data.length; i++) {
    v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = v * 3.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  const gain = ctx.createGain();
  gain.gain.value = 0;
  src.connect(low).connect(gain).connect(ctx.destination);
  src.start();
  const swell = () => {
    const rough = peek().status === "down";
    const wave = 0.5 + 0.5 * Math.sin(ctx.currentTime * (rough ? 1.4 : 0.7));
    gain.gain.setTargetAtTime((rough ? 0.3 : 0.1) + wave * 0.12, ctx.currentTime, 0.5);
    low.frequency.setTargetAtTime((rough ? 1500 : 500) + wave * 400, ctx.currentTime, 0.5);
  };
  swell();
  const id = setInterval(swell, 250);
  return () => {
    clearInterval(id);
    void ctx.close();
  };
}

const DOCK = [
  { id: "top", label: "Home", icon: "home", covers: ["top"] },
  { id: "work", label: "Work", icon: "work", covers: ["work", "live", "fast"] },
  { id: "experience", label: "Experience", icon: "commit", covers: ["experience", "incidents", "stack"] },
  { id: "contact", label: "Contact", icon: "mail", covers: ["contact"] },
];

export function Dock() {
  const home = usePathname() === "/";
  const section = useSection();
  const { status } = useSystem();
  const dark = useDark();
  const [sound, setSound] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const bad = status === "down" || status === "straining";
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3">
      <nav aria-label="Main" className="card pointer-events-auto flex items-center gap-0.5 p-1 text-[0.8125rem] shadow-[var(--lift),0_12px_30px_-8px_rgb(0_0_0/0.25)]">
        {bad ? (
          <button type="button" onClick={fixEverything} className="btn btn-alarm pop mr-1">
            <Icon name="wrench" />
            Fix it
          </button>
        ) : null}
        {DOCK.map((d) => {
          const on = home ? d.covers.includes(section) : false;
          return (
            <Link
              key={d.id}
              href={home || d.id === "contact" ? `#${d.id}` : d.id === "top" ? "/" : `/#${d.id}`}
              aria-label={d.label}
              aria-current={on ? "true" : undefined}
              className={on ? "btn btn-solid" : "flex h-9 items-center gap-1.5 rounded-[10px] px-3 font-medium hover:bg-soft hover:text-ink"}
            >
              <Icon name={d.icon} />
              <span className="max-sm:hidden">{d.label}</span>
            </Link>
          );
        })}
        <span className="mx-1 h-5 w-px bg-line" />
        <button
          type="button"
          onClick={flipTheme}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          className="flex size-9 items-center justify-center rounded-[10px] hover:bg-soft hover:text-ink"
        >
          <Icon name={dark ? "sun" : "moon"} />
        </button>
        <button
          type="button"
          aria-pressed={sound}
          aria-label="Sound of the sea"
          onClick={() => {
            stop.current?.();
            stop.current = sound ? null : startSea();
            setSound(!sound);
          }}
          className="flex size-9 items-center justify-center rounded-[10px] hover:bg-soft hover:text-ink"
        >
          <Icon name={sound ? "sound" : "mute"} />
        </button>
      </nav>
    </div>
  );
}

/* One tool at a time, in a text-selection box */
const TOOLS = [
  ["js", "TypeScript"],
  ["python", "Python"],
  ["node", "Node.js"],
  ["mongo", "MongoDB"],
  ["redis", "Redis"],
  ["aws", "AWS"],
  ["gql", "GraphQL"],
  ["docker", "Docker"],
];
export function ToolTicker() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % TOOLS.length), 1700);
    return () => clearInterval(id);
  }, []);
  const [icon, label] = TOOLS[i];
  return (
    <span className="inline-block w-32 align-middle">
      <span className="sr-only">TypeScript, Python, Node.js, MongoDB, Redis and AWS.</span>
      <span aria-hidden="true" className="relative inline-flex border-x-2 border-[#2563eb] bg-[#2563eb]/15 px-1.5 py-0.5 leading-snug font-medium text-ink before:absolute before:-top-1.5 before:-left-[5px] before:size-2 before:rounded-full before:bg-[#2563eb] after:absolute after:-right-[5px] after:-bottom-1.5 after:size-2 after:rounded-full after:bg-[#2563eb]">
        <span key={label} className="pop inline-flex items-center gap-1.5">
          <Icon name={icon} className="size-3.5" />
          {label}
        </span>
      </span>
    </span>
  );
}
