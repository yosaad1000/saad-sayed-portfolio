"use client";

import { useEffect, useRef } from "react";

function format(value: number, decimals: number, suffix: string) {
  const text = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  return `${text}${suffix}`;
}

export function Counter({
  value,
  suffix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      node.textContent = format(value, decimals, suffix);
      return;
    }

    let frame = 0;
    let start = 0;
    const duration = 1100;

    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      node.textContent = format(value * eased, decimals, suffix);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        node.textContent = format(0, decimals, suffix);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [decimals, suffix, value]);

  return (
    <span ref={ref} className="stat-value">
      {format(value, decimals, suffix)}
    </span>
  );
}
