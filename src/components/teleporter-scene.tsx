/** Original artwork: a teleporter charging in the rain under a broken moon. */
export function TeleporterScene({ className }: { className?: string }) {
  const drops = Array.from({ length: 90 }, (_, i) => [(i * 137) % 1280, (i * 211) % 800 - 160]);
  return (
    <svg viewBox="0 0 1200 600" preserveAspectRatio="xMaxYMid slice" aria-hidden className={className}>
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop offset="0" stopColor="#17181f" />
          <stop offset=".55" stopColor="#3b2830" />
          <stop offset=".85" stopColor="#8d3f31" />
        </linearGradient>
        <radialGradient id="dome" cy=".95" r=".95">
          <stop offset="0" stopColor="#ff9a4a" stopOpacity=".6" />
          <stop offset=".7" stopColor="#d8472f" stopOpacity=".22" />
          <stop offset="1" stopColor="#ff7a4a" stopOpacity=".4" />
        </radialGradient>
        <linearGradient id="beam" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb06a" stopOpacity="0" />
          <stop offset="1" stopColor="#ffd9a8" stopOpacity=".9" />
        </linearGradient>
      </defs>
      <rect width="1200" height="600" fill="url(#sky)" />
      <g fill="#d9cfc6">
        <path d="M612 60a62 62 0 1 0 38 104l-26-22 14-24-30-16z" opacity=".85" />
        <path d="m632 74 24 8-6 20-20-8zM664 108l18 12-12 14-12-10zM646 48l10 4-4 10-10-4zM690 88l8 6-6 8-8-6z" opacity=".7" />
      </g>
      <path d="M0 430 130 330l70 50 120-130 90 110 80-60 110 120 130-150 90 80 110-100 120 130 150-90v310H0z" fill="#4d2b30" />
      <path d="M0 500 160 420l140 60 170-90 160 90 150-40 160 40 140-60 120 50v130H0z" fill="#2d1e25" />
      <rect x="876" width="28" height="470" fill="url(#beam)" />
      <path d="M660 510a230 230 0 0 1 460 0z" fill="url(#dome)" stroke="#ff9560" strokeWidth="2" />
      <path d="M0 540q300-50 620-36t580-14v110H0z" fill="#121217" />
      <g fill="#1d1c22" stroke="#6b4a41" strokeWidth="2">
        <path d="M770 512h240l-22-26H792z" />
        <path d="M820 486h140l-14-20H834z" />
        <path d="M800 486c-46-30-52-92-14-132-8 44 4 78 40 104zM980 486c46-30 52-92 14-132 8 44-4 78-40 104z" />
        <path d="M838 466c-22-22-24-60-4-86-2 32 4 50 22 66zM942 466c22-22 24-60 4-86 2 32-4 50-22 66z" />
      </g>
      <circle cx="890" cy="446" r="20" fill="#ffd9a8" />
      <circle cx="890" cy="446" r="34" fill="#ff8a45" opacity=".35" />
      <path d="M700 512v-26l-5-3v-17l6-4v-9h13v9l6 4 20-3v5l-20 5v8l-3 5v26h-6v-20h-4v20z" fill="#0b0b0e" />
      <g className="rain" stroke="#e8c9b4" strokeWidth="1.2" opacity=".28">
        {drops.map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y}l-7 28`} />
        ))}
      </g>
    </svg>
  );
}
