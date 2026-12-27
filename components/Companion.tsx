"use client";

import { useEffect, useRef, useState } from "react";
import { Weft } from "@/components/Weft";

/* Weft hangs in the middle of the cover, then moves to the right margin and
   comes down as the page does. He swings when pulled or when the page moves,
   and any click on the open city gets a web. */

const WIDE = 1120; // below this there is no margin to hang in
const HAND = { x: -116, y: 128 };
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

interface Shot { id: number; x: number; y: number; hx: number; hy: number }

/* where he should be for a scroll position, before any swinging */
function place() {
  const [w, h] = [innerWidth, innerHeight];
  const out = smooth(clamp((scrollY - h * 0.12) / (h * 0.6)));
  const big = Math.min((h * (w < 640 ? 0.4 : 0.49)) / 330, (w * 0.8) / 240);
  const grip = h * (w < 640 ? 0.17 : 0.2);
  if (w < WIDE) return { x: w / 2, y: grip - out * h, s: big, out };
  const down = clamp(scrollY / (document.documentElement.scrollHeight - h));
  const margin = (w - 748) / 2;
  const small = Math.min(0.72, (margin - 16) / 260);
  return {
    x: w / 2 + out * (374 + margin / 2 + 8),
    y: grip + out * (h * (0.06 + 0.36 * down) - grip),
    s: big + (small - big) * out,
    out,
  };
}

function Splat({ x, y }: { x: number; y: number }) {
  const spokes = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + x;
    return [Math.cos(a), Math.sin(a), 34 + ((i * 37 + x) % 17)];
  });
  const ring = (r: number) =>
    spokes.map(([cx, cy], i) => {
      const [nx, ny] = spokes[(i + 1) % 9];
      return `M${cx * r} ${cy * r}Q${(cx + nx) * r * 0.36} ${(cy + ny) * r * 0.36} ${nx * r} ${ny * r}`;
    }).join("");
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="splat" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
        <path pathLength="1" d={spokes.map(([a, b, r]) => `M0 0L${a * r} ${b * r}`).join("") + ring(13) + ring(25)} style={{ strokeDasharray: "none" }} />
      </g>
    </g>
  );
}

export function Companion({ lines }: { lines: Record<string, string> }) {
  const g = useRef<SVGGElement>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  const hand = useRef({ x: 0, y: 0 });
  const [say, setSay] = useState("");
  const [shots, setShots] = useState<Shot[]>([]);

  useEffect(() => {
    const el = g.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let [angle, speed, raf, lastX, lastScroll, id] = [still ? 0 : 0.1, 0, 0, -1, scrollY, 0];
    let pull: number | null = null;

    const frame = () => {
      const p = place();
      if (lastX < 0) lastX = p.x;
      if (!still) {
        // a pendulum, pushed by his own sideways travel and by the scroll
        speed += -angle * 0.0042 - Math.max(-8, Math.min(8, p.x - lastX)) * 0.0001 + Math.max(-60, Math.min(60, scrollY - lastScroll)) * 0.000006 * (p.out > 0.5 ? 1 : 0);
        speed *= 0.985;
        if (pull !== null) {
          speed = (Math.max(-0.7, Math.min(0.7, pull)) - angle) * 0.25;
        }
        angle += speed;
      }
      lastX = p.x;
      lastScroll = scrollY;
      const sway = angle + (still ? 0 : Math.sin(performance.now() / 1700) * 0.012);
      // swing about a point well above the screen
      const top = -260;
      const len = p.y - top;
      const x = p.x - Math.sin(sway) * len;
      const y = top + Math.cos(sway) * len;
      el.style.transform = `translate(${x}px,${y}px) rotate(${sway}rad) scale(${p.s})`;
      hand.current = { x: x + HAND.x * p.s, y: y + HAND.y * p.s };
      const b = bubble.current;
      if (b) b.style.transform = `translate(${x - 95}px,${y + 332 * p.s}px)`;
      raf = still ? 0 : requestAnimationFrame(frame);
    };

    const look = () => {
      const mid = innerHeight * 0.5;
      let now = "";
      for (const key of Object.keys(lines)) {
        const s = document.getElementById(key);
        if (s && s.getBoundingClientRect().top < mid) now = key;
      }
      setSay(innerWidth >= WIDE && scrollY > innerHeight * 0.6 ? (lines[now] ?? "") : "");
      if (still) frame();
    };

    const press = (e: MouseEvent) => {
      const t = e.target as Element;
      // only open sky: never when reading, selecting or using a control
      if (t.closest("a,button,input,.sheet,.hang") || place().out > 0.9 && innerWidth < WIDE) return;
      const shot = { id: ++id, x: Math.round(e.clientX), y: Math.round(e.clientY), hx: hand.current.x, hy: hand.current.y };
      setShots((s) => [...s.slice(-5), shot]);
      speed += (e.clientX > hand.current.x ? -1 : 1) * 0.012;
    };

    const grab = (e: PointerEvent) => {
      if (still) return;
      e.preventDefault();
      const from = e.clientX;
      const base = angle;
      const move = (m: PointerEvent) => (pull = base - (m.clientX - from) / 420);
      const drop = () => {
        pull = null;
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", drop);
        removeEventListener("pointercancel", drop);
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", drop);
      addEventListener("pointercancel", drop);
    };

    frame();
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    addEventListener("click", press);
    el.addEventListener("pointerdown", grab);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
      removeEventListener("click", press);
      el.removeEventListener("pointerdown", grab);
    };
  }, [lines]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      <svg className="absolute inset-0 size-full">
        {shots.map((s) => (
          <g key={s.id} className="shot" onAnimationEnd={(e) => e.animationName === "gone" && setShots((a) => a.filter((b) => b.id !== s.id))}>
            <path pathLength="1" d={`M${s.hx} ${s.hy}Q${(s.hx + s.x) / 2} ${(s.hy + s.y) / 2 + 26} ${s.x} ${s.y}`} fill="none" stroke="#fff" strokeWidth="3" />
            <Splat x={s.x} y={s.y} />
            <text x={s.x + 26} y={s.y - 26} className="font-display" fontSize="30" fill="#ffcb29" stroke="#0b0910" strokeWidth="7" paintOrder="stroke" transform={`rotate(-9 ${s.x} ${s.y})`}>
              SNAG!
            </text>
          </g>
        ))}
        <g ref={g} className="hang">
          <path d="M0-3000V30" stroke="#0b0910" strokeWidth="7" />
          <path d="M0-3000V30" stroke="#fff" strokeWidth="3.5" />
          <g className="pointer-events-auto cursor-grab touch-pan-y">
            <Weft />
          </g>
        </g>
      </svg>
      <p ref={bubble} className="absolute top-0 left-0 w-[190px] text-center text-[0.9375rem] leading-snug">
        {say ? (
          <span key={say} className="bubble pop block">
            {say}
          </span>
        ) : null}
      </p>
    </div>
  );
}
