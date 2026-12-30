import allure from "@/data/hands/allure.json";
import nixish from "@/data/hands/nixish.json";
import { hashSeed, mapPath, mulberry32, splitSubpaths } from "@/lib/svgPath";

export type HandFontName = "allure" | "nixish";

export type HandFont = {
  unitsPerEm: number;
  ascent: number;
  glyphs: Record<string, { w: number; d: string }>;
};

export type LaidStroke = {
  d: string;
  lengthHint: number;
};

export type LaidLine = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  strokes: LaidStroke[];
};

export type LayoutOptions = {
  text: string;
  font: HandFontName;
  size: number;
  x: number;
  y: number;
  maxWidth: number;
  lineHeight?: number;
  seed?: string;
};

const FONTS: Record<HandFontName, HandFont> = {
  allure: allure as HandFont,
  nixish: nixish as HandFont,
};

export function getHandFont(name: HandFontName) {
  return FONTS[name];
}

function glyphFor(font: HandFont, char: string) {
  return font.glyphs[char] ?? font.glyphs["?"] ?? { w: font.unitsPerEm * 0.5, d: "" };
}

export function measureText(text: string, fontName: HandFontName, size: number) {
  const font = getHandFont(fontName);
  const scale = size / font.unitsPerEm;
  let width = 0;
  for (const char of text) width += glyphFor(font, char).w * scale;
  return width;
}

export function wrapText(
  text: string,
  fontName: HandFontName,
  size: number,
  maxWidth: number,
) {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const next = `${current} ${words[i]}`;
      if (measureText(next, fontName, size) <= maxWidth) current = next;
      else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function estimateLength(d: string) {
  const nums = d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/g)?.map(Number) ?? [];
  let length = 0;
  let x = 0;
  let y = 0;
  let i = 0;
  const cmds = d.match(/[MLC]/g) ?? [];
  for (const cmd of cmds) {
    if (cmd === "M") {
      x = nums[i++];
      y = nums[i++];
    } else if (cmd === "L") {
      const nx = nums[i++];
      const ny = nums[i++];
      length += Math.hypot(nx - x, ny - y);
      x = nx;
      y = ny;
    } else {
      const x1 = nums[i++];
      const y1 = nums[i++];
      const x2 = nums[i++];
      const y2 = nums[i++];
      const nx = nums[i++];
      const ny = nums[i++];
      length +=
        Math.hypot(x1 - x, y1 - y) +
        Math.hypot(x2 - x1, y2 - y1) +
        Math.hypot(nx - x2, ny - y2);
      x = nx;
      y = ny;
    }
  }
  return length;
}

export function layoutHandwriting(options: LayoutOptions): LaidLine[] {
  const font = getHandFont(options.font);
  const scale = options.size / font.unitsPerEm;
  const lineHeight = options.lineHeight ?? options.size * 1.38;
  const lines = wrapText(options.text, options.font, options.size, options.maxWidth);
  const rand = mulberry32(hashSeed(options.seed ?? options.text));

  return lines.map((line, lineIndex) => {
    const baseline = options.y + lineIndex * lineHeight;
    const wobble = (rand() - 0.5) * options.size * 0.045;
    const strokes: LaidStroke[] = [];
    let cursor = options.x;
    let width = 0;

    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      const glyph = glyphFor(font, char);
      const drift = (rand() - 0.5) * options.size * 0.03;
      const rise = wobble + Math.sin((lineIndex + i) * 0.7) * options.size * 0.018;
      if (glyph.d) {
        const transformed = mapPath(glyph.d, (gx, gy) => ({
          x: cursor + gx * scale + drift,
          y: baseline + (gy - font.ascent) * scale + rise,
        }));
        for (const sub of splitSubpaths(transformed)) {
          strokes.push({ d: sub, lengthHint: estimateLength(sub) });
        }
      }
      const advance = glyph.w * scale * (0.98 + rand() * 0.04);
      cursor += advance;
      width += advance;
    }

    return {
      text: line,
      x: options.x,
      y: baseline,
      width,
      height: lineHeight,
      strokes,
    };
  });
}

export function linesHeight(lines: LaidLine[], size: number) {
  if (lines.length === 0) return 0;
  return lines.length * (lines[0]?.height ?? size * 1.38);
}
