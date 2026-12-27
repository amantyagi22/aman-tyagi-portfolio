"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IncidentRow } from "@/components/IncidentRow";
import { realWork } from "@/lib/data";
import { DB_LIMIT, QUEUE_LIMIT, type Faults, type Sim } from "@/lib/sim";
import {
  fixEverything,
  onFrame,
  secs,
  sendPoison,
  toggle,
  useSystem,
  type Outage,
  type Snapshot,
} from "@/lib/system";

const COPY = {
  quiet: ["All quiet.", "Every white flash is a request getting through. Go on, break it."],
  holding: ["Still holding.", "It is built to survive one bad thing. Add another."],
  straining: ["Straining.", "Work is arriving faster than it gets done. Give it a moment."],
  down: ["It's down.", "Requests are being refused. Fix it and watch the backlog drain."],
  recovering: ["Recovering.", "The fault is gone. The backlog is not."],
} as const;

function copyFor({ status, sim, faults }: Snapshot): readonly [string, string] {
  if (status === "recovered")
    return ["Back up.", `Down for ${secs(sim.lastOutage ?? 0)}. That one is yours.`];
  if (status === "holding" && faults.cache && faults.workers)
    return ["Still holding.", "Quiet hours hide a lot. Now try it with traffic."];
  return COPY[status];
}

const FAULTS: { key: keyof Faults; label: string }[] = [
  { key: "spike", label: "Spike the traffic" },
  { key: "cache", label: "Kill the cache" },
  { key: "workers", label: "Kill two workers" },
];

export function Controls({ poison = false }: { poison?: boolean }) {
  const { faults } = useSystem();
  const broken = faults.spike || faults.cache || faults.workers;
  return (
    <div className="flex flex-wrap gap-2">
      {FAULTS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={faults[key]}
          onClick={() => toggle(key)}
          className="btn"
        >
          {label}
        </button>
      ))}
      {poison ? (
        <button type="button" onClick={sendPoison} className="btn">
          Send a poison job
        </button>
      ) : null}
      <button type="button" disabled={!broken} onClick={fixEverything} className="btn btn-solid">
        Fix everything
      </button>
    </div>
  );
}

/* What the system is doing, in words. `live` on one instance per page only,
   so a screen reader hears each change once. */
export function StatusLine({ live = false }: { live?: boolean }) {
  const snap = useSystem();
  const [headline, detail] = copyFor(snap);
  return (
    <div role={live ? "status" : undefined}>
      <p className="tight text-3xl md:text-4xl">{headline}</p>
      <p className="mt-1 min-h-[2.75em] leading-snug">
        {detail}{" "}
        {snap.status === "recovered" ? (
          <a href="#your-incident" className="link">
            Read the postmortem
          </a>
        ) : null}
      </p>
    </div>
  );
}

/* Follows the visitor when the system is unwell and out of sight, on any page */
export function FixBar() {
  const snap = useSystem();
  if (snap.watched || !["down", "straining"].includes(snap.status)) return null;
  return (
    <div className="on-ink no-print fixed inset-x-0 bottom-0 z-40 flex border-t-2 border-ground items-center justify-between gap-4 px-4 py-3 md:px-8">
      <p className="tight text-xl">{copyFor(snap)[0]} You did that.</p>
      <button type="button" onClick={fixEverything} className="btn btn-solid">
        Fix everything
      </button>
    </div>
  );
}

type Id = "users" | "api" | "cache" | "db" | "queue" | "workers";

/* Centres in percent: left to right on wide screens, top down on phones */
const NODES: { id: Id; label: string; at: number[]; phone: number[] }[] = [
  { id: "users", label: "Users", at: [7, 50], phone: [50, 8] },
  { id: "api", label: "API", at: [33, 50], phone: [50, 32] },
  { id: "cache", label: "Cache", at: [62, 18], phone: [23, 60] },
  { id: "db", label: "Database", at: [93, 18], phone: [23, 91] },
  { id: "queue", label: "Queue", at: [62, 82], phone: [77, 60] },
  { id: "workers", label: "Workers", at: [93, 82], phone: [77, 91] },
];
const EDGES: [Id, Id][] = [
  ["users", "api"],
  ["api", "cache"],
  ["cache", "db"],
  ["api", "queue"],
  ["queue", "workers"],
];

/* One square on the wire stands for this many requests */
const PER_DOT = 4;
const SPEED = 340;
/* The canvas reaches this far past the diagram (the -inset-5 below), so
   falling squares are not cut off at its edge */
const BLEED = 20;
const INK = "#2b0710";

interface Dot {
  route: Id[];
  leg: number;
  along: number;
  /** set once refused: it drops out of the system */
  fall?: { x: number; y: number; vx: number; vy: number; age: number };
}

/* Draws the wires and the traffic on them. Decoration over the model: the
   numbers and meters come from the sim, never from counting squares. */
function makeTraffic(box: HTMLElement, cv: HTMLCanvasElement) {
  const ctx = cv.getContext("2d")!;
  const at = {} as Record<Id, { x: number; y: number }>;
  let dots: Dot[] = [];
  let width = 0;
  let height = 0;
  const due = { hit: 0, miss: 0, write: 0, job: 0 };

  const measure = () => {
    width = box.clientWidth;
    height = box.clientHeight;
    const d = devicePixelRatio || 1;
    cv.width = (width + BLEED * 2) * d;
    cv.height = (height + BLEED * 2) * d;
    ctx.setTransform(d, 0, 0, d, BLEED * d, BLEED * d);
    // nodes are centred with a transform, which offsetLeft/Top leave out
    box.querySelectorAll<HTMLElement>("[data-node]").forEach((el) => {
      at[el.dataset.node as Id] = { x: el.offsetLeft, y: el.offsetTop };
    });
  };

  const spawn = (kind: keyof typeof due, rate: number, dt: number, route: Id[]) => {
    due[kind] += (rate * dt) / PER_DOT;
    for (; due[kind] >= 1; due[kind]--)
      dots.push({ route, leg: 0, along: -Math.random() * 0.4 });
  };

  const draw = (s: Sim, f: Faults, dt: number, moving: boolean) => {
    ctx.clearRect(-BLEED, -BLEED, width + BLEED * 2, height + BLEED * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (const [a, b] of EDGES) {
      ctx.beginPath();
      ctx.moveTo(at[a].x, at[a].y);
      ctx.lineTo(at[b].x, at[b].y);
      ctx.stroke();
    }
    if (!moving) return;

    const writes = s.rps * 0.2;
    const running = (f.workers ? 1 : 3) - (s.poison.length ? 1 : 0);
    spawn("hit", s.rps * 0.8 * s.hitRate, dt, ["users", "api", "cache"]);
    spawn("miss", s.rps * 0.8 * (1 - s.hitRate), dt, ["users", "api", "cache", "db"]);
    spawn("write", writes, dt, ["users", "api", "queue"]);
    spawn("job", s.queue > 1 ? running * 15 : writes, dt, ["queue", "workers"]);

    dots = dots.filter((d) => {
      let x: number, y: number;
      let alpha = 1;
      if (d.fall) {
        const p = d.fall;
        p.age += dt;
        p.vy += 900 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        alpha = 1 - p.age / 0.8;
        if (alpha <= 0) return false;
        ({ x, y } = p);
      } else {
        const a = at[d.route[d.leg]];
        const b = at[d.route[d.leg + 1]];
        d.along += (SPEED * dt) / Math.hypot(b.x - a.x, b.y - a.y);
        const k = Math.min(1, Math.max(0, d.along));
        x = a.x + (b.x - a.x) * k;
        y = a.y + (b.y - a.y) * k;
        if (d.along >= 1) {
          const node = d.route[++d.leg];
          d.along = 0;
          const full = node === "db" ? s.dbFull : node === "queue" && s.queueFull;
          if (full && Math.random() < 0.6)
            // starts at the top edge of the box, which would otherwise hide it
            d.fall = {
              x: x + (Math.random() - 0.5) * 60,
              y: y - 36,
              vx: (Math.random() - 0.5) * 320,
              vy: -120 - Math.random() * 140,
              age: 0,
            };
          else if (d.leg === d.route.length - 1) return false;
        }
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#fff";
      ctx.fillRect(x - 5, y - 5, 10, 10);
      ctx.strokeRect(x - 5, y - 5, 10, 10);
      return true;
    });
    ctx.globalAlpha = 1;
  };

  return { measure, draw };
}

export function Machine() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { sim, faults } = useSystem();

  useEffect(() => {
    if (!box.current || !canvas.current) return;
    const t = makeTraffic(box.current, canvas.current);
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    t.measure();
    const ro = new ResizeObserver(t.measure);
    ro.observe(box.current);
    const stop = onFrame(box.current, (s, f, dt) => t.draw(s, f, dt, !still.matches));
    return () => {
      ro.disconnect();
      stop();
    };
  }, []);

  const note: Partial<Record<Id, string>> = {
    users: `${Math.round(sim.rps)} req/s`,
    api: `${Math.round(sim.ms).toLocaleString("en-US")}ms`,
    cache: faults.cache ? "Dead" : `${Math.round(sim.hitRate * 100)}% hits`,
    workers: sim.poison.length ? "1 stuck retrying" : `${faults.workers ? 1 : 3} of 3 up`,
  };
  const load: Partial<Record<Id, number>> = {
    db: sim.dbBacklog / DB_LIMIT,
    queue: sim.queue / QUEUE_LIMIT,
  };

  return (
    <div>
      <div ref={box} className="relative h-[29rem] md:h-[24rem]">
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)]"
        />
        {NODES.map((n) => {
          const dead = n.id === "cache" && faults.cache;
          const fill = load[n.id];
          return (
            <div
              key={n.id}
              data-node={n.id}
              style={
                {
                  "--x": `${n.at[0]}%`,
                  "--y": `${n.at[1]}%`,
                  "--px": `${n.phone[0]}%`,
                  "--py": `${n.phone[1]}%`,
                } as React.CSSProperties
              }
              className={`absolute top-(--py) left-(--px) flex h-[4.5rem] w-32 -translate-1/2 flex-col justify-center border-2 border-ink px-3 md:top-(--y) md:left-(--x) md:w-[13%] md:min-w-32 ${
                dead ? "border-dashed bg-ground" : "bg-ink text-ground"
              }`}
            >
              <span className={`tight text-xl ${dead ? "line-through" : ""}`}>{n.label}</span>
              {note[n.id] ? <span className="text-sm tabular-nums">{note[n.id]}</span> : null}
              {fill !== undefined ? (
                <span className="mt-1.5 block h-2 border border-ground">
                  <span
                    className="block h-full origin-left bg-white"
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="mt-8 tabular-nums">
        {Math.round(sim.failing * 100)}% of requests refused, {sim.dead} dead letter
        {sim.dead === 1 ? "" : "s"}. A small simulation in your browser: the rates are
        made up, the failure modes are not.
      </p>
    </div>
  );
}

/* The same four failures in real work. The one the visitor has caused lights
   up, so breaking the toy leads to the evidence. */
export function RealWork() {
  const { faults, sim } = useSystem();
  const on = { ...faults, poison: sim.poison.length > 0 };
  return (
    <ul className="mt-10 grid border-2 border-ink sm:grid-cols-2 lg:grid-cols-4">
      {realWork.map((r) => (
        <li
          key={r.fault}
          className={`-mt-0.5 -ml-0.5 flex flex-col border-t-2 border-l-2 border-ink p-4 md:p-5 ${on[r.fault] ? "on-ink" : ""}`}
        >
          <h3 className="tight text-2xl">{r.when}</h3>
          <p className="mt-2 mb-4 leading-snug text-pretty">
            <span className="font-semibold">{r.where}.</span> {r.did}
          </p>
          <Link href={r.href} className="link mt-auto self-start font-semibold">
            {r.link}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* What went wrong, from the faults that were on during the outage */
function postmortem({ seconds, causes }: Outage) {
  const base = {
    outcome: `Down for ${secs(seconds)}`,
    resolution: `Down for ${secs(seconds)}, then fully recovered.`,
  };
  if (causes.cache && causes.workers)
    return {
      ...base,
      title: "You took the cache and the workers",
      impact:
        "Reads fell through to the database while jobs piled up in the queue. Both were left with more work than they could finish.",
      learning:
        "Two unrelated faults look like one outage from the outside. Fix the one refusing requests first, then drain the rest.",
    };
  if (causes.cache)
    return {
      ...base,
      title: "You killed the cache at peak traffic",
      impact: "Every read went straight to a database that had only ever seen one in ten of them.",
      learning:
        "A cache that hides how small the database is has become a dependency. Size for the day it is empty, or shed load before the database has to.",
    };
  return {
    ...base,
    title: "You buried the workers",
    impact:
      "Jobs arrived faster than the workers left could finish them, until the queue was full and new writes were refused.",
    learning:
      "A queue buys time, not capacity. Alert on how fast it grows, not on whether it is full.",
  };
}

export function YourIncident({ number }: { number: number }) {
  const { outage } = useSystem();
  if (!outage) return null;
  return (
    <IncidentRow id="your-incident" open number={number} incident={postmortem(outage)}>
      <a href="#top" className="link">
        Break it again
      </a>
    </IncidentRow>
  );
}

/* The leaderboard fix, to scale and in real time: both bars fill at the same
   speed, so the new one is a sliver that is done at once. */
export function Race({ beforeMs, afterMs }: { beforeMs: number; afterMs: number }) {
  const [run, setRun] = useState(0);
  return (
    <div className="grid gap-6">
      {[
        { label: "Before", ms: beforeMs, text: "4.5s" },
        { label: "After", ms: afterMs, text: "50ms" },
      ].map((r) => (
        <div key={r.label} className="grid grid-cols-[4rem_1fr] items-center gap-4 md:grid-cols-[8rem_1fr_9rem]">
          <span className="tight text-xl md:text-3xl">{r.label}</span>
          <span className="block h-14 border-2 border-ink md:h-20">
            <span
              key={run}
              className="block h-full origin-left bg-ink"
              style={{
                width: `${(r.ms / beforeMs) * 100}%`,
                animation: run ? `fill ${r.ms}ms linear both` : undefined,
              }}
            />
          </span>
          <span className="display text-3xl max-md:col-start-2 md:text-right md:text-4xl">{r.text}</span>
        </div>
      ))}
      <button type="button" onClick={() => setRun(run + 1)} className="btn btn-solid justify-self-start">
        Load it both ways
      </button>
    </div>
  );
}
