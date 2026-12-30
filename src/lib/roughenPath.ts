import { hashSeed, mulberry32, round } from "@/lib/svgPath";

const COMMAND = /[MmLlHhVvCcSsQqTtAaZz]/;

type Token = { cmd: string; nums: number[] };

function tokenize(d: string): Token[] {
  const parts = d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const tokens: Token[] = [];
  let current: Token | null = null;
  for (const part of parts) {
    if (COMMAND.test(part) && part.length === 1) {
      current = { cmd: part, nums: [] };
      tokens.push(current);
    } else if (current) {
      current.nums.push(Number(part));
    }
  }
  return tokens;
}

function arity(cmd: string) {
  switch (cmd.toUpperCase()) {
    case "H":
    case "V":
      return 1;
    case "M":
    case "L":
    case "T":
      return 2;
    case "S":
    case "Q":
      return 4;
    case "C":
      return 6;
    case "A":
      return 7;
    default:
      return 0;
  }
}

function jitter(rand: () => number, amount: number) {
  return (rand() - 0.5) * 2 * amount;
}

/**
 * Deterministic hand-sketch roughening: coordinate wobble, slight
 * overshoot at stroke ends, and a tiny overlapping restart tick.
 */
export function roughenPath(d: string, seedKey: string, amount = 1.15): string {
  const rand = mulberry32(hashSeed(seedKey + d));
  const tokens = tokenize(d);
  if (tokens.length === 0) return d;

  const out: string[] = [];
  let lastX = 0;
  let lastY = 0;
  let startX = 0;
  let startY = 0;

  for (const token of tokens) {
    const upper = token.cmd.toUpperCase();
    const relative = token.cmd !== upper;
    if (upper === "Z") {
      out.push("Z");
      lastX = startX;
      lastY = startY;
      continue;
    }

    const step = arity(token.cmd);
    if (step === 0) continue;
    const groups = Math.max(1, Math.floor(token.nums.length / step));
    for (let g = 0; g < groups; g += 1) {
      const slice = token.nums.slice(g * step, g * step + step);
      const cmd = g === 0 ? token.cmd : upper === "M" ? (relative ? "l" : "L") : token.cmd;
      const wobble = amount * (upper === "M" ? 0.55 : 1);
      const nums = slice.map((n, i) => {
        if (upper === "A" && (i === 0 || i === 1 || i === 2 || i === 3 || i === 4)) {
          return n;
        }
        return n + jitter(rand, wobble);
      });

      if (upper === "H") {
        lastX = relative ? lastX + nums[0] : nums[0];
      } else if (upper === "V") {
        lastY = relative ? lastY + nums[0] : nums[0];
      } else if (upper === "A") {
        lastX = relative ? lastX + nums[5] : nums[5];
        lastY = relative ? lastY + nums[6] : nums[6];
      } else {
        const x = nums[nums.length - 2];
        const y = nums[nums.length - 1];
        lastX = relative ? lastX + x : x;
        lastY = relative ? lastY + y : y;
      }

      if (upper === "M" && g === 0) {
        startX = lastX;
        startY = lastY;
      }

      out.push(`${cmd} ${nums.map((n) => round(n)).join(" ")}`);
    }
  }

  const overshoot = 1.4 + rand() * 1.8;
  const ox = lastX + jitter(rand, overshoot);
  const oy = lastY + jitter(rand, overshoot);
  out.push(`L ${round(ox)} ${round(oy)}`);

  if (rand() > 0.35) {
    const tick = 1.1 + rand() * 1.4;
    out.push(
      `M ${round(startX + jitter(rand, 0.8))} ${round(startY + jitter(rand, 0.8))} L ${round(startX + tick)} ${round(startY + jitter(rand, tick))}`,
    );
  }

  return out.join(" ");
}

export function roughenPaths(paths: string[], seedKey: string) {
  return paths.map((path, index) => roughenPath(path, `${seedKey}:${index}`));
}
