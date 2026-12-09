import { useId } from "react";

export function KunaiMark({ className }: { className?: string }) {
  const glow = `glow${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg className={className} viewBox="0 0 220 80" aria-hidden="true">
      <defs>
        <filter id={glow} x="-30%" y="-70%" width="160%" height="240%">
          <feGaussianBlur stdDeviation="2.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <defs>
        <linearGradient id={`${glow}steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4fbff" />
          <stop offset="0.45" stopColor="#9fd7ea" />
          <stop offset="1" stopColor="#5d7388" />
        </linearGradient>
      </defs>
      <g filter={`url(#${glow})`}>
        <ellipse cx="78" cy="40" rx="46" ry="16" fill="none" stroke="#67f3ff" strokeWidth="1.6" opacity="0.55" />
        <path d="M118 40 H146 L168 22 L214 40 L168 58 L146 40 Z" fill={`url(#${glow}steel)`} />
        <path d="M150 40 H206" stroke="#f7feff" strokeWidth="1.2" opacity="0.85" />
        <path d="M162 34 L176 40 L162 46 Z" fill="#142028" />
        <rect x="92" y="33" width="36" height="14" rx="2" fill="#1c2436" />
        <path d="M96 36.5 H124 M96 40 H124 M96 43.5 H124" stroke="#d7c4ea" strokeWidth="1.1" />
        <circle cx="78" cy="40" r="12" fill="#101820" stroke="#e7fbff" strokeWidth="3" />
        <circle cx="78" cy="40" r="4" fill="#9fd7ea" />
        <path d="M70 48 C58 58 50 66 40 74" fill="none" stroke="#c7b0e4" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function EyeMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#160407" stroke="#ff3142" strokeWidth="2" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="#ff3142" strokeWidth="1.3" />
      <circle cx="32" cy="32" r="4.2" fill="#ff3142" />
      <g className="tomoe">
      {[0, 120, 240].map((deg) => (
        <path
          key={deg}
          fill="#ff3142"
          transform={`rotate(${deg} 32 32)`}
          d="M32 11.5c2.2 0 4.2 2 3.8 4.2-.4 1.7-1.8 2.5-3.4 2-2-.5-2.8-2.2-2.2-3.8.5-1.2 1.6-1.8 2.4-1.5.7.2 1.1 1 .7 1.7"
        />
      ))}
      </g>
    </svg>
  );
}

export function Crest({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        fill="currentColor"
        d="M32 6c2 7 12 14 18 24 4 8 3 18-4 24-3 2-6 3-8 4-2-1-5-2-8-4-7-6-8-16-4-24C20 20 30 13 32 6z"
      />
      <path
        fill="none"
        stroke="#070910"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M32 20c5 4 8 9 8 15 0 5-3 9-7 12"
      />
      <path
        fill="none"
        stroke="#070910"
        strokeWidth="1.5"
        strokeLinecap="round"
        d="M33 27c3 3 4 6 3 10-1 3-3 5-5 7"
      />
    </svg>
  );
}
