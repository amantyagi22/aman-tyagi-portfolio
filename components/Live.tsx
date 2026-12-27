"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { play } from "@/lib/sound";

export function ThemeButton() {
  const flip = () => {
    play("click-soft", 0.3);
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.theme = next;
  };
  return (
    <button type="button" onClick={flip} aria-label="Switch between light and dark" className="relative grid size-8 touch-manipulation place-items-center text-fg hover:text-accent">
      {/* a wider target for fingers */}
      <span aria-hidden="true" className="absolute size-11 pointer-fine:hidden" />
      {/* a half-filled circle that turns over in the dark: the "Dark Side" icon from toggles.dev, as used on chanhdai.com */}
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-3.5" fill="currentColor">
        <path d="M16 .5C7.4.5.5 7.4.5 16S7.4 31.5 16 31.5 31.5 24.6 31.5 16 24.6.5 16 .5zm0 28.1V3.4C23 3.4 28.6 9 28.6 16S23 28.6 16 28.6z" className="origin-center transition-transform duration-500 dark:rotate-180" />
      </svg>
    </button>
  );
}

const IST = 330; // minutes ahead of UTC, no daylight saving

/* Aman's time, and how far it is from the reader's */
export function Clock() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  if (!now) return <span>UTC+5:30</span>;
  const gap = (IST + now.getTimezoneOffset()) / 60;
  const hours = `${Math.abs(gap)}h`;
  return (
    <span>
      {now.toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })}{" "}
      <span className="text-faint">{`// ${gap === 0 ? "same time as you" : gap > 0 ? `${hours} ahead of you` : `${hours} behind you`}`}</span>
    </span>
  );
}

/* Which visitor you are. Counted once per browser tab session, so a reload
   does not count twice, and once per page however many places show it.
   Shows a dash if the counter cannot be reached. */
let asked: Promise<number> | undefined;
const ask = () =>
  (asked ??= sessionStorage.visitor
    ? Promise.resolve(Number(sessionStorage.visitor))
    : fetch("/api/visits", { method: "POST" })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then(({ count }: { count: number }) => {
          sessionStorage.visitor = String(count);
          return count;
        }));

export function Visitor() {
  const [count, setCount] = useState<number>();
  useEffect(() => {
    ask().then(setCount, () => {});
  }, []);
  return <span className="tabular-nums">{count ? count.toLocaleString("en-US") : "-"}</span>;
}

/* Says the name out loud. Plays the recording at public/name.mp3 when there
   is one, and falls back to the browser's own voice when there is not. */
export function Speak({ text }: { text: string }) {
  const say = () =>
    new Audio("/name.mp3").play().catch(() => {
      if (!("speechSynthesis" in window)) return;
      const line = new SpeechSynthesisUtterance(text);
      line.lang = "en-IN";
      line.rate = 0.9;
      speechSynthesis.cancel();
      speechSynthesis.speak(line);
    });
  return (
    <button type="button" onClick={say} aria-label={`Hear how to say ${text}`} className="pointer-events-auto flex-none text-faint transition-colors hover:text-fg active:scale-90">
      <Icon name="volume" className="size-[18px]" />
    </button>
  );
}

/* One line at a time, swapped every few seconds. Stays on the first for
   people who have asked for less motion. */
export function Taglines({ lines }: { lines: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % lines.length), 3200);
    return () => clearInterval(id);
  }, [lines.length]);
  return <span key={i} className="flip">{lines[i]}</span>;
}

/* The signature, written out when it scrolls into view. The ink is the image
   of the real signature, used as a mask. Behind it a wide pen line follows
   each stroke in the order a hand would write it, so the ink appears as the
   pen passes. Each entry is the pen's width and the points it travels through,
   measured on the 1236 by 544 image. */
const STROKES: [number, string][] = [
  [64, "258,395 285,300 335,150 385,55 365,22 310,50 200,190 110,320 40,415 25,440 60,420 110,325 200,270 300,225 335,215"],
  [70, "335,215 320,325 350,255 385,240 388,300 420,255 450,245 447,292 480,272 520,250 492,285 532,282 548,255 542,292 572,252 602,246 602,286 650,266"],
  [56, "570,187 720,132 910,96"],
  [56, "748,132 700,230 655,325"],
  [60, "738,226 712,292 798,222 768,250 720,350 660,435 650,455 685,440 730,375 790,285 830,240 865,225 822,270 850,288 885,262 905,228 962,200 922,262 962,258 1002,200"],
  [56, "1042,193 1002,200 945,290 872,362"],
  [50, "1005,210 1018,250 1052,236"],
  [40, "1066,152 1078,134"],
  [56, "298,516 480,462 650,420 900,368 1100,350 1212,350 1196,372"],
  [44, "1128,396 1152,392"],
];
const [SPEED, LIFT] = [3, 90]; // pen speed in image pixels per millisecond, and the pause when it lifts
type Stroke = { width: number; points: string; at: number[][]; ms: number; wait: number };
const PEN = STROKES.reduce<Stroke[]>((done, [width, points]) => {
  const at = points.split(" ").map((p) => p.split(",").map(Number));
  const long = at.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - at[i][0], y - at[i][1]), 0);
  const last = done.at(-1);
  return [...done, { width, points, at, ms: Math.max(long / SPEED, 60), wait: last ? last.wait + last.ms + LIFT : 0 }];
}, []);
const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const REST = [1250, 318]; // where the pen is put down when the signing is done
const END = PEN.at(-1)!.wait + PEN.at(-1)!.ms;
const SCRATCH = 2183; // length of the pen-scratch sound, in milliseconds

/* Where the pen's tip is, `ms` after it started: on a stroke, in the air
   between two strokes, or on its way to rest once the last stroke is done. */
function tip(ms: number) {
  for (const [i, s] of PEN.entries()) {
    if (ms < s.wait) return i ? mix(PEN[i - 1].at.at(-1)!, s.at[0], 1 - (s.wait - ms) / LIFT) : s.at[0];
    if (ms > s.wait + s.ms) continue;
    let left = ((ms - s.wait) / s.ms) * s.at.slice(1).reduce((sum, p, j) => sum + Math.hypot(p[0] - s.at[j][0], p[1] - s.at[j][1]), 0);
    for (let j = 1; j < s.at.length; j++) {
      const step = Math.hypot(s.at[j][0] - s.at[j - 1][0], s.at[j][1] - s.at[j - 1][1]);
      if (left <= step) return mix(s.at[j - 1], s.at[j], left / step);
      left -= step;
    }
  }
  return mix(PEN.at(-1)!.at.at(-1)!, REST, Math.min((ms - END) / 250, 1));
}

export function Signature({ className = "" }: { className?: string }) {
  const box = useRef<HTMLButtonElement>(null);
  const pen = useRef<SVGSVGElement>(null);
  const frame = useRef(0);

  // write it out: the ink is animated in CSS, the pen is moved here on the same clock
  const sign = () => {
    const el = box.current!;
    delete el.dataset.on;
    void el.offsetWidth;
    el.dataset.on = "";
    cancelAnimationFrame(frame.current);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    play("pen-scratch", 0.13, SCRATCH / END); // stretched to last as long as the signing
    const from = performance.now();
    const move = (now: number) => {
      const ms = still ? Infinity : now - from;
      const at = still ? REST : tip(ms);
      pen.current!.style.opacity = "1";
      pen.current!.style.left = `${(at[0] / 1236) * 100}%`;
      pen.current!.style.top = `${(at[1] / 544) * 100}%`;
      if (ms < END + 250) frame.current = requestAnimationFrame(move);
    };
    frame.current = requestAnimationFrame(move);
  };

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        sign();
        seen.disconnect();
      },
      { threshold: 0.6 },
    );
    seen.observe(box.current!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  return (
    <button ref={box} type="button" onClick={sign} aria-label="Aman Tyagi's signature. Press to sign again." className={`sign relative block aspect-[1236/544] cursor-pointer ${className}`}>
      <span className="ink block size-full">
        <svg viewBox="0 0 1236 544" className="size-full" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true">
          {PEN.map((p) => (
            <polyline key={p.points} points={p.points} pathLength={1} strokeWidth={p.width} style={{ "--ms": `${p.ms.toFixed(0)}ms`, "--wait": `${p.wait.toFixed(0)}ms` } as React.CSSProperties} />
          ))}
        </svg>
      </span>
      {/* the pen: its tip is the bottom left corner of this drawing */}
      <svg ref={pen} viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute size-8 -translate-x-[8%] -translate-y-[92%] text-muted opacity-0 transition-opacity duration-300" fill="var(--bg)" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5ZM15 5l4 4" />
      </svg>
    </button>
  );
}

/* The portrait. Each press shows the next expression for a moment, with a
   small bounce, then the usual face comes back. The extra drawings are only
   fetched once the pointer is on the portrait, or it has focus.
   Every expression has a light drawing and a dark one. */
const FACES = ["wink", "smile", "surprised", "music"];

export function Face() {
  const box = useRef<HTMLButtonElement>(null);
  const [armed, setArmed] = useState(false);
  const [face, setFace] = useState(-1);
  const turn = useRef(0);
  const back = useRef(0);
  useEffect(() => () => clearTimeout(back.current), []);

  const react = () => {
    play("click-soft", 0.3);
    setArmed(true);
    setFace(turn.current++ % FACES.length);
    clearTimeout(back.current);
    back.current = window.setTimeout(() => setFace(-1), 1600);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.current?.animate([{ scale: 1 }, { scale: 0.92 }, { scale: 1.05 }, { scale: 1 }], { duration: 320, easing: "ease-out" });
  };

  return (
    <button ref={box} type="button" onClick={react} onPointerEnter={() => setArmed(true)} onFocus={() => setArmed(true)} aria-label="Portrait of Aman Tyagi. Press for a reaction." className="pointer-events-auto relative block size-28 cursor-pointer touch-manipulation overflow-hidden rounded-full border border-fg/70 bg-bg sm:size-40 dark:border-line">
      <Image src="/aman-line.webp" alt="" width={480} height={480} unoptimized priority className="size-full mix-blend-multiply dark:hidden" />
      <Image src="/aman-dark.webp" alt="" width={480} height={480} unoptimized className="hidden size-full dark:block" />
      {armed &&
        FACES.map((name, i) => (
          <span key={name} className={i === face ? "" : "opacity-0"}>
            <Image src={`/faces/${name}.webp`} alt="" width={480} height={480} unoptimized className="absolute inset-0 size-full bg-bg dark:hidden" />
            <Image src={`/faces/${name}-dark.webp`} alt="" width={480} height={480} unoptimized className="absolute inset-0 hidden size-full dark:block" />
          </span>
        ))}
    </button>
  );
}
