"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { chapters, type Chapter, type WorkItem } from "@/lib/data";

/* The career as a git log. Roles sit on main; the work worth opening branches
   off its role and merges back into the one before it. */
const ROW = 46;
const MAIN = "#3b82f6";
const BRANCH = ["#f59e0b", "#ec4568", "#10b981"];
const TILE: Record<string, string> = { Delightree: "#0f7a55", Playo: "#d8402f", "Teal India": "#0e7490" };

/* the two or three jobs per role that get their own commit */
const PICKS = ["Launch-risk agent", "Multi-tenant RAG engine", "Dense-ranking leaderboard", "Chat migration", "Legal document-extraction framework"];
const MORE: Record<string, { href: string; label: string }> = {
  "Dense-ranking leaderboard": { href: "/#fast", label: "Feel the difference" },
  "Chat migration": { href: "/#incidents", label: "How it was done" },
};

interface Commit {
  chapter: Chapter;
  item?: WorkItem;
  color: string;
}
const commits: Commit[] = chapters.flatMap((chapter, c) => [
  { chapter, color: MAIN },
  ...chapter.items
    .filter((i) => PICKS.includes(i.title))
    .map((item) => ({ chapter, item, color: BRANCH[c % BRANCH.length] })),
]);

const years = (d: string) => d.replace(/\d{2}\.(\d{4})/g, "$1").replace("present", "now");
const y = (row: number) => row * ROW + ROW / 2;
const X = 14;
const BX = 32;
const end = commits.length; // the first jobs, below the last role

function Graph({ on }: { on: number }) {
  const mains = [...commits.flatMap((c, i) => (c.item ? [] : [i])), end];
  return (
    <svg aria-hidden="true" width="46" height={(end + 1) * ROW} className="absolute top-0 left-0">
      <path d={`M${X} ${y(0)}V${y(end)}`} stroke={MAIN} strokeWidth="2" />
      {mains.slice(0, -1).map((m, i) => {
        const next = mains[i + 1];
        if (next === m + 1) return null;
        return (
          <path
            key={m}
            d={`M${X} ${y(m)}C${X} ${y(m) + 24} ${BX} ${y(m + 1) - 24} ${BX} ${y(m + 1)}V${y(next - 1)}C${BX} ${y(next - 1) + 24} ${X} ${y(next) - 24} ${X} ${y(next)}`}
            fill="none"
            stroke={commits[m + 1].color}
            strokeWidth="2"
          />
        );
      })}
      <circle cx={commits[on].item ? BX : X} cy={y(on)} r="8.500" fill={commits[on].color} opacity="0.28" />
      {[...commits, { item: undefined, color: MAIN }].map((c, i) => (
        <circle key={i} cx={c.item ? BX : X} cy={y(i)} r="4.500" fill={c.color} stroke="var(--panel)" strokeWidth="1.500" />
      ))}
    </svg>
  );
}

export function Experience() {
  const [on, setOn] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const { chapter, item, color } = commits[on];
  const link = item && (item.href ? { href: item.href, label: "Read the case study" } : MORE[item.title]);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-[minmax(0,1fr)_17rem]">
      <ol className="relative">
        <Graph on={on} />
        {commits.map((c, i) => (
          <li key={i} style={{ height: ROW }}>
            <button
              type="button"
              aria-pressed={on === i}
              onClick={() => {
                setOn(i);
                requestAnimationFrame(() => card.current?.scrollIntoView({ block: "nearest" }));
              }}
              className={`flex size-full flex-col justify-center rounded-[10px] pl-13 text-left leading-tight ${on === i ? "bg-ink/6" : "hover:bg-ink/4"}`}
            >
              <span className="w-full truncate font-medium text-ink">{c.item ? c.item.title : c.chapter.company}</span>
              <span className="text-xs text-mute">
                {c.item ? c.chapter.company : `${c.chapter.role} · ${years(c.chapter.dates)}`}
              </span>
            </button>
          </li>
        ))}
        <li style={{ height: ROW }} className="flex flex-col justify-center pl-13 leading-tight">
          <span className="font-medium text-ink">Where it started</span>
          <span className="text-xs text-mute">Duckcart and Recruit CRM · 2022</span>
        </li>
      </ol>
      <div ref={card} aria-live="polite" className="scroll-mt-16 scroll-mb-20 self-start rounded-[14px] bg-soft p-4 sm:sticky sm:top-16">
        <div key={on} className="pop">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-12 place-items-center rounded-xl text-xl font-semibold text-white"
              style={{ background: TILE[chapter.company] }}
            >
              {chapter.company[0]}
            </span>
            <div className="leading-snug">
              <p className="font-semibold text-ink">{item ? item.title : chapter.company}</p>
              <p className="text-xs text-mute">{item ? chapter.company : `${chapter.role}, ${chapter.location}`}</p>
            </div>
          </div>
          {item ? (
            <>
              <p className="mt-3">{item.description}</p>
              <p className="mt-2 font-medium text-ink first-letter:uppercase">{item.impact}.</p>
            </>
          ) : (
            <ul className="mt-3 space-y-2">
              {chapter.items.map((i) => (
                <li key={i.title} className="text-[0.8125rem] leading-snug">
                  <span className="font-medium text-ink">{i.title}.</span>{" "}
                  <span className="inline-block first-letter:uppercase">{i.impact}</span>
                </li>
              ))}
            </ul>
          )}
          {link ? (
            <Link href={link.href} className="link mt-3 inline-block font-medium">
              {link.label}
            </Link>
          ) : null}
          {item ? null : (
            <ul className="mt-3 flex flex-wrap gap-1">
              {chapter.tech.map((t) => (
                <li key={t} className="rounded-md bg-ink/7 px-1.5 py-0.5 text-xs">
                  {t}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 flex items-center justify-between text-xs text-mute">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full" style={{ background: color }} />
              <Icon name="branch" className="size-3" />
              {item ? chapter.company.toLowerCase().replace(" ", "-") : "main"}
            </span>
            {item ? years(chapter.dates) : chapter.duration}
          </p>
        </div>
      </div>
    </div>
  );
}
