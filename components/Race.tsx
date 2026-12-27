"use client";

import { useState } from "react";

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
