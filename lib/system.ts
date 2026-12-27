import { useSyncExternalStore } from "react";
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
  type Status,
} from "@/lib/sim";

/* The one running system behind the whole site. The weather in the banner, the
   live grid and the incident list all read from it, and it survives moving
   between pages. */

export interface Outage {
  seconds: number;
  causes: Faults;
}
export interface Snapshot {
  sim: Sim;
  faults: Faults;
  status: Status;
  outage: Outage | null;
  /** something on screen is drawing the system right now */
  watched: boolean;
}
type Frame = (sim: Sim, faults: Faults, dt: number) => void;

const START: Snapshot = {
  sim: newSim(),
  faults: NO_FAULTS,
  status: "quiet",
  outage: null,
  watched: true,
};
let now = START;
let causes = NO_FAULTS;
let raf = 0;
let last = 0;
let told = 0;
const listeners = new Set<() => void>();
const frames = new Set<Frame>();

export const loadOf = (s: Sim) =>
  Math.min(1, Math.max(s.dbBacklog / DB_LIMIT, s.queue / QUEUE_LIMIT));

const HEALTH: Record<Status, string> = {
  quiet: "ok",
  holding: "ok",
  recovered: "ok",
  straining: "strain",
  recovering: "strain",
  down: "down",
};

function publish() {
  const status = statusOf(now.sim, now.faults);
  now = { ...now, status, watched: frames.size > 0 };
  document.documentElement.dataset.health = HEALTH[status];
  listeners.forEach((fn) => fn());
}

function tick(t: number) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  const before = now.sim;
  const { faults } = now;
  const sim = step(before, faults, dt);
  now = { ...now, sim };

  if (sim.downAt !== null) {
    const c = before.downAt === null ? NO_FAULTS : causes;
    causes = {
      spike: c.spike || faults.spike,
      cache: c.cache || faults.cache,
      workers: c.workers || faults.workers,
    };
  } else if (before.downAt !== null && sim.lastOutage !== null) {
    now = { ...now, outage: { seconds: sim.lastOutage, causes } };
  }

  frames.forEach((fn) => fn(sim, faults, dt));
  if (t - told > 100) {
    told = t;
    publish();
  }
  // nobody watching and nothing wrong: stop
  const busy =
    faults.spike || faults.cache || faults.workers || sim.downAt !== null || loadOf(sim) > 0.01;
  raf = frames.size || busy ? requestAnimationFrame(tick) : 0;
}

function wake() {
  publish();
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

export function toggle(key: keyof Faults) {
  now = { ...now, faults: { ...now.faults, [key]: !now.faults[key] } };
  wake();
}
export function fixEverything() {
  now = { ...now, faults: NO_FAULTS };
  wake();
}
/** The switch in the top bar: an outage on, everything fixed off. */
export function setStorm(on: boolean) {
  now = { ...now, faults: on ? { spike: true, cache: true, workers: false } : NO_FAULTS };
  wake();
}
/** The current state, for code that draws outside React. */
export const peek = () => now;

export function sendPoison() {
  now = { ...now, sim: addPoison(now.sim) };
  wake();
}

/** Run `fn` every frame while `el` is on screen. Returns the cleanup. */
export function onFrame(el: Element, fn: Frame) {
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) frames.add(fn);
    else frames.delete(fn);
    wake();
  });
  io.observe(el);
  return () => {
    io.disconnect();
    frames.delete(fn);
  };
}

export const useSystem = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    () => now,
    () => START,
  );

export const secs = (n: number) => {
  const s = Math.max(1, Math.round(n));
  return `${s} second${s === 1 ? "" : "s"}`;
};
