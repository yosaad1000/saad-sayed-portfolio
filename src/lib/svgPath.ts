export type Point = { x: number; y: number };

const TOKEN = /[MLC]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi;

export function mapPath(
  d: string,
  fn: (x: number, y: number) => Point,
): string {
  if (!d) return "";
  const tokens = d.match(TOKEN) ?? [];
  const out: string[] = [];
  let i = 0;
  let cmd = "";
  const num = () => Number(tokens[i++]);
  const pt = () => {
    const p = fn(num(), num());
    return `${round(p.x)},${round(p.y)}`;
  };

  while (i < tokens.length) {
    const token = tokens[i];
    if (/^[MLC]$/i.test(token)) {
      cmd = token.toUpperCase();
      i += 1;
      out.push(cmd);
      continue;
    }
    if (cmd === "M" || cmd === "L") {
      out.push(pt());
    } else if (cmd === "C") {
      out.push(`${pt()} ${pt()} ${pt()}`);
    } else {
      i += 1;
    }
  }
  return out.join(" ");
}

export function splitSubpaths(d: string): string[] {
  if (!d) return [];
  return d
    .split(/(?=M)/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function round(n: number) {
  return Math.round(n * 100) / 100;
}

export function hashSeed(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
