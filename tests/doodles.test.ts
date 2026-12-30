import { describe, expect, it } from "vitest";
import { doodleKeys, doodleLabels, doodles } from "../src/data/doodles";

const VALID_PATH_RE = /^M[\s0-9.,+\-MLHVCSQTAZmlhvcsqtaz]*$/;
const VIEWBOX_RE = /^0\s+0\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)$/;

const REQUIRED_DOODLES = [
  "laptop",
  "faceScan",
  "rocket",
  "coffeeCup",
  "lightBulb",
  "graduationCap",
  "paperPlane",
  "envelope",
  "heart",
  "starCluster",
  "curlyArrow",
  "underlineSwash",
  "marginFlourish",
  "hoodieFigure",
  "bookStack",
  "brainCircuit",
];

describe("doodles data", () => {
  it("contains at least 14 doodles and includes all 16 requested sketches", () => {
    expect(doodleKeys.length).toBeGreaterThanOrEqual(14);
    for (const key of REQUIRED_DOODLES) {
      expect(doodles[key], `Missing doodle "${key}"`).toBeDefined();
      expect(doodleLabels[key], `Missing label for "${key}"`).toBeTruthy();
    }
  });

  it("gives every doodle a valid positive viewBox of the form '0 0 W H'", () => {
    for (const [key, entry] of Object.entries(doodles)) {
      const match = entry.viewBox.match(VIEWBOX_RE);
      expect(match, `Invalid viewBox for "${key}": ${entry.viewBox}`).not.toBeNull();
      const width = Number(match![1]);
      const height = Number(match![2]);
      expect(width, `Non-positive width for "${key}"`).toBeGreaterThan(0);
      expect(height, `Non-positive height for "${key}"`).toBeGreaterThan(0);
    }
  });

  it("has non-empty SVG paths starting with M and containing only valid path characters", () => {
    for (const [key, entry] of Object.entries(doodles)) {
      expect(entry.paths.length, `Doodle "${key}" has no paths`).toBeGreaterThan(0);
      entry.paths.forEach((d, idx) => {
        const trimmed = d.trim();
        expect(trimmed.length, `Empty path ${idx} in "${key}"`).toBeGreaterThan(1);
        expect(
          trimmed.startsWith("M"),
          `Path ${idx} in "${key}" must start with M: ${trimmed}`,
        ).toBe(true);
        expect(
          VALID_PATH_RE.test(trimmed),
          `Path ${idx} in "${key}" contains invalid characters: ${trimmed}`,
        ).toBe(true);
      });
    }
  });

  it("keeps the faceScan line away from the eye band", () => {
    const scan = doodles.faceScan.paths.at(-1) ?? "";
    const ys = [...scan.matchAll(/-?\d*\.?\d+/g)].map(Number).filter((_, i) => i % 2 === 1);
    expect(ys.length).toBeGreaterThan(0);
    expect(Math.min(...ys)).toBeGreaterThan(68);
  });
});
