"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

export function ThemeButton() {
  const flip = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.theme = next;
  };
  return (
    <button type="button" onClick={flip} aria-label="Switch between light and dark" className="box size-8 hover:text-accent">
      <Icon name="sun" className="size-4 dark:hidden" />
      <Icon name="moon" className="hidden size-4 dark:block" />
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
const [SPEED, LIFT] = [2.2, 90]; // pen speed in image pixels per millisecond, and the pause when it lifts
const PEN = STROKES.reduce<{ width: number; points: string; ms: number; wait: number }[]>((done, [width, points]) => {
  const at = points.split(" ").map((p) => p.split(",").map(Number));
  const long = at.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - at[i][0], y - at[i][1]), 0);
  const last = done.at(-1);
  return [...done, { width, points, ms: Math.max(long / SPEED, 60), wait: last ? last.wait + last.ms + LIFT : 0 }];
}, []);

export function Signature({ className = "" }: { className?: string }) {
  const box = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = box.current!;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.on = "";
        seen.disconnect();
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  // press to watch it being signed again
  const again = () => {
    const el = box.current!;
    delete el.dataset.on;
    void el.offsetWidth;
    el.dataset.on = "";
  };
  return (
    <button ref={box} type="button" onClick={again} aria-label="Aman Tyagi's signature. Press to sign again." className={`sign block aspect-[1236/544] cursor-pointer ${className}`}>
      <svg viewBox="0 0 1236 544" className="size-full" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true">
        {PEN.map((p) => (
          <polyline key={p.points} points={p.points} pathLength={1} strokeWidth={p.width} style={{ "--ms": `${p.ms.toFixed(0)}ms`, "--wait": `${p.wait.toFixed(0)}ms` } as React.CSSProperties} />
        ))}
      </svg>
    </button>
  );
}
