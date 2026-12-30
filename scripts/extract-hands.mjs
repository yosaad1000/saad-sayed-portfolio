/**
 * Build compact single-stroke font JSON from EMS SVG fonts.
 * EMS fonts are SIL OFL 1.1 (Sheldon B. Michaels / Windell H. Oskay).
 *
 * Usage: node scripts/extract-hands.mjs /path/to/svg_fonts
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const srcDir = process.argv[2];
if (!srcDir) {
  console.error("Usage: node scripts/extract-hands.mjs /path/to/svg_fonts");
  process.exit(1);
}

const fonts = [
  { file: "EMSAllure.svg", out: "allure.json", ascent: 800 },
  { file: "EMSNixish.svg", out: "nixish.json", ascent: 800 },
];

function decodeEntities(value) {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function flipPath(d, ascent) {
  const tokens = d.match(/[MLC]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [];
  const out = [];
  let i = 0;
  let cmd = "";
  const num = () => Number(tokens[i++]);
  const fy = (y) => Math.round((ascent - y) * 100) / 100;
  const fx = (x) => Math.round(x * 100) / 100;

  while (i < tokens.length) {
    const token = tokens[i];
    if (/^[MLC]$/i.test(token)) {
      cmd = token.toUpperCase();
      i += 1;
      out.push(cmd);
      continue;
    }
    if (cmd === "M" || cmd === "L") {
      const x = num();
      const y = num();
      out.push(`${fx(x)},${fy(y)}`);
    } else if (cmd === "C") {
      const x1 = num();
      const y1 = num();
      const x2 = num();
      const y2 = num();
      const x = num();
      const y = num();
      out.push(`${fx(x1)},${fy(y1)} ${fx(x2)},${fy(y2)} ${fx(x)},${fy(y)}`);
    } else {
      throw new Error(`Unexpected token ${token} in path`);
    }
  }
  return out.join(" ").replace(/([MLC]) /g, "$1");
}

function extract(file, ascent) {
  const svg = readFileSync(join(srcDir, file), "utf8");
  const glyphs = {};
  const re =
    /<glyph\b([^>]*)\/>/g;
  let match;
  while ((match = re.exec(svg))) {
    const attrs = match[1];
    const unicode = /unicode="([^"]*)"/.exec(attrs)?.[1];
    const adv = /horiz-adv-x="([^"]*)"/.exec(attrs)?.[1];
    const d = /(?:^|\s)d="([^"]*)"/.exec(attrs)?.[1];
    if (!unicode) continue;
    const char = decodeEntities(unicode);
    if (char.length !== 1) continue;
    const code = char.codePointAt(0);
    const keep =
      (code >= 32 && code <= 126) ||
      char === "–" ||
      char === "—" ||
      char === "‘" ||
      char === "’" ||
      char === "“" ||
      char === "”";
    if (!keep) continue;
    glyphs[char] = {
      w: adv ? Number(adv) : 500,
      d: d ? flipPath(d, ascent) : "",
    };
  }
  if (!glyphs[" "]) glyphs[" "] = { w: 378, d: "" };
  return { unitsPerEm: 1000, ascent, glyphs };
}

const dest = new URL("../src/data/hands/", import.meta.url);
mkdirSync(dest, { recursive: true });

for (const font of fonts) {
  const data = extract(font.file, font.ascent);
  const count = Object.keys(data.glyphs).length;
  writeFileSync(new URL(font.out, dest), JSON.stringify(data));
  console.log(`${font.out}: ${count} glyphs`);
}
