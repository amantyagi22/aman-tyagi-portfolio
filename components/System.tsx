"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IncidentRow } from "@/components/IncidentRow";
import { realWork } from "@/lib/data";
import { DB_LIMIT, QUEUE_LIMIT, type Faults } from "@/lib/sim";
import {
  fixEverything,
  onFrame,
  peek,
  secs,
  sendPoison,
  toggle,
  useSystem,
  type Outage,
  type Snapshot,
} from "@/lib/system";

const COPY = {
  quiet: ["All quiet.", "Each column is one moment of traffic. Go on, break it."],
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

/* The grid: one row per part of the system, one column per moment. */
const ROWS = ["Traffic", "API", "Cache", "Database", "Queue", "Workers"];
const COLS = 32;
const EVERY = 450; // ms per column

/* a fixed wobble, so calm is not one flat colour and the server agrees */
const wobble = (n: number) => ((n * 7919 + ((n * n) % 97) * 31) % 10) / 10;

/* 1 to 4 is healthy, by how busy; 5 is straining; 6 is failing */
function column({ sim, faults }: Snapshot, n: number): number[] {
  const calm = (row: number) => 1 + Math.floor(wobble(n * 6 + row) * 2.4);
  const backlog = (part: number, row: number) => (part > 0.85 ? 6 : part > 0.12 ? 5 : calm(row));
  return [
    Math.min(4, calm(0) + Math.round((sim.rps - 40) / 70)),
    sim.failing > 0.1 ? 6 : sim.ms > 200 ? 5 : calm(1),
    faults.cache ? 6 : sim.hitRate < 0.7 ? 5 : calm(2),
    backlog(sim.dbBacklog / DB_LIMIT, 3),
    backlog(sim.queue / QUEUE_LIMIT, 4),
    faults.workers || sim.poison.length > 0 ? 5 : calm(5),
  ];
}

const START = Array.from({ length: COLS }, (_, i) => ({ n: i, v: column(peek(), i) }));

function LiveGrid() {
  const box = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(START);
  const { sim } = useSystem();
  useEffect(() => {
    let next = 0;
    return onFrame(box.current!, () => {
      const now = performance.now();
      if (now < next) return;
      next = now + EVERY;
      setCols((c) => {
        const n = c[c.length - 1].n + 1;
        return [...c.slice(1), { n, v: column(peek(), n) }];
      });
    });
  }, []);
  return (
    <div ref={box} className="card p-4">
      <div className="mb-2 flex justify-between pl-16 text-xs text-mute">
        <span>{Math.round((COLS * EVERY) / 1000)} seconds ago</span>
        <span>Now</span>
      </div>
      <div aria-hidden="true" className="grid gap-[3px]">
        {ROWS.map((label, r) => (
          <div key={label} className="flex items-center">
            <span className="w-16 shrink-0 text-xs text-mute">{label}</span>
            <div className="grid flex-1 grid-cols-[repeat(32,minmax(0,1fr))] gap-[2px] sm:gap-[3px]">
              {cols.map((c) => (
                <span key={c.n} data-v={c.v[r]} className="cell aspect-square" />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-mute tabular-nums">
        <span>
          <b className="font-semibold text-ink">{Math.round(sim.rps)}</b> requests a second,{" "}
          <b className="font-semibold text-ink">{Math.round(sim.ms).toLocaleString("en-US")}ms</b>,{" "}
          <b className="font-semibold text-ink">{Math.round(sim.failing * 100)}%</b> refused
        </span>
        <span className="flex items-center gap-1">
          Calm
          {[1, 2, 3, 4, 5, 6].map((v) => (
            <span key={v} data-v={v} className="cell ml-0.5 size-2.5" />
          ))}
          <span className="ml-0.5">Down</span>
        </span>
      </div>
    </div>
  );
}

/* The real job behind whatever the visitor just broke */
function RealWork() {
  const { faults, sim } = useSystem();
  const hit =
    realWork.find(
      (r) => r.fault === (sim.poison.length ? "poison" : faults.workers ? "workers" : faults.spike && !faults.cache ? "spike" : "cache"),
    ) ?? realWork[0];
  return (
    <div key={hit.fault} className="pop mt-3 rounded-[14px] bg-soft px-4 py-3">
      <p>
        <b className="font-semibold text-ink">{hit.when}. Same kind of problem, real job: {hit.where}.</b> {hit.did}{" "}
        <Link href={hit.href} className="link">
          {hit.link}
        </Link>
      </p>
    </div>
  );
}

export function LiveSystem() {
  const snap = useSystem();
  const { faults, status } = snap;
  const broken = faults.spike || faults.cache || faults.workers;
  const [headline, detail] = copyFor(snap);
  return (
    <>
      <div role="status" className="mb-4 min-h-[3em] sm:min-h-0">
        <b className={`font-semibold ${status === "down" ? "text-red" : "text-ink"}`}>{headline}</b> {detail}{" "}
        {status === "recovered" ? (
          <a href="#your-incident" className="link">
            Read the postmortem
          </a>
        ) : null}
      </div>
      <LiveGrid />
      <div className="mt-4 flex flex-wrap gap-2">
        {FAULTS.map(({ key, label }) => (
          <button key={key} type="button" aria-pressed={faults[key]} onClick={() => toggle(key)} className="btn">
            {label}
          </button>
        ))}
        <button type="button" onClick={sendPoison} className="btn">
          Send a bad job
        </button>
        {broken ? (
          <button type="button" onClick={fixEverything} className="btn btn-solid">
            Fix everything
          </button>
        ) : null}
      </div>
      <RealWork />
      <p className="mt-3 text-xs text-mute">
        A small simulation in your browser: the rates are made up, the failure modes are not.
      </p>
    </>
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
      <a href="#live" className="link">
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
    <div className="card p-4">
      <div className="grid gap-3">
        {[
          { label: "Before", ms: beforeMs, text: "4.5s", tone: "bg-[#de4534]" },
          { label: "After", ms: afterMs, text: "50ms", tone: "bg-[#0fa968]" },
        ].map((r) => (
          <div key={r.label} className="grid grid-cols-[3.5rem_1fr_3.25rem] items-center gap-2">
            <span className="text-sm text-mute">{r.label}</span>
            <span className="block h-8 overflow-hidden rounded-lg bg-soft">
              <span
                key={run}
                className={`block h-full origin-left ${r.tone}`}
                style={{
                  width: `${(r.ms / beforeMs) * 100}%`,
                  animation: run ? `fill ${r.ms}ms linear both` : undefined,
                }}
              />
            </span>
            <span className="text-right font-semibold text-ink tabular-nums">{r.text}</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRun(run + 1)} className="btn mt-4">
        Load it both ways
      </button>
    </div>
  );
}
