export function Plate({ slug }: { slug: string }) {
  if (slug === "omnivibe") {
    return (
      <svg viewBox="0 0 400 240" aria-hidden="true">
        <circle cx="200" cy="120" r="28" fill="none" stroke="#e7a15c" strokeWidth="1.2" />
        <circle cx="200" cy="120" r="58" fill="none" stroke="#f3efe6" strokeWidth="0.8" opacity="0.7" />
        <circle cx="200" cy="120" r="92" fill="none" stroke="#c45c26" strokeWidth="1.4" />
        <circle cx="200" cy="120" r="128" fill="none" stroke="#f3efe6" strokeWidth="0.6" opacity="0.45" />
      </svg>
    );
  }
  if (slug === "codefactory") {
    return (
      <svg viewBox="0 0 400 240" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((step) => (
          <g key={step} transform={`translate(48 ${42 + step * 34})`}>
            <text x="0" y="14" fill="#e7a15c" fontSize="12" fontFamily="ui-monospace, monospace">
              0{step}
            </text>
            <rect x="36" y="4" width={70 + step * 48} height="6" fill={step === 4 ? "#c45c26" : "#f3efe6"} />
          </g>
        ))}
      </svg>
    );
  }
  if (slug === "acadion") {
    return (
      <svg viewBox="0 0 400 240" aria-hidden="true">
        <path d="M70 50 H110 M70 50 V90" fill="none" stroke="#f3efe6" strokeWidth="1.4" />
        <path d="M330 50 H290 M330 50 V90" fill="none" stroke="#f3efe6" strokeWidth="1.4" />
        <path d="M70 190 H110 M70 190 V150" fill="none" stroke="#c45c26" strokeWidth="1.4" />
        <path d="M330 190 H290 M330 190 V150" fill="none" stroke="#f3efe6" strokeWidth="1.4" />
        <circle cx="200" cy="120" r="18" fill="none" stroke="#e7a15c" strokeWidth="1.2" />
      </svg>
    );
  }
  if (slug === "intelligent-lms") {
    return (
      <svg viewBox="0 0 400 240" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <rect
            key={row}
            x="70"
            y={40 + row * 28}
            width={row === 2 ? 150 : 250}
            height="8"
            fill={row === 2 ? "#c45c26" : "#f3efe6"}
            opacity={row === 2 ? 1 : 0.75}
          />
        ))}
      </svg>
    );
  }
  if (slug === "codeflow") {
    return (
      <svg viewBox="0 0 400 240" aria-hidden="true">
        <line x1="80" y1="120" x2="170" y2="70" stroke="#f3efe6" strokeWidth="1" />
        <line x1="80" y1="120" x2="180" y2="170" stroke="#f3efe6" strokeWidth="1" />
        <line x1="170" y1="70" x2="280" y2="90" stroke="#c45c26" strokeWidth="1.3" />
        <line x1="180" y1="170" x2="290" y2="160" stroke="#f3efe6" strokeWidth="1" />
        <line x1="280" y1="90" x2="290" y2="160" stroke="#e7a15c" strokeWidth="1" />
        {[
          [80, 120],
          [170, 70],
          [180, 170],
          [280, 90],
          [290, 160],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="#090b09" stroke="#f3efe6" />
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 240" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, col) =>
        Array.from({ length: 5 }).map((__, row) => {
          const hot = (col + row) % 4 === 0;
          return (
            <rect
              key={`${col}-${row}`}
              x={48 + col * 40}
              y={36 + row * 36}
              width="22"
              height="22"
              fill={hot ? "#c45c26" : "transparent"}
              stroke="#f3efe6"
              strokeOpacity={hot ? 1 : 0.35}
            />
          );
        }),
      )}
    </svg>
  );
}
