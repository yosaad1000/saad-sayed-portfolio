"use client";

import type { CSSProperties } from "react";

export interface PenNibProps {
  /** Current pen-tip X coordinate in the doodle's viewBox space. */
  x: number;
  /** Current pen-tip Y coordinate in the doodle's viewBox space. */
  y: number;
  /** Tangent angle in degrees returned by InkDrawing's onTip callback. */
  angle: number;
  /** The doodle's viewBox, used to map x/y onto container percentages. */
  viewBox?: string;
  /** Whether the nib is visible. */
  visible?: boolean;
  /** Rendered SVG width/height scale factor (in px for the nib graphic). */
  size?: number;
  /** Wet ink color clinging to the tip. */
  inkColor?: string;
  className?: string;
}

function parseViewBoxDims(viewBox: string): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (
    parts.length === 4 &&
    parts.every((n) => Number.isFinite(n)) &&
    parts[2] > 0 &&
    parts[3] > 0
  ) {
    return { x: parts[0], y: parts[1], width: parts[2], height: parts[3] };
  }
  return { x: 0, y: 0, width: 120, height: 120 };
}

/**
 * A small fountain-pen nib SVG that tracks InkDrawing's onTip(x, y, angle).
 * Position it inside a `position: relative` wrapper matching the InkDrawing box.
 */
export function PenNib({
  x,
  y,
  angle,
  viewBox = "0 0 120 120",
  visible = true,
  size = 38,
  inkColor = "#1b2a4a",
  className,
}: PenNibProps) {
  const vb = parseViewBoxDims(viewBox);
  const leftPct = ((x - vb.x) / vb.width) * 100;
  const topPct = ((y - vb.y) / vb.height) * 100;

  // The nib's writing tip sits at local SVG coordinate (4, 4).
  // Offset the element so (4, 4) lands exactly on (leftPct, topPct),
  // and tilt slightly backward like a real hand holding a fountain pen.
  const tipLocalX = (4 / 44) * size;
  const tipLocalY = (4 / 44) * size;
  // Blend tangent angle subtly with a natural hand tilt so the pen never flips upside-down awkwardly.
  const clampedTilt = Math.max(-22, Math.min(22, Math.sin((angle * Math.PI) / 180) * 18));
  const visualRotation = clampedTilt - 8;

  const style: CSSProperties = {
    position: "absolute",
    left: `${leftPct}%`,
    top: `${topPct}%`,
    width: `${size}px`,
    height: `${size}px`,
    pointerEvents: "none",
    transformOrigin: `${tipLocalX}px ${tipLocalY}px`,
    transform: `translate(${-tipLocalX}px, ${-tipLocalY}px) rotate(${visualRotation}deg)`,
    opacity: visible ? 1 : 0,
    transition: "opacity 180ms ease-out",
    filter: "drop-shadow(1px 3px 2px rgba(27, 42, 74, 0.24))",
    zIndex: 5,
    willChange: "transform, left, top, opacity",
  };

  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Nib body pointing up-left toward (4, 4) */}
      <path
        d="M4.2 4.2 L16.2 10.6 C19.5 12.4 22.8 14.8 25.4 17.6 L30.8 23.4 L23.4 30.8 L17.6 25.4 C14.8 22.8 12.4 19.5 10.6 16.2 Z"
        fill="#d7b46a"
        stroke="#4f3d1e"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Steel/gold sheen highlight facet */}
      <path
        d="M5.4 5.4 L15.5 11.4 C17.8 12.8 20.6 15.2 22.5 17.4 L24.8 20.2 L19.6 24.4 L17.2 21.8 Z"
        fill="#ecd28f"
        opacity="0.72"
      />
      {/* Dark lower bevel for metallic depth */}
      <path
        d="M5.2 5.2 L10.8 16.0 C12.4 19.2 14.9 22.3 17.6 24.9 L23.4 30.6 L26.9 27.1 L18.5 18.8 Z"
        fill="#a8833c"
        opacity="0.32"
      />
      {/* Center ink slit */}
      <line
        x1="4.4"
        y1="4.4"
        x2="17.8"
        y2="17.8"
        stroke={inkColor}
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Breather hole */}
      <circle cx="18.2" cy="18.2" r="2.1" fill={inkColor} opacity="0.92" />
      <circle cx="17.8" cy="17.8" r="0.55" fill="#ecd28f" opacity="0.45" />
      {/* Grip collar & barrel hint */}
      <path
        d="M23.0 31.2 L31.2 23.0 L41.5 33.4 C42.3 34.2 42.3 35.4 41.5 36.2 L36.2 41.5 C35.4 42.3 34.2 42.3 33.4 41.5 Z"
        fill="#1e2430"
        stroke="#0f131a"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Brass trim ring */}
      <path
        d="M23.3 30.9 L30.9 23.3 L32.6 25.0 L25.0 32.6 Z"
        fill="#c9a24f"
        stroke="#4f3d1e"
        strokeWidth="0.7"
      />
      {/* Subtle barrel highlight */}
      <path
        d="M28.2 28.4 L37.8 38.0"
        stroke="#525d73"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.65"
      />
      {/* Wet ink bead clinging to the very tip */}
      <circle cx="4.3" cy="4.3" r="1.15" fill={inkColor} />
    </svg>
  );
}

export default PenNib;
