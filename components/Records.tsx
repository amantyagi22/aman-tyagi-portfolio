"use client";

import { useEffect, useRef, useState } from "react";
import { Geo, type Draw } from "@/components/Geo";
import { CREST, MARK } from "@/components/Glyph";

/* The scenes shown on the bead screens. Each acts out what the real system
   does; the shops, tenants and documents are made up, and the page says so. */

const now = () => performance.now() / 1000;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const RED = "#ff2a2a";

function useTimers() {
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return {
    after: (ms: number, fn: () => void) => void ids.current.push(setTimeout(fn, ms)),
    clear: () => {
      ids.current.forEach(clearTimeout);
      ids.current = [];
    },
  };
}

/* The cover: Aman's portrait in relief, giving way to his mark and back */
export function Relief() {
  const img = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    const i = new Image();
    i.src = "/aman.webp";
    i.decode().then(() => (img.current = i), () => {});
  }, []);
  const draw: Draw = (c, w, h, t, still) => {
    if ((still || t % 13 < 9) && img.current) {
      c.drawImage(img.current, (w - h) / 2, 0, h, h);
      // steel only: take the colour out, so skin is not read as gold or red
      c.globalCompositeOperation = "saturation";
      c.fillStyle = "#808080";
      return c.fillRect((w - h) / 2, 0, h, h);
    }
    c.translate(w / 2 - h * 0.43, h * 0.07);
    c.scale((h * 0.86) / 100, (h * 0.86) / 100);
    c.lineWidth = 7;
    c.lineJoin = c.lineCap = "round";
    c.strokeStyle = "#fff";
    c.stroke(new Path2D(CREST));
    c.strokeStyle = RED;
    c.stroke(new Path2D(MARK));
  };
  return <Geo draw={draw} cols={96} rows={54} label="Aman Tyagi's portrait, raised out of a field of metal beads" />;
}

/* 1. The signal: twelve sites, one of which is going to open late */
const SITES = [9, 13, 7, 11, 15, 8, 12, 10, 14, 7, 11, 9];
const LATE = 7;

export function Signal() {
  const [start, setStart] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const { after, clear } = useTimers();
  const go = () => {
    clear();
    setDone(false);
    setStart(now());
    after(2200, () => setDone(true));
  };
  const draw: Draw = (c, w, h, t) => {
    const p = start === null ? -1 : (t - start) / 2.2;
    SITES.forEach((tall, i) => {
      const x = 3 + i * 6.7;
      c.fillStyle = i === LATE && p >= 1 ? RED : p * w > x ? "#b4b4b4" : "#5a5a5a";
      c.fillRect(x, 23 - tall, 4.4, tall);
    });
    c.fillStyle = "#333";
    c.fillRect(0, 23, w, 1.2);
    if (p >= 0 && p < 1) {
      c.fillStyle = "#fff";
      c.fillRect(p * w, 0, 1.4, h);
    }
    if (p >= 1) {
      const r = ((t - start!) * 6) % 13;
      c.strokeStyle = `rgba(255,42,42,${1 - r / 13})`;
      c.lineWidth = 1.3;
      c.beginPath();
      c.arc(3 + LATE * 6.7 + 2.2, 23 - SITES[LATE], r, Math.PI, 0);
      c.stroke();
    }
  };
  const busy = start !== null && !done;
  return (
    <div>
      <div className="screen">
        <Geo draw={draw} cols={84} rows={28} label="Twelve store sites in a row. After the scan, one is marked in red." />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={go} disabled={busy} className="btn btn-cape">
          {done ? "Scan again" : "Run tonight's scan"}
        </button>
        <p role="status" className="min-h-[3.2em] flex-1 basis-60 text-steel">
          {done
            ? "That one is going to open late. Here is what's blocking it, worst first, and a message ready to send."
            : busy
              ? "Scoring every opening..."
              : "Twelve stores are getting ready to open. One is in trouble, and nobody has noticed."}
        </p>
      </div>
    </div>
  );
}

/* 2. Four worlds: a question never leaves the chamber it was asked in */
const WORLDS = [
  { name: "Bakery", answer: "Ovens on, trays out, till counted." },
  { name: "Gym", answer: "Lights on, mats wiped, lockers open." },
  { name: "Pizzeria", answer: "Dough out, oven hot, tables set." },
  { name: "Salon", answer: "Chairs clean, towels warm, bookings up." },
];

export function Worlds() {
  const [world, setWorld] = useState(0);
  const [known, setKnown] = useState(true);
  const [start, setStart] = useState(0);
  const ask = (w: number, k: boolean) => {
    setWorld(w);
    setKnown(k);
    setStart(now());
  };
  const draw: Draw = (c, w, h, t) => {
    const cw = w / 4;
    const p = clamp((t - start) / 1.2);
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++) {
        c.fillStyle = i !== world ? "#383838" : known && p > 0.45 + k * 0.15 ? "#fff" : "#777";
        c.fillRect(i * cw + 3.5 + k * 5.2, 4 + (k % 2) * 3, 3.4, 4.4);
      }
    c.fillStyle = "#d0d0d0";
    for (let i = 1; i < 4; i++) c.fillRect(i * cw - 0.7, 0, 1.4, h);
    const ox = world * cw + cw / 2;
    c.save();
    c.beginPath();
    c.rect(world * cw + 0.7, 0, cw - 1.4, h);
    c.clip();
    c.strokeStyle = known ? `rgba(255,180,60,${1 - p})` : `rgba(255,42,42,${1 - p})`;
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(ox, h - 5, p * 26, 0, 7);
    c.stroke();
    c.restore();
    c.fillStyle = "#fff";
    c.fillRect(ox - 1.5, h - 6.5, 3, 3);
  };
  const w = WORLDS[world];
  return (
    <div>
      <div className="screen">
        <Geo draw={draw} cols={84} rows={28} label={`Four walled chambers of documents. A question asked in the ${w.name.toLowerCase()} spreads only inside it.`} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Pick a company">
        {WORLDS.map((o, i) => (
          <button key={o.name} type="button" aria-pressed={i === world} onClick={() => ask(i, known)} className="btn">
            {o.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col items-start gap-2">
          {[true, false].map((k) => (
            <button key={String(k)} type="button" aria-pressed={known === k} onClick={() => ask(world, k)} className="btn text-left tracking-normal normal-case">
              {k ? "What do we check before opening?" : "Who won the match last night?"}
            </button>
          ))}
        </div>
        <p role="status" className="border-l-2 border-sun pl-4">
          {known ? (
            <>
              {w.answer} <span className="block text-sm text-sun">Source: {w.name}, opening checklist.</span>
            </>
          ) : (
            "I couldn't find that in your documents, so I won't guess."
          )}
        </p>
      </div>
    </div>
  );
}

/* 3. Mid-flight: 60 dots, 10,000 people each, carried across without stopping */
const seat = (i: number, side: number) => [(side ? 50 : 6) + (i % 10) * 2.8 + 1, 7 + Math.floor(i / 10) * 2.8];

export function Transfer() {
  const [start, setStart] = useState<number | null>(null);
  const [moved, setMoved] = useState(0);
  const { after, clear } = useTimers();
  const go = () => {
    clear();
    setMoved(0);
    setStart(now());
    for (let i = 1; i <= 60; i++) after(950 + i * 62, () => setMoved(i));
  };
  const draw: Draw = (c, _w, _h, t) => {
    c.lineWidth = 1;
    c.strokeStyle = "#555";
    c.strokeRect(4.5, 4.5, 30, 19);
    c.strokeStyle = RED;
    c.strokeRect(48.5, 4.5, 30, 19);
    c.fillStyle = "#fff";
    for (let i = 0; i < 60; i++) {
      const q = start === null ? 0 : clamp((t - start - 0.35 - ((i * 17) % 60) * 0.062) / 0.6);
      const e = q * q * (3 - 2 * q);
      const [ax, ay] = seat(i, 0);
      const [bx, by] = seat(i, 1);
      c.fillRect(ax + (bx - ax) * e - 0.6, ay + (by - ay) * e - Math.sin(e * Math.PI) * 5 - 0.6, 1.7, 1.7);
    }
  };
  const busy = start !== null && moved < 60;
  return (
    <div>
      <div className="screen">
        <Geo draw={draw} cols={84} rows={28} label="Sixty dots crossing from the old chat provider on the left to the new one on the right" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={go} disabled={busy} className="btn btn-cape">
          {moved === 60 ? "Do it again" : "Begin the transfer"}
        </button>
        <p className="flex-1 basis-60 text-steel">
          <span className="font-display text-xl text-frost tabular-nums">{(moved * 10000).toLocaleString("en-US")}</span> of 600,000 people across.
          Each dot is 10,000.
        </p>
      </div>
    </div>
  );
}

/* 4. The race: 4.5 seconds against 50 milliseconds, in real time */
export function Race() {
  const [start, setStart] = useState<number | null>(null);
  const [over, setOver] = useState(true);
  const { after, clear } = useTimers();
  const go = () => {
    clear();
    setOver(false);
    setStart(now());
    after(4500, () => setOver(true));
  };
  const draw: Draw = (c, _w, _h, t) => {
    const age = start === null ? -1 : t - start;
    [4.5, 0.05].forEach((secs, lane) => {
      const y = 6 + lane * 9;
      const x = 4 + (age < 0 ? 0 : clamp(age / secs)) * 72;
      c.fillStyle = "#444";
      c.fillRect(4, y, 74, 1);
      c.fillStyle = "#bbb";
      c.fillRect(78, y - 3, 1.2, 7);
      if (lane && age >= 0) {
        c.fillStyle = `rgba(255,180,60,${clamp(1 - (age - 0.05) / 1.6)})`;
        c.fillRect(4, y - 0.4, x - 4, 1.8);
      }
      c.fillStyle = lane ? RED : "#fff";
      c.fillRect(x - 1.5, y - 2, 3.4, 4.6);
    });
  };
  return (
    <div>
      <div className="screen">
        <Geo draw={draw} cols={84} rows={21} label="Two runners on two tracks: the old leaderboard above and the new one below" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={go} disabled={!over} className="btn btn-cape">
          {start === null ? "Race" : "Race again"}
        </button>
        <p className="text-steel">Top: before, 4.5 seconds. Bottom: after, 50 milliseconds.</p>
      </div>
    </div>
  );
}
