interface Hero13CarProps {
  className?: string;
}

/** Top-down sedan, nose to the right, drawn to sit on the road band. */
export function Hero13Car({ className }: Hero13CarProps) {
  return (
    <svg viewBox="0 0 240 104" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="hero13-car-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfc8b6" />
          <stop offset="0.3" stopColor="#f7f3e8" />
          <stop offset="0.7" stopColor="#f7f3e8" />
          <stop offset="1" stopColor="#cfc8b6" />
        </linearGradient>
        <linearGradient id="hero13-car-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6e0d0" />
          <stop offset="0.5" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#e6e0d0" />
        </linearGradient>
        <linearGradient id="hero13-car-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b3f45" />
          <stop offset="0.55" stopColor="#1b1d21" />
          <stop offset="1" stopColor="#2a2d32" />
        </linearGradient>
      </defs>

      <path
        d="M24 10C10 12 4 26 4 52s6 40 20 42l166 2c30-1 46-16 46-44S220 9 190 8Z"
        fill="url(#hero13-car-body)"
      />
      <path
        d="M172 29q30 2 56 10M172 75q30-2 56-10M30 26q-14 26 0 52"
        fill="none"
        stroke="#000"
        strokeOpacity="0.09"
        strokeWidth="1.5"
      />

      <path d="M64 18h72l26-6v80l-26-6H64l-20 4V14Z" fill="#23262b" />
      <path
        d="M138 22l26-8q9 38 0 76l-26-8q-5-30 0-60Z"
        fill="url(#hero13-car-glass)"
      />
      <path
        d="M64 23l-18-6q-7 35 0 70l18-6q4-29 0-58Z"
        fill="url(#hero13-car-glass)"
      />
      <rect
        x="60"
        y="21"
        width="80"
        height="62"
        rx="10"
        fill="url(#hero13-car-roof)"
      />
      <path
        d="M146 27l12-3M146 77l12 3"
        stroke="#fff"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path d="M148 10q8-7 16-1l-3 4h-13Z" fill="#F0BB0D" />
      <path d="M148 94q8 7 16 1l-3-4h-13Z" fill="#F0BB0D" />

      <path d="M222 15q12 6 14 20l-6-1q-3-11-12-16Z" fill="#fff6d2" />
      <path d="M222 89q12-6 14-20l-6 1q-3 11-12 16Z" fill="#fff6d2" />
      <path d="M14 14q-8 5-9 16l5-1q2-8 7-12Z" fill="#a3221b" />
      <path d="M14 90q-8-5-9-16l5 1q2 8 7 12Z" fill="#a3221b" />
    </svg>
  );
}
