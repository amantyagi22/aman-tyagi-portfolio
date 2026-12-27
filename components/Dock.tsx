"use client";

import { useEffect, useState } from "react";
import { Icon, type IconKey } from "@/components/Icon";

/* The floating pill at the top: three places to go and the light switch.
   The lit button follows whichever part of the page you are reading. */

const STOPS: { id: string; label: string; icon: IconKey }[] = [
  { id: "top", label: "Home", icon: "home" },
  { id: "work", label: "Work", icon: "folder" },
  { id: "experience", label: "Experience", icon: "briefcase" },
];

export function Dock() {
  const [at, setAt] = useState("top");
  const [over, setOver] = useState(true); // sitting on top of the banner

  useEffect(() => {
    const look = () => {
      let now = "top";
      for (const s of STOPS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) now = s.id;
      }
      setAt(now);
      setOver(scrollY < 150);
    };
    look();
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);

  const flip = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.theme = next;
  };

  return (
    <nav aria-label="Main" className={`dock ${over ? "glass text-white" : "solid"}`}>
      {STOPS.map((s) => (
        <a key={s.id} href={`#${s.id}`} aria-label={s.label} aria-current={at === s.id ? "true" : undefined} className="dock-btn">
          <Icon name={s.icon} />
        </a>
      ))}
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-current opacity-25" />
      <button type="button" onClick={flip} aria-label="Switch between light and dark" className="dock-btn">
        <Icon name="sun" className="size-[18px] dark:hidden" />
        <Icon name="moon" className="hidden size-[18px] dark:block" />
      </button>
    </nav>
  );
}

/* Aman's time, so nobody emails him at 3 in the morning expecting a reply */
export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time || "--:--"}</span>;
}
