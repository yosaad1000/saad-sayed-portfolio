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
      <g filter={`url(#${glow})`}>
        <ellipse cx="96" cy="40" rx="58" ry="18" fill="none" stroke="#67f3ff" strokeWidth="2.4" opacity="0.9" />
        <ellipse cx="108" cy="40" rx="34" ry="10" fill="none" stroke="#d8fbff" strokeWidth="1.2" opacity="0.75" />
        <path d="M122 40 H156 L176 29 L208 40 L176 51 L156 40 Z" fill="#e7fbff" />
        <path d="M168 40 L178 36 L186 40 L178 44 Z" fill="#10262c" />
        <rect x="86" y="34.5" width="40" height="11" rx="2" fill="#242a3d" />
        <path d="M90 37.5 H122 M90 42.5 H122" stroke="#c9a4dc" strokeWidth="1.4" />
        <circle cx="70" cy="40" r="11" fill="none" stroke="#e7fbff" strokeWidth="3" />
        <path d="M64 48 C52 58 46 64 38 72" fill="none" stroke="#b792e4" strokeWidth="2.6" strokeLinecap="round" />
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
