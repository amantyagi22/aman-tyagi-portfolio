"use client";

import { useEffect, useState } from "react";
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
