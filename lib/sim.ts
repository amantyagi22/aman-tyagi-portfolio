/* The system behind "Go on, break it": users, an API, a cache in front of a
   database, a queue in front of workers. A small fluid model, not a script:
   outages come from work arriving faster than it can be served. The rates are
   illustrative, not measurements from a real system. */

export interface Faults {
  spike: boolean;
  cache: boolean;
  workers: boolean;
}
export const NO_FAULTS: Faults = { spike: false, cache: false, workers: false };

const BASE_RPS = 40;
const SPIKE_RPS = 200;
const READS = 0.8;
const WARM_HIT_RATE = 0.9;
const DB_RPS = 60;
export const DB_LIMIT = 180;
const WORKER_RPS = 15;
export const QUEUE_LIMIT = 300;
const POISON_SECONDS = 2.4; // three attempts at 0.8s each
const MAX_POISON = 5;

export interface Sim {
  t: number;
  rps: number;
  hitRate: number;
  /** reads waiting on the database */
  dbBacklog: number;
  /** jobs waiting on a worker */
  queue: number;
  /** seconds of retrying left, one entry per poison job */
  poison: number[];
  dead: number;
  /** share of requests refused, smoothed */
  failing: number;
  dbFull: boolean;
  queueFull: boolean;
  /** mean response time of the requests that were served */
  ms: number;
  downAt: number | null;
  /** length of the last outage, once it is over */
  lastOutage: number | null;
}

export const newSim = (): Sim => ({
  t: 0,
  rps: BASE_RPS,
  hitRate: WARM_HIT_RATE,
  dbBacklog: 0,
  queue: 0,
  poison: [],
  dead: 0,
  failing: 0,
  dbFull: false,
  queueFull: false,
  ms: 10,
  downAt: null,
  lastOutage: null,
});

export function addPoison(s: Sim): Sim {
  return s.poison.length >= MAX_POISON
    ? s
    : { ...s, poison: [...s.poison, POISON_SECONDS] };
}

/** Move `value` towards `target`, covering most of the way in `seconds`. */
const ease = (value: number, target: number, dt: number, seconds: number) =>
  value + (target - value) * Math.min(1, (dt / seconds) * 3);

/** Add `arriving`, serve up to `capacity`, refuse what no longer fits. */
function serve(backlog: number, arriving: number, capacity: number, limit: number) {
  const left = Math.max(0, backlog + arriving - capacity);
  return { backlog: Math.min(left, limit), refused: Math.max(0, left - limit) };
}

export function step(s: Sim, f: Faults, dt: number): Sim {
  if (dt <= 0) return s;
  const t = s.t + dt;
  const rps = ease(s.rps, f.spike ? SPIKE_RPS : BASE_RPS, dt, 1.5);
  // a lost cache is lost at once; a restored one has to warm up
  const hitRate = f.cache ? 0 : ease(s.hitRate, WARM_HIT_RATE, dt, 2);

  const reads = rps * READS * dt;
  const writes = rps * (1 - READS) * dt;
  const db = serve(s.dbBacklog, reads * (1 - hitRate), DB_RPS * dt, DB_LIMIT);

  // the first poison job ties up one worker until its retries run out
  const [head, ...rest] = s.poison;
  const retrying = head !== undefined;
  const poison = !retrying ? [] : head > dt ? [head - dt, ...rest] : rest;
  const dead = s.dead + (s.poison.length - poison.length);
  const workers = (f.workers ? 1 : 3) - (retrying ? 1 : 0);
  const jobs = serve(s.queue, writes, workers * WORKER_RPS * dt, QUEUE_LIMIT);

  const failing = ease(
    s.failing,
    (db.refused + jobs.refused) / (reads + writes),
    dt,
    0.6,
  );
  const wait = (db.backlog / DB_RPS) * 1000;
  const ms = READS * (4 + (1 - hitRate) * (20 + wait)) + (1 - READS) * 12;

  let { downAt, lastOutage } = s;
  if (downAt === null && failing >= 0.1) {
    downAt = t;
    lastOutage = null;
  } else if (downAt !== null && failing < 0.01 && ms < 60 && jobs.backlog < 20) {
    lastOutage = t - downAt;
    downAt = null;
  }

  return {
    t,
    rps,
    hitRate,
    dbBacklog: db.backlog,
    queue: jobs.backlog,
    poison,
    dead,
    failing,
    dbFull: db.refused > 0,
    queueFull: jobs.refused > 0,
    ms,
    downAt,
    lastOutage,
  };
}

export type Status = "quiet" | "holding" | "straining" | "down" | "recovering" | "recovered";

export function statusOf(s: Sim, f: Faults): Status {
  const broken = f.spike || f.cache || f.workers;
  if (s.downAt !== null) return !broken && s.failing < 0.1 ? "recovering" : "down";
  if (s.ms > 200 || s.queue > 40) return broken ? "straining" : "recovering";
  if (broken) return "holding";
  return s.lastOutage !== null ? "recovered" : "quiet";
}
