/* Small line icons, drawn for a 24 by 24 box. The GitHub mark is from Simple Icons (CC0). */
const LINES = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
  briefcase: "M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z",
  arrow: "M7 17 17 7M8 7h9v9",
  chevron: "m6 15 6-6 6 6",
  mail: "M3 6h18v12H3ZM3 7l9 6 9-6",
  linkedin: "M4 4h16v16H4ZM8 10.5V16M8 7.8v.2M11.5 16v-3a2.2 2.2 0 0 1 4.5 0v3M11.5 10.5V16",
  pause: "M9 6v12M15 6v12",
  play: "M8 5v14l11-7Z",
  pulse: "M3 12h4l3-8 4 16 3-8h4",
  doc: "M7 3h7l5 5v13H7ZM14 3v5h5M10 13h6M10 17h6",
  terminal: "M4 5h16v14H4ZM8 10l3 2-3 2M13 15h3",
  swap: "M4 8h14l-3-3M20 16H6l3 3",
  bolt: "M13 2 5 14h6l-1 8 8-12h-6Z",
};
const GITHUB = "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

export type IconKey = keyof typeof LINES | "github";

export function Icon({ name, className = "size-[18px]" }: { name: IconKey; className?: string }) {
  if (name === "github")
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
        <path d={GITHUB} />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={LINES[name]} />
    </svg>
  );
}
