"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  layoutHandwriting,
  linesHeight,
  type HandFontName,
  type LaidLine,
} from "@/lib/handwriting";

export type PenPose = { x: number; y: number; angle: number };

type HandwritingProps = {
  text: string;
  font?: HandFontName;
  size?: number;
  x?: number;
  y?: number;
  maxWidth: number;
  play?: boolean;
  speed?: number;
  skip?: boolean;
  onDone?: () => void;
  onPen?: (pose: PenPose | null) => void;
  decorative?: boolean;
};

export function Handwriting({
  text,
  font = "nixish",
  size = 22,
  x = 0,
  y = 0,
  maxWidth,
  play = true,
  speed = 1,
  skip = false,
  onDone,
  onPen,
  decorative = false,
}: HandwritingProps) {
  const lines = useMemo(
    () =>
      layoutHandwriting({
        text,
        font,
        size,
        x,
        y: y + size,
        maxWidth,
        seed: text,
      }),
    [text, font, size, x, y, maxWidth],
  );
  const svgRef = useRef<SVGSVGElement>(null);
  const [complete, setComplete] = useState(!play);
  const doneRef = useRef(onDone);
  const penRef = useRef(onPen);
  useEffect(() => {
    doneRef.current = onDone;
    penRef.current = onPen;
  }, [onDone, onPen]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const nodes = [...svg.querySelectorAll<SVGPathElement>("path[data-stroke]")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reveal = () => {
      for (const node of nodes) {
        node.style.strokeDasharray = "none";
        node.style.strokeDashoffset = "0";
      }
      setComplete(true);
      penRef.current?.(null);
      doneRef.current?.();
    };

    if (!play || skip || reduce || nodes.length === 0) {
      reveal();
      return;
    }

    setComplete(false);
    const lengths = nodes.map((node) => {
      const length = Math.max(node.getTotalLength(), 0.8);
      node.style.strokeDasharray = `${length}`;
      node.style.strokeDashoffset = `${length}`;
      return length;
    });

    let stroke = 0;
    let drawn = 0;
    let last = performance.now();
    let frame = 0;
    const base = 92 * speed;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const node = nodes[stroke];
      if (!node) {
        reveal();
        return;
      }
      const length = lengths[stroke];
      const progress = drawn / length;
      const pace = 0.62 + 0.55 * Math.sin(progress * Math.PI);
      drawn += base * pace * dt * (size / 22);
      if (drawn >= length) {
        node.style.strokeDashoffset = "0";
        stroke += 1;
        drawn = 0;
      } else {
        node.style.strokeDashoffset = `${length - drawn}`;
        const point = node.getPointAtLength(drawn);
        const ahead = node.getPointAtLength(Math.min(drawn + 2.2, length));
        const angle =
          (Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180) / Math.PI - 52;
        const svgBox = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        penRef.current?.({
          x: svgBox.left + (point.x / Math.max(vb.width, 1)) * svgBox.width,
          y: svgBox.top + (point.y / Math.max(vb.height, 1)) * svgBox.height,
          angle,
        });
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [lines, play, skip, speed, size]);

  const height = y + size + linesHeight(lines, size) + 8;

  return (
    <div className="handwriting" style={{ minHeight: height }}>
      {decorative ? null : <p className="sr-only">{text}</p>}
      <svg
        ref={svgRef}
        className={`hand-svg${complete ? " is-complete" : ""}`}
        viewBox={`0 0 ${Math.max(maxWidth + x + 8, 10)} ${Math.max(height, 10)}`}
        aria-hidden="true"
      >
        {lines.map((line, lineIndex) => (
          <LineInk key={`${lineIndex}-${line.text}`} line={line} size={size} />
        ))}
      </svg>
    </div>
  );
}

function LineInk({ line, size }: { line: LaidLine; size: number }) {
  return (
    <g>
      {line.strokes.map((stroke, index) => (
        <path
          key={`${index}-${stroke.d.slice(0, 18)}`}
          data-stroke=""
          d={stroke.d}
          fill="none"
          stroke="#1a2744"
          strokeWidth={Math.max(1.15, size * 0.055)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}
