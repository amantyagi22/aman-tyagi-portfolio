/* An A that is also a lighthouse: two legs, a crossbar, a lamp on top. The
   avatar, the icon and the share card all use it. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 108 108" role="img" aria-label="Aman Tyagi's mark: a letter A drawn as a lighthouse" className={className}>
      <defs>
        <linearGradient id="mark-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101a3c" />
          <stop offset="0.75" stopColor="#30467f" />
          <stop offset="1" stopColor="#e2885c" />
        </linearGradient>
        <linearGradient id="mark-beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe39c" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffe39c" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="108" height="108" fill="url(#mark-sky)" />
      <path d="M54 27 0 8v40z" fill="url(#mark-beam)" />
      <path d="M54 27 108 12v32z" fill="url(#mark-beam)" transform="matrix(-1 0 0 1 162 0)" opacity="0.55" />
      <path d="M0 90q14-7 27 0t27 0 27 0 27 0v18H0z" fill="#142650" />
      <path d="M47 38h14l17 56H64l-3.500-12h-13L44 94H30z" fill="#fbf6ec" />
      <path d="M54 52l-4.500 18h9z" fill="#30467f" />
      <path d="M43.400 50 47 38h14l3.600 12h-7.200L54 40l-3.400 10z" fill="#d8402f" />
      <path d="M46 35h16v4H46z" fill="#1c1420" />
      <path d="M49 22h10v13H49z" fill="#ffdc82" />
      <path d="M47.500 22 54 14l6.500 8z" fill="#d8402f" />
    </svg>
  );
}
