"use client";

import { useEffect, useRef } from "react";
import { WeftHead } from "@/components/Weft";
import { powers, type Power } from "@/lib/data";

/* Aman's tools, caught in a web. The threads are springs: pull a word and the
   rest of the web comes with it. Narrow screens get the plain list. */

const COLOR: Record<Power, string> = {
  Languages: "bg-yellow text-ink",
  Backend: "bg-violet text-white",
  AI: "bg-blue text-white",
  Data: "bg-[#0b7a53] text-white",
  Cloud: "bg-[#c2410c] text-white",
};
const W = 660;
const H = 600;
const RINGS = [6, 10, 13];
const RX = [122, 196, 278];
const RY = [92, 172, 258];

interface Node { x: number; y: number; vx: number; vy: number; hx: number; hy: number; name: string; group: Power }

/* the ones he uses most sit nearest the middle */
const flat = powers.flatMap((p) => p.names.map((name, i) => ({ name, group: p.group, i })));
const ordered = [...flat].sort((a, b) => a.i - b.i);
const nodes: Node[] = [];
RINGS.forEach((count, r) => {
  const words = ordered.slice(nodes.length, nodes.length + count);
  words.forEach((w, k) => {
    const a = (k / count) * Math.PI * 2 - Math.PI / 2 + [0.3, 0, 0.3][r];
    const hx = Math.round(W / 2 + Math.cos(a) * RX[r]);
    const hy = Math.round(H / 2 + Math.sin(a) * RY[r]);
    nodes.push({ x: hx, y: hy, vx: 0, vy: 0, hx, hy, name: w.name, group: w.group });
  });
});

const ringOf = (i: number) => (i < RINGS[0] ? 0 : i < RINGS[0] + RINGS[1] ? 1 : 2);
const starts = [0, RINGS[0], RINGS[0] + RINGS[1]];
/* pairs of nodes joined by a thread: around each ring, and inwards */
const threads: [number, number][] = nodes.flatMap((n, i) => {
  const r = ringOf(i);
  const end = Math.min(starts[r] + RINGS[r], nodes.length);
  const around: [number, number] = [i, i + 1 < end ? i + 1 : starts[r]];
  if (!r) return [around];
  const inner = nodes.slice(starts[r - 1], starts[r]);
  let best = 0;
  inner.forEach((m, k) => {
    if (Math.hypot(m.hx - n.hx, m.hy - n.hy) < Math.hypot(inner[best].hx - n.hx, inner[best].hy - n.hy)) best = k;
  });
  return [around, [i, starts[r - 1] + best] as [number, number]];
});

function draw(ns: Node[]) {
  const c = { x: W / 2, y: H / 2 };
  let d = "";
  for (const [a, b] of threads) {
    const [p, q] = [ns[a], ns[b]];
    // threads around a ring sag towards the middle
    const pull = ringOf(a) === ringOf(b) ? 0.13 : 0;
    const mx = (p.x + q.x) / 2;
    const my = (p.y + q.y) / 2;
    d += `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${(mx + (c.x - mx) * pull).toFixed(1)} ${(my + (c.y - my) * pull).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  }
  ns.forEach((n, i) => {
    if (ringOf(i) === 0) d += `M${c.x} ${c.y}L${n.x.toFixed(1)} ${n.y.toFixed(1)}`;
    if (ringOf(i) === 2) d += `M${n.x.toFixed(1)} ${n.y.toFixed(1)}L${(c.x + (n.hx - c.x) * 1.6).toFixed(1)} ${(c.y + (n.hy - c.y) * 1.6).toFixed(1)}`;
  });
  return d;
}

export function Powers() {
  const box = useRef<HTMLDivElement>(null);
  const web = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = box.current!;
    const tags = [...el.querySelectorAll<HTMLElement>("[data-i]")];
    const ns = nodes.map((n) => ({ ...n }));
    let [held, raf, ox, oy] = [-1, 0, 0, 0];
    const tick = () => {
      let moving = held >= 0;
      for (const [a, b] of threads) {
        // a thread carries some of each end's displacement to the other
        const [p, q] = [ns[a], ns[b]];
        const fx = (q.x - q.hx - (p.x - p.hx)) * 0.05;
        const fy = (q.y - q.hy - (p.y - p.hy)) * 0.05;
        p.vx += fx; p.vy += fy; q.vx -= fx; q.vy -= fy;
      }
      ns.forEach((n, i) => {
        if (i === held) return void (n.vx = n.vy = 0);
        n.vx = (n.vx + (n.hx - n.x) * 0.02) * 0.93;
        n.vy = (n.vy + (n.hy - n.y) * 0.02) * 0.93;
        n.x += n.vx;
        n.y += n.vy;
        if (Math.abs(n.vx) + Math.abs(n.vy) > 0.02 || Math.abs(n.x - n.hx) + Math.abs(n.y - n.hy) > 0.2) moving = true;
      });
      ns.forEach((n, i) => (tags[i].style.transform = `translate(-50%,-50%) translate(${n.x - n.hx}px,${n.y - n.hy}px)`));
      web.current!.setAttribute("d", draw(ns));
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const down = (e: PointerEvent) => {
      const t = (e.target as Element).closest<HTMLElement>("[data-i]");
      if (!t) return;
      e.preventDefault();
      held = Number(t.dataset.i);
      ox = e.clientX - ns[held].x;
      oy = e.clientY - ns[held].y;
      raf ||= requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (held < 0) return;
      ns[held].x = Math.max(40, Math.min(W - 40, e.clientX - ox));
      ns[held].y = Math.max(20, Math.min(H - 20, e.clientY - oy));
    };
    const up = () => (held = -1);
    el.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <>
      <div ref={box} aria-hidden="true" className="panel relative mx-auto hidden bg-ink select-none md:block" style={{ width: W + 6, height: H + 6 }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full">
          <path ref={web} d={draw(nodes)} fill="none" stroke="#fff" strokeWidth="1.8" />
          <g transform={`translate(${W / 2} ${H / 2}) scale(.8)`}>
            <WeftHead id="p" />
          </g>
        </svg>
        {nodes.map((n, i) => (
          <span
            key={n.name}
            data-i={i}
            className={`absolute cursor-grab touch-none border-3 border-ink px-2 py-0.5 text-[0.9375rem] leading-tight whitespace-nowrap outline-2 outline-white active:cursor-grabbing ${COLOR[n.group]}`}
            style={{ left: n.hx, top: n.hy, transform: "translate(-50%,-50%)" }}
          >
            {n.name}
          </span>
        ))}
      </div>
      <dl className="grid gap-4 md:mt-5 md:flex md:flex-wrap md:justify-center md:gap-2">
        {powers.map((p) => (
          <div key={p.group}>
            <dt className={`inline-block border-3 border-ink px-2 text-[0.9375rem] ${COLOR[p.group]}`}>{p.group}</dt>
            <dd className="mt-1 md:sr-only">{p.names.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
