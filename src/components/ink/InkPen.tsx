"use client";

type InkPenProps = {
  x: number;
  y: number;
  angle?: number;
  writing?: boolean;
  visible?: boolean;
};

export function InkPen({
  x,
  y,
  angle = -38,
  writing = false,
  visible = true,
}: InkPenProps) {
  if (!visible) return null;
  return (
    <div
      className={`ink-pen${writing ? " is-writing" : ""}`}
      style={{
        transform: `translate(${x}px, ${y}px) rotate(${angle}deg)`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 160" width="28" height="160">
        <defs>
          <linearGradient id="barrel" x1="0" x2="1">
            <stop offset="0" stopColor="#1b1a22" />
            <stop offset="0.45" stopColor="#3a3348" />
            <stop offset="1" stopColor="#14131a" />
          </linearGradient>
          <linearGradient id="gold" x1="0" x2="1">
            <stop offset="0" stopColor="#8a6a2f" />
            <stop offset="0.5" stopColor="#e4c57a" />
            <stop offset="1" stopColor="#7a5a24" />
          </linearGradient>
          <linearGradient id="nib" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#d9c48a" />
            <stop offset="1" stopColor="#8d7740" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="12" height="78" rx="3" fill="url(#barrel)" />
        <rect x="7" y="84" width="14" height="8" fill="url(#gold)" />
        <rect x="9" y="92" width="10" height="28" rx="1.5" fill="#2a2433" />
        <path d="M10 118 H18 L16.2 146 L14 154 L11.8 146 Z" fill="url(#nib)" />
        <path d="M14 128 V152" stroke="#3b2f18" strokeWidth="0.7" />
        <circle cx="14" cy="153.2" r="1.15" fill="#1a2744" />
        <rect x="11" y="18" width="6" height="18" rx="1" fill="#0e0d12" opacity="0.55" />
      </svg>
    </div>
  );
}
