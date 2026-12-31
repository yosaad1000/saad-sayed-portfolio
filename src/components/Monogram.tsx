const S = [
  "01110",
  "10001",
  "10000",
  "01110",
  "00001",
  "10001",
  "01110",
];

function dotsFor(letter: string[], offsetX: number) {
  const dots: { x: number; y: number; i: number }[] = [];
  letter.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === "1") dots.push({ x: offsetX + x, y, i: dots.length });
    });
  });
  return dots;
}

const MARK = [...dotsFor(S, 0), ...dotsFor(S, 6)];

export function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`monogram ${className}`.trim()}
      viewBox="0 0 11 7"
      aria-hidden="true"
    >
      {MARK.map((dot, index) => (
        <circle
          key={`${dot.x}-${dot.y}`}
          cx={dot.x + 0.5}
          cy={dot.y + 0.5}
          r="0.34"
          style={{ animationDelay: `${index * 18}ms` }}
        />
      ))}
    </svg>
  );
}
