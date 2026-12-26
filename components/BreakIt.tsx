"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { IncidentRow } from "@/components/IncidentRow";
import {
  addPoison,
  DB_LIMIT,
  newSim,
  NO_FAULTS,
  QUEUE_LIMIT,
  statusOf,
  step,
  type Faults,
  type Sim,
} from "@/lib/sim";

/* The last outage the visitor caused. BreakIt writes it, the incident list
   further down the page reads it. */
interface Outage {
  seconds: number;
  causes: Faults;
}
let outage: Outage | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
const file = (o: Outage) => {
  outage = o;
  listeners.forEach((fn) => fn());
};
const useOutage = () =>
  useSyncExternalStore(
    subscribe,
    () => outage,
    () => null,
  );
const secs = (n: number) => {
  const s = Math.max(1, Math.round(n));
  return `${s} second${s === 1 ? "" : "s"}`;
};

type Id = "users" | "api" | "cache" | "db" | "queue" | "workers";

/* Centres in percent: left to right on wide screens, top down on phones */
const NODES: { id: Id; label: string; at: number[]; phone: number[] }[] = [
  { id: "users", label: "Users", at: [8, 50], phone: [50, 7] },
  { id: "api", label: "API", at: [32, 50], phone: [50, 31] },
  { id: "cache", label: "Cache", at: [60, 20], phone: [23, 59] },
  { id: "db", label: "Database", at: [91, 20], phone: [23, 90] },
  { id: "queue", label: "Queue", at: [60, 80], phone: [77, 59] },
  { id: "workers", label: "Workers", at: [91, 80], phone: [77, 90] },
];
const EDGES: [Id, Id][] = [
  ["users", "api"],
  ["api", "cache"],
  ["cache", "db"],
  ["api", "queue"],
  ["queue", "workers"],
];

const FAULTS: { key: keyof Faults; label: string }[] = [
  { key: "spike", label: "Spike the traffic" },
  { key: "cache", label: "Kill the cache" },
  { key: "workers", label: "Kill two workers" },
];

/* One dot on screen stands for this many requests */
const PER_DOT = 4;
const SPEED = 300;
/* The canvas reaches this far past the diagram (the -inset-5 below), so
   falling dots are not cut off at its edge */
const BLEED = 20;
const INK = "#161513";
const PAPER = "#f4f2ee";
const ORANGE = "#ec5a24";

interface Dot {
  route: Id[];
  leg: number;
  along: number;
  poison?: boolean;
  /** set once refused: the dot drops out of the system */
  fall?: { x: number; y: number; vx: number; vy: number; age: number };
}

/* Draws the wires and the traffic on them. Decoration over the model: the
   numbers and meters come from the sim, never from counting dots. */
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
    for (; due[kind] >= 1; due[kind]--) dots.push({ route, leg: 0, along: -Math.random() * 0.4 });
  };

  const poison = () =>
    dots.push({
      route: ["users", "api", "queue", "workers"],
      leg: 0,
      along: 0,
      poison: true,
    });

  const draw = (s: Sim, f: Faults, dt: number, moving: boolean) => {
    const down = s.downAt !== null;
    ctx.clearRect(-BLEED, -BLEED, width + BLEED * 2, height + BLEED * 2);
    ctx.strokeStyle = down ? "rgb(22 21 19 / 0.4)" : "rgb(22 21 19 / 0.18)";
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
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        d.along += (SPEED * dt) / length;
        const k = Math.min(1, Math.max(0, d.along));
        x = a.x + (b.x - a.x) * k;
        y = a.y + (b.y - a.y) * k;
        if (d.along >= 1) {
          const node = d.route[++d.leg];
          d.along = 0;
          const full = node === "db" ? s.dbFull : node === "queue" && s.queueFull;
          if (full && !d.poison && Math.random() < 0.6)
            // starts at the top edge of the box, which would otherwise hide it
            d.fall = {
              x: x + (Math.random() - 0.5) * 60,
              y: y - 32,
              vx: (Math.random() - 0.5) * 320,
              vy: -120 - Math.random() * 140,
              age: 0,
            };
          else if (d.leg === d.route.length - 1) return false;
        }
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = d.fall || d.poison ? (down ? PAPER : ORANGE) : INK;
      ctx.beginPath();
      ctx.arc(x, y, d.poison ? 7 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });
    ctx.globalAlpha = 1;
  };

  return { measure, draw, poison };
}

const COPY = {
  quiet: ["All quiet.", "Nobody is thinking about this system. That is the job."],
  holding: ["Still holding.", "It is built to survive one bad thing. Add another."],
  straining: ["Straining.", "Work is arriving faster than it gets done. Give it a moment."],
  down: ["It's down.", "Requests are being refused. Fix it and watch the backlog drain."],
  recovering: ["Recovering.", "The fault is gone. The backlog is not."],
} as const;

export function BreakIt() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim>(newSim());
  const live = useRef<Faults>(NO_FAULTS);
  const traffic = useRef<ReturnType<typeof makeTraffic> | null>(null);
  const [view, setView] = useState<Sim>(newSim);
  const [faults, setFaults] = useState<Faults>(NO_FAULTS);

  const change = (next: Faults) => {
    live.current = next;
    setFaults(next);
  };

  useEffect(() => {
    if (!box.current || !canvas.current) return;
    const t = makeTraffic(box.current, canvas.current);
    traffic.current = t;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let causes = NO_FAULTS;
    let frame = 0;
    let last = 0;
    let shown = 0;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const before = sim.current;
      const s = step(before, live.current, dt);
      sim.current = s;

      if (s.downAt !== null) {
        const f = live.current;
        const c = before.downAt === null ? NO_FAULTS : causes;
        causes = {
          spike: c.spike || f.spike,
          cache: c.cache || f.cache,
          workers: c.workers || f.workers,
        };
      } else if (before.downAt !== null && s.lastOutage !== null) {
        file({ seconds: s.lastOutage, causes });
      }

      t.draw(s, live.current, dt, !still.matches);
      if (now - shown > 100) {
        shown = now;
        setView(s);
      }
    };

    const ro = new ResizeObserver(t.measure);
    ro.observe(box.current);
    t.measure();
    // runs only while it is on screen
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (!e.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    io.observe(box.current);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const status = statusOf(view, faults);
  const down = view.downAt !== null;
  const broken = faults.spike || faults.cache || faults.workers;
  const [headline, detail] =
    status === "recovered"
      ? ["Back up.", `Down for ${secs(view.lastOutage ?? 0)}. That one is yours.`]
      : status === "holding" && faults.cache && faults.workers
        ? ["Still holding.", "Quiet hours hide a lot. Now try it with traffic."]
        : COPY[status];

  const working = faults.workers ? 1 : 3;
  const note: Partial<Record<Id, string>> = {
    users: `${Math.round(view.rps)} req/s`,
    cache: faults.cache ? "Dead" : `${Math.round(view.hitRate * 100)}% hits`,
    workers: view.poison.length ? "1 stuck retrying" : `${working} of 3 up`,
  };
  const load: Partial<Record<Id, number>> = {
    db: view.dbBacklog / DB_LIMIT,
    queue: view.queue / QUEUE_LIMIT,
  };
  const button =
    "press rounded-full border px-4 py-3 text-sm font-medium border-ink/25 md:px-5 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper";

  return (
    <div
      className={`mt-12 flex flex-col rounded-[2rem] p-5 transition-colors duration-300 md:mt-16 md:p-8 ${down ? "bg-orange" : "bg-white"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
        <div role="status" className="min-h-[8.5rem] sm:min-h-0">
          <p className="display text-[clamp(2.5rem,5vw,4.5rem)]">{headline}</p>
          <p className="mt-3 max-w-[44ch] text-lg leading-snug">
            {detail}{" "}
            {status === "recovered" ? (
              <a
                href="#your-incident"
                className="underline decoration-orange decoration-2 underline-offset-4"
              >
                Read the postmortem
              </a>
            ) : null}
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-6 gap-y-3 tabular-nums md:gap-x-8">
          {[
            ["Response", `${Math.round(view.ms).toLocaleString("en-US")}ms`],
            ["Refused", `${Math.round(view.failing * 100)}%`],
            ["Dead letters", view.dead],
          ].map(([k, v]) => (
            <div key={k} className="min-w-[4.5rem]">
              <dt className="label whitespace-nowrap">{k}</dt>
              <dd className="mt-1 text-2xl font-semibold tracking-[-0.035em]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div ref={box} className="relative my-8 h-[27rem] max-md:order-1 max-md:mb-0 md:my-10 md:h-80">
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)]" />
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
              className={`absolute top-(--py) left-(--px) flex h-16 w-28 -translate-1/2 flex-col justify-center rounded-2xl border px-4 transition-colors duration-300 md:top-(--y) md:left-(--x) md:w-36 ${
                dead
                  ? `border-dashed border-ink ${down ? "bg-orange" : "bg-white"}`
                  : "border-ink bg-ink text-paper"
              }`}
            >
              <span className={`font-medium ${dead ? "line-through" : ""}`}>{n.label}</span>
              {note[n.id] ? (
                <span className="text-xs tabular-nums opacity-75">{note[n.id]}</span>
              ) : null}
              {fill !== undefined ? (
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-paper/20">
                  <span
                    className="block h-full origin-left bg-orange"
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* above the diagram on phones, so the headline stays in view */}
      <div className="flex flex-wrap gap-2 max-md:mt-6">
        {FAULTS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={faults[key]}
            onClick={() => change({ ...faults, [key]: !faults[key] })}
            className={button}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            sim.current = addPoison(sim.current);
            traffic.current?.poison();
          }}
          className={button}
        >
          Send a poison job
        </button>
        <button
          type="button"
          disabled={!broken}
          onClick={() => change(NO_FAULTS)}
          className="press rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper disabled:opacity-30 md:ml-auto"
        >
          Fix everything
        </button>
      </div>
      <p className={`mt-5 text-sm max-md:order-2 ${down ? "" : "text-soft"}`}>
        A small simulation running in your browser. The rates are made up, the
        failure modes are not.
      </p>
    </div>
  );
}

/* What went wrong, from the faults that were on during the outage */
function postmortem({ seconds, causes }: Outage) {
  const base = {
    severity: "high" as const,
    resolution: `Down for ${secs(seconds)}, then fully recovered.`,
  };
  if (causes.cache && causes.workers)
    return {
      ...base,
      title: "You took the cache and the workers",
      impact:
        "Reads fell through to the database while jobs piled up in the queue. Both ran out of room.",
      learning:
        "Two unrelated faults look like one outage from the outside. Fix the one refusing requests first, then drain the rest.",
    };
  if (causes.cache)
    return {
      ...base,
      title: "You killed the cache at peak traffic",
      impact:
        "Every read went straight to a database that had only ever seen one in ten of them.",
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
  const o = useOutage();
  if (!o) return null;
  return (
    <IncidentRow id="your-incident" open number={number} incident={postmortem(o)}>
      <a
        href="#break"
        className="label inline-block underline decoration-orange underline-offset-4 hover:text-orange"
      >
        Break it again
      </a>
    </IncidentRow>
  );
}
