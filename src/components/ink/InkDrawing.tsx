"use client";

import { useEffect, useId, useMemo, useRef } from "react";

export interface InkDrawingProps {
  paths: string[];
  viewBox?: string;
  duration?: number;
  delay?: number;
  strokeWidth?: number;
  color?: string;
  onDone?: () => void;
  onTip?: (x: number, y: number, angle: number) => void;
  className?: string;
  replayKey?: string | number;
}

interface ViewBoxRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PathSample {
  distance: number;
  time: number; // normalized [0, 1] cumulative time accounting for curvature & ease
  x: number;
  y: number;
  angle: number; // degrees
}

interface MeasuredStroke {
  length: number;
  samples: PathSample[];
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  startTime: number; // ms relative to drawing start (after delay)
  endTime: number; // ms relative to drawing start
  pressureSegments: number[]; // alternating draw/gap lengths for organic pressure swells
  pressureDash: string; // full dasharray string
  startAngle: number;
  endAngle: number;
  poolSeed: number;
}

function parseViewBox(viewBox: string): ViewBoxRect {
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

function hashNumber(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function unwrapAngleDelta(prev: number, next: number): number {
  let diff = next - prev;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return Math.abs(diff);
}

function buildPressureSegments(length: number, seed: number): number[] {
  if (length <= 0) return [0, 1];
  const parts: number[] = [];
  let remaining = length;
  let i = 0;
  // Alternate ink-rich pressure swells and lighter glides along the stroke.
  while (remaining > 0.1) {
    const drawFactor = 0.14 + hashNumber(seed + i * 3.1) * 0.22;
    const gapFactor = 0.08 + hashNumber(seed + i * 7.3) * 0.18;
    const drawLen = Math.min(remaining, Math.max(4, length * drawFactor));
    parts.push(Number(drawLen.toFixed(2)));
    remaining -= drawLen;
    if (remaining <= 0.1) break;
    const gapLen = Math.min(remaining, Math.max(3, length * gapFactor));
    parts.push(Number(gapLen.toFixed(2)));
    remaining -= gapLen;
    i += 1;
    if (i > 18) {
      parts.push(Number(remaining.toFixed(2)));
      break;
    }
  }
  return parts;
}

function formatPressureDash(segments: number[], length: number): string {
  const copy = segments.slice();
  if (copy.length % 2 === 1) {
    copy.push(Number((length + 20).toFixed(2)));
  } else {
    copy[copy.length - 1] = Number((copy[copy.length - 1] + length + 20).toFixed(2));
  }
  return copy.join(" ");
}

function clipPressureDash(segments: number[], shown: number, totalLength: number): string {
  const clipped: number[] = [];
  let acc = 0;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (acc + seg <= shown) {
      clipped.push(seg);
      acc += seg;
    } else {
      const partial = Math.max(0, shown - acc);
      if (partial > 0.05) {
        clipped.push(Number(partial.toFixed(2)));
      }
      break;
    }
  }
  if (clipped.length === 0) {
    return `0 ${Number((totalLength + 20).toFixed(2))}`;
  }
  if (clipped.length % 2 === 1) {
    clipped.push(Number((totalLength + 20).toFixed(2)));
  } else {
    clipped[clipped.length - 1] = Number((clipped[clipped.length - 1] + totalLength + 20).toFixed(2));
  }
  return clipped.join(" ");
}

function samplePathGeometry(
  el: SVGPathElement,
  index: number,
): Omit<MeasuredStroke, "startTime" | "endTime"> {
  let length = 0;
  try {
    length = typeof el.getTotalLength === "function" ? el.getTotalLength() : 0;
  } catch {
    length = 0;
  }
  if (!Number.isFinite(length) || length < 0) {
    length = 0;
  }

  const getPt = (d: number): { x: number; y: number } => {
    try {
      if (typeof el.getPointAtLength === "function") {
        const pt = el.getPointAtLength(Math.max(0, Math.min(length, d)));
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          return { x: pt.x, y: pt.y };
        }
      }
    } catch {
      // Fallback below
    }
    return { x: 0, y: 0 };
  };

  if (length === 0) {
    const pt = getPt(0);
    return {
      length: 0,
      samples: [{ distance: 0, time: 0, x: pt.x, y: pt.y, angle: 0 }],
      startX: pt.x,
      startY: pt.y,
      endX: pt.x,
      endY: pt.y,
      pressureSegments: [0],
      pressureDash: "0 10",
      startAngle: 0,
      endAngle: 0,
      poolSeed: index + 1,
    };
  }

  const steps = Math.max(16, Math.min(72, Math.ceil(length / 3.2)));
  const rawPts: Array<{ distance: number; x: number; y: number; angle: number }> = [];

  for (let i = 0; i <= steps; i++) {
    const d = (i / steps) * length;
    const p = getPt(d);
    const eps = Math.min(1.5, Math.max(0.25, length / (steps * 4)));
    const pPrev = getPt(Math.max(0, d - eps));
    const pNext = getPt(Math.min(length, d + eps));
    const dx = pNext.x - pPrev.x;
    const dy = pNext.y - pPrev.y;
    const angle =
      dx === 0 && dy === 0 ? (rawPts[i - 1]?.angle ?? 0) : (Math.atan2(dy, dx) * 180) / Math.PI;
    rawPts.push({ distance: d, x: p.x, y: p.y, angle });
  }

  // Assign slower pacing at stroke start, subtle slow-down at stroke end,
  // and extra slowdown around sharp curves.
  const cumulativeWeights: number[] = [0];
  let totalWeight = 0;

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const turn = unwrapAngleDelta(rawPts[i - 1].angle, rawPts[i].angle);
    const curveFactor = Math.min(2.6, (turn / 18) * 1.45);
    const startSlow = t < 0.2 ? (1 - t / 0.2) * 1.15 : 0;
    const endSlow = t > 0.85 ? ((t - 0.85) / 0.15) * 0.65 : 0;
    const weight = 1 + curveFactor + startSlow + endSlow;
    totalWeight += weight;
    cumulativeWeights.push(totalWeight);
  }

  const samples: PathSample[] = rawPts.map((pt, i) => ({
    distance: pt.distance,
    time: totalWeight > 0 ? cumulativeWeights[i] / totalWeight : i / steps,
    x: pt.x,
    y: pt.y,
    angle: pt.angle,
  }));

  const first = samples[0];
  const last = samples[samples.length - 1];

    const pressureSegments = buildPressureSegments(length, (index + 1) * 17.3);
    return {
      length,
      samples,
      startX: first.x,
      startY: first.y,
      endX: last.x,
      endY: last.y,
      pressureSegments,
      pressureDash: formatPressureDash(pressureSegments, length),
      startAngle: first.angle,
      endAngle: last.angle,
      poolSeed: index + 1,
    };
}

function interpolateSample(stroke: MeasuredStroke, normalizedTime: number): PathSample {
  const { samples } = stroke;
  if (samples.length === 0) {
    return { distance: 0, time: 0, x: 0, y: 0, angle: 0 };
  }
  if (normalizedTime <= 0) return samples[0];
  if (normalizedTime >= 1) return samples[samples.length - 1];

  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].time <= normalizedTime) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const a = samples[lo];
  const b = samples[hi];
  const span = b.time - a.time;
  const f = span > 0 ? (normalizedTime - a.time) / span : 0;

  let diff = b.angle - a.angle;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;

  return {
    distance: a.distance + (b.distance - a.distance) * f,
    time: normalizedTime,
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    angle: a.angle + diff * f,
  };
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function InkDrawing({
  paths,
  viewBox = "0 0 120 120",
  duration = 1200,
  delay = 0,
  strokeWidth = 2.4,
  color = "#1b2a4a",
  onDone,
  onTip,
  className,
  replayKey,
}: InkDrawingProps) {
  const reactId = useId();
  const safeId = reactId.replace(/[^a-zA-Z0-9_-]/g, "");
  const roughFilterId = `ink-rough-${safeId}`;
  const bleedFilterId = `ink-bleed-${safeId}`;

  const vb = useMemo(() => parseViewBox(viewBox), [viewBox]);
  const filterPad = Math.max(vb.width, vb.height) * 0.25;
  const filterBounds = {
    x: vb.x - filterPad,
    y: vb.y - filterPad,
    width: vb.width + filterPad * 2,
    height: vb.height + filterPad * 2,
  };

  // Deterministic subtle turbulence seed per instance
  const turbulenceSeed = useMemo(() => {
    let h = 11;
    for (let i = 0; i < safeId.length; i++) {
      h = (h * 31 + safeId.charCodeAt(i)) % 997;
    }
    return h;
  }, [safeId]);

  const bleedRefs = useRef<Array<SVGPathElement | null>>([]);
  const mainRefs = useRef<Array<SVGPathElement | null>>([]);
  const pressureRefs = useRef<Array<SVGPathElement | null>>([]);
  const coreRefs = useRef<Array<SVGPathElement | null>>([]);
  const startPoolRefs = useRef<Array<SVGEllipseElement | null>>([]);
  const endPoolRefs = useRef<Array<SVGEllipseElement | null>>([]);

  const onDoneRef = useRef(onDone);
  const onTipRef = useRef(onTip);

  useEffect(() => {
    onDoneRef.current = onDone;
    onTipRef.current = onTip;
  }, [onDone, onTip]);

  const pathsKey = paths.join("\u0000");

  useEffect(() => {
    const pathList = pathsKey === "" ? [] : pathsKey.split("\u0000");
    const count = pathList.length;
    const reduced = getPrefersReducedMotion();

    // Trim stale refs if path count shrank
    bleedRefs.current.length = count;
    mainRefs.current.length = count;
    pressureRefs.current.length = count;
    coreRefs.current.length = count;
    startPoolRefs.current.length = count;
    endPoolRefs.current.length = count;

    if (count === 0) {
      onDoneRef.current?.();
      return;
    }

    const measuredBase = pathList.map((_, idx) => {
      const el = mainRefs.current[idx];
      if (!el) {
        return {
          length: 0,
          samples: [{ distance: 0, time: 0, x: 0, y: 0, angle: 0 }],
          startX: 0,
          startY: 0,
          endX: 0,
          endY: 0,
          pressureSegments: [0],
          pressureDash: "0 10",
          startAngle: 0,
          endAngle: 0,
          poolSeed: idx + 1,
        };
      }
      return samplePathGeometry(el, idx);
    });

    const totalLen = measuredBase.reduce((acc, m) => acc + Math.max(m.length, 0.001), 0);

    // Helper to position an ink pool ellipse immediately
    const setPool = (
      el: SVGEllipseElement | null,
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      angle: number,
      opacity: number,
    ) => {
      if (!el) return;
      el.setAttribute("cx", cx.toFixed(2));
      el.setAttribute("cy", cy.toFixed(2));
      el.setAttribute("rx", rx.toFixed(2));
      el.setAttribute("ry", ry.toFixed(2));
      el.setAttribute("transform", `rotate(${angle.toFixed(1)} ${cx.toFixed(2)} ${cy.toFixed(2)})`);
      el.setAttribute("opacity", opacity.toFixed(3));
    };

    const setPathDrawn = (
      idx: number,
      length: number,
      drawn: number,
      pressureSegments: number[],
      pressureDash: string,
    ) => {
      const dashLen = Math.max(0.01, length);
      const shown = Math.max(0, Math.min(dashLen, drawn));
      const offset = Math.max(0, dashLen - shown);

      const bleed = bleedRefs.current[idx];
      const main = mainRefs.current[idx];
      const pressure = pressureRefs.current[idx];
      const core = coreRefs.current[idx];

      const fullDash = `${dashLen} ${dashLen + 8}`;
      for (const el of [bleed, main, core]) {
        if (!el) continue;
        if (shown <= 0) {
          el.style.strokeDasharray = fullDash;
          el.style.strokeDashoffset = `${dashLen + 2}`;
          el.style.opacity = "0";
        } else if (shown >= dashLen - 0.001) {
          el.style.strokeDasharray = "none";
          el.style.strokeDashoffset = "0";
          el.style.opacity = "";
        } else {
          el.style.strokeDasharray = fullDash;
          el.style.strokeDashoffset = `${offset}`;
          el.style.opacity = "";
        }
      }

      if (pressure) {
        if (shown <= 0) {
          pressure.style.opacity = "0";
          pressure.style.strokeDasharray = pressureDash;
          pressure.style.strokeDashoffset = `${dashLen}`;
        } else if (shown >= dashLen - 0.001) {
          pressure.style.opacity = "";
          pressure.style.strokeDasharray = pressureDash;
          pressure.style.strokeDashoffset = "0";
        } else {
          pressure.style.opacity = "";
          pressure.style.strokeDasharray = clipPressureDash(pressureSegments, shown, dashLen);
          pressure.style.strokeDashoffset = "0";
        }
      }
    };

    // Allocate timeline across strokes with brief pen-lift pauses between strokes
    const safeDuration = Math.max(0, duration);
    const numGaps = Math.max(0, count - 1);
    const perGapRaw = numGaps > 0 ? Math.min(85, (safeDuration * 0.2) / numGaps) : 0;
    const totalPause = perGapRaw * numGaps;
    const activeDuration = Math.max(0, safeDuration - totalPause);

    let cursor = 0;
    const strokes: MeasuredStroke[] = measuredBase.map((base, idx) => {
      const share = totalLen > 0 ? Math.max(base.length, 0.001) / totalLen : 1 / count;
      const strokeDuration = activeDuration * share;
      const startTime = cursor;
      const endTime = startTime + strokeDuration;
      cursor = endTime + (idx < count - 1 ? perGapRaw : 0);
      return {
        ...base,
        startTime,
        endTime,
      };
    });

    const renderFinishedState = () => {
      for (let i = 0; i < strokes.length; i++) {
        const s = strokes[i];
        setPathDrawn(i, s.length, s.length, s.pressureSegments, s.pressureDash);
        const rStart = strokeWidth * (0.58 + hashNumber(s.poolSeed * 5.7) * 0.14);
        const rEnd = strokeWidth * (0.52 + hashNumber(s.poolSeed * 9.3) * 0.14);
        setPool(startPoolRefs.current[i], s.startX, s.startY, rStart * 1.12, rStart * 0.9, s.startAngle, 0.44);
        setPool(endPoolRefs.current[i], s.endX, s.endY, rEnd * 1.08, rEnd * 0.92, s.endAngle, 0.4);
      }
    };

    // Respect prefers-reduced-motion: show finished drawing immediately, no animation
    if (reduced || safeDuration <= 0) {
      renderFinishedState();
      const last = strokes[strokes.length - 1];
      if (last && onTipRef.current) {
        onTipRef.current(last.endX, last.endY, last.endAngle);
      }
      onDoneRef.current?.();
      return;
    }

    // Reset all strokes to hidden before starting animation
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      setPathDrawn(i, s.length, 0, s.pressureSegments, s.pressureDash);
      setPool(startPoolRefs.current[i], s.startX, s.startY, 0, 0, s.startAngle, 0);
      setPool(endPoolRefs.current[i], s.endX, s.endY, 0, 0, s.endAngle, 0);
    }

    let rafId: number | null = null;
    let startTimestamp: number | null = null;
    let finished = false;
    const totalTimeline = Math.max(0, delay) + safeDuration;

    const finish = () => {
      if (finished) return;
      finished = true;
      renderFinishedState();
      const last = strokes[strokes.length - 1];
      if (last) {
        onTipRef.current?.(last.endX, last.endY, last.endAngle);
      }
      onDoneRef.current?.();
    };

    const tick = (now: number) => {
      if (finished) return;
      if (startTimestamp === null) {
        startTimestamp = now;
      }

      const elapsed = now - startTimestamp;
      if (elapsed < delay) {
        const first = strokes[0];
        if (first) {
          onTipRef.current?.(first.startX, first.startY, first.startAngle);
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      const drawElapsed = elapsed - delay;
      let activeStrokeIdx = 0;
      let activeTip: PathSample | null = null;

      for (let i = 0; i < strokes.length; i++) {
        const s = strokes[i];
        const rStart = strokeWidth * (0.58 + hashNumber(s.poolSeed * 5.7) * 0.14);
        const rEnd = strokeWidth * (0.52 + hashNumber(s.poolSeed * 9.3) * 0.14);

        if (drawElapsed < s.startTime) {
          setPathDrawn(i, s.length, 0, s.pressureSegments, s.pressureDash);
          setPool(startPoolRefs.current[i], s.startX, s.startY, 0, 0, s.startAngle, 0);
          setPool(endPoolRefs.current[i], s.endX, s.endY, 0, 0, s.endAngle, 0);
          if (activeTip === null) {
            // Pen has lifted and is hovering at next stroke's start
            activeStrokeIdx = i;
            activeTip = s.samples[0];
          }
        } else if (drawElapsed >= s.endTime) {
          setPathDrawn(i, s.length, s.length, s.pressureSegments, s.pressureDash);
          setPool(startPoolRefs.current[i], s.startX, s.startY, rStart * 1.12, rStart * 0.9, s.startAngle, 0.44);
          setPool(endPoolRefs.current[i], s.endX, s.endY, rEnd * 1.08, rEnd * 0.92, s.endAngle, 0.4);
          activeStrokeIdx = i;
          if (i === strokes.length - 1) {
            activeTip = s.samples[s.samples.length - 1];
          }
        } else {
          const span = Math.max(0.001, s.endTime - s.startTime);
          const norm = Math.max(0, Math.min(1, (drawElapsed - s.startTime) / span));
          const pt = interpolateSample(s, norm);
          setPathDrawn(i, s.length, pt.distance, s.pressureSegments, s.pressureDash);
          // Start pool blooms slightly as ink touches paper
          const startBloom = Math.min(1, norm / 0.16);
          setPool(
            startPoolRefs.current[i],
            s.startX,
            s.startY,
            rStart * 1.12 * (0.65 + 0.35 * startBloom),
            rStart * 0.9 * (0.65 + 0.35 * startBloom),
            s.startAngle,
            0.44 * startBloom,
          );
          setPool(endPoolRefs.current[i], s.endX, s.endY, 0, 0, s.endAngle, 0);
          activeStrokeIdx = i;
          activeTip = pt;
        }
      }

      if (activeTip) {
        onTipRef.current?.(activeTip.x, activeTip.y, activeTip.angle);
      } else if (strokes[activeStrokeIdx]) {
        const lastSample = strokes[activeStrokeIdx].samples.at(-1);
        if (lastSample) {
          onTipRef.current?.(lastSample.x, lastSample.y, lastSample.angle);
        }
      }

      if (elapsed >= totalTimeline || drawElapsed >= cursor) {
        finish();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      finished = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [pathsKey, duration, delay, strokeWidth, replayKey]);

  const initiallyFinished = getPrefersReducedMotion() || duration <= 0;

  return (
    <svg
      className={className}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-hidden="true"
      style={{ overflow: "visible", display: "block" }}
    >
      <defs>
        <filter
          id={roughFilterId}
          filterUnits="userSpaceOnUse"
          x={filterBounds.x}
          y={filterBounds.y}
          width={filterBounds.width}
          height={filterBounds.height}
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.065"
            numOctaves="2"
            seed={turbulenceSeed}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="0.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter
          id={bleedFilterId}
          filterUnits="userSpaceOnUse"
          x={filterBounds.x}
          y={filterBounds.y}
          width={filterBounds.width}
          height={filterBounds.height}
        >
          <feGaussianBlur stdDeviation="0.95" />
        </filter>
      </defs>

      {/* Layer 1: very faint ink bleed into paper fiber */}
      <g filter={`url(#${bleedFilterId})`}>
        {paths.map((d, i) => (
          <path
            key={`bleed-${i}`}
            ref={(el) => {
              bleedRefs.current[i] = el;
            }}
            d={d}
            stroke={color}
            strokeWidth={strokeWidth * 1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.14}
            fill="none"
            style={
              initiallyFinished
                ? { strokeDasharray: "none", strokeDashoffset: 0 }
                : { opacity: 0 }
            }
          />
        ))}
      </g>

      {/* Layer 2: main ink line with subtle paper-tooth roughness */}
      <g filter={`url(#${roughFilterId})`}>
        {paths.map((d, i) => (
          <path
            key={`main-${i}`}
            ref={(el) => {
              mainRefs.current[i] = el;
            }}
            d={d}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.9}
            fill="none"
            style={
              initiallyFinished
                ? { strokeDasharray: "none", strokeDashoffset: 0 }
                : { opacity: 0 }
            }
          />
        ))}

        {/* Layer 3: variable pressure swell overlay */}
        {paths.map((d, i) => (
          <path
            key={`pressure-${i}`}
            ref={(el) => {
              pressureRefs.current[i] = el;
            }}
            d={d}
            stroke={color}
            strokeWidth={strokeWidth * 1.32}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.28}
            fill="none"
            style={
              initiallyFinished
                ? { strokeDashoffset: 0 }
                : { opacity: 0 }
            }
          />
        ))}

        {/* Layer 4: crisp slightly-offset nib core for wet-ink richness */}
        <g transform="translate(0.14, 0.12)">
          {paths.map((d, i) => (
            <path
              key={`core-${i}`}
              ref={(el) => {
                coreRefs.current[i] = el;
              }}
              d={d}
              stroke={color}
              strokeWidth={strokeWidth * 0.56}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity={0.48}
              fill="none"
              style={
                initiallyFinished
                  ? { strokeDasharray: "none", strokeDashoffset: 0 }
                  : { opacity: 0 }
              }
            />
          ))}
        </g>

        {/* Ink pooling dots at stroke start and end */}
        {paths.map((_, i) => (
          <g key={`pools-${i}`}>
            <ellipse
              ref={(el) => {
                startPoolRefs.current[i] = el;
              }}
              fill={color}
              opacity={initiallyFinished ? 0.44 : 0}
              cx={0}
              cy={0}
              rx={0}
              ry={0}
            />
            <ellipse
              ref={(el) => {
                endPoolRefs.current[i] = el;
              }}
              fill={color}
              opacity={initiallyFinished ? 0.4 : 0}
              cx={0}
              cy={0}
              rx={0}
              ry={0}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

export default InkDrawing;
