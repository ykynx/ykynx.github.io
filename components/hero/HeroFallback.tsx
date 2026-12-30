export function HeroFallback({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`hero-fallback relative flex h-full w-full items-center justify-center overflow-hidden ${
        compact ? "min-h-[320px]" : ""
      }`}
      aria-hidden="true"
    >
      <div className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/[0.07] blur-3xl md:h-[38rem] md:w-[38rem]" />
      <svg
        viewBox="0 0 600 600"
        className="relative h-[92%] w-[92%] max-w-[720px] opacity-95 md:translate-x-[18%]"
        fill="none"
      >
        <defs>
          <radialGradient id="core-fallback" cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#d8d4cb" stopOpacity="0.82" />
            <stop offset="22%" stopColor="#4c535c" />
            <stop offset="62%" stopColor="#0f1217" />
            <stop offset="100%" stopColor="#030405" />
          </radialGradient>
          <linearGradient id="ring-fallback" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f1ede4" stopOpacity="0.85" />
            <stop offset="48%" stopColor="#f1ede4" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ff5c35" stopOpacity="0.85" />
          </linearGradient>
          <filter id="blur-fallback" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <ellipse cx="300" cy="466" rx="178" ry="22" fill="#000" opacity="0.65" filter="url(#blur-fallback)" />

        <g className="animate-orbit" style={{ transformOrigin: "300px 300px" }}>
          <ellipse
            cx="300"
            cy="300"
            rx="235"
            ry="78"
            transform="rotate(-31 300 300)"
            stroke="url(#ring-fallback)"
            strokeWidth="2.4"
          />
        </g>
        <g className="animate-orbit-reverse" style={{ transformOrigin: "300px 300px" }}>
          <ellipse
            cx="300"
            cy="300"
            rx="182"
            ry="62"
            transform="rotate(32 300 300)"
            stroke="#f1ede4"
            strokeOpacity="0.34"
            strokeWidth="1.6"
          />
        </g>
        <path d="M300 62V538" stroke="#f1ede4" strokeOpacity="0.24" strokeWidth="1.4" />
        <circle cx="300" cy="300" r="112" fill="url(#core-fallback)" />
        <circle cx="300" cy="300" r="131" stroke="#ff5c35" strokeOpacity="0.8" strokeWidth="1.5" />
        <circle cx="300" cy="300" r="150" stroke="#f1ede4" strokeOpacity="0.12" strokeWidth="1" />
        <circle cx="478" cy="188" r="8" fill="#ff5c35" />
        <circle cx="478" cy="188" r="22" fill="#ff5c35" opacity="0.18" />
        <path
          d="M134 388C218 434 382 434 466 388"
          stroke="#f1ede4"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
