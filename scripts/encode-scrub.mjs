/**
 * Scroll-scrub encodes for the five clips on the page.
 * Desktop is 1920x1080, CRF 18. Phones are 1280x720, CRF 23.
 * A keyframe every six frames and no B-frames keep seeks on the requested picture.
 *
 * MEZZ_DIR holds {desk,eye,clash,ice,bow}.mp4.
 * The bow mezzanine is the finished Susanoo drawing the bow, not the full finale.
 * Manga panels in public/manga are separate stills and are not produced here.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mezzDir = process.env.MEZZ_DIR ?? "/tmp/mezz";
const outRoot = join(root, "public", "video");
const files = ["desk", "eye", "clash", "ice", "bow"];

for (const name of files) {
  const path = join(mezzDir, `${name}.mp4`);
  if (!existsSync(path)) {
    console.error(`missing mezzanine ${path}`);
    process.exit(1);
  }
}

function duration(name) {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(mezzDir, `${name}.mp4`)],
    { encoding: "utf8" },
  );
  return Number(out.trim());
}

const dur = Object.fromEntries(files.map((name) => [name, duration(name)]));
const frame = 1 / 24;

/** @type {Record<string, { file: string, start: number, end: number }[]>} */
const chapters = {
  desk: [{ file: "desk", start: 0, end: dur.desk }],
  eye: [{ file: "eye", start: frame, end: dur.eye }],
  clash: [{ file: "clash", start: 0, end: dur.clash }],
  ice: [{ file: "ice", start: 0, end: dur.ice * 0.64 }],
  bow: [{ file: "bow", start: 0, end: dur.bow }],
};

const posters = {
  desk: ["desk", "1.25"],
  eye: ["eye", "3.2"],
  clash: ["clash", "4.2"],
  ice: ["ice", "1.6"],
  bow: ["bow", "4.3"],
};

const tiers = [
  { id: "d", scale: "1920:1080", crf: process.env.CRF_D ?? "18" },
  { id: "m", scale: "1280:720", crf: process.env.CRF_M ?? "23" },
];

const gop = process.env.GOP ?? "6";

function encode(parts, tier, dest) {
  const args = ["-y"];
  const used = [];
  for (const part of parts) {
    if (!used.includes(part.file)) used.push(part.file);
  }
  const indexOf = Object.fromEntries(used.map((file, index) => [file, index]));
  for (const file of used) args.push("-i", join(mezzDir, `${file}.mp4`));
  const labels = parts.map((part, index) => {
    const input = indexOf[part.file];
    const tag = `p${index}`;
    return {
      tag,
      chain: `[${input}:v]trim=start=${part.start.toFixed(3)}:end=${part.end.toFixed(3)},setpts=PTS-STARTPTS,fps=24[${tag}]`,
    };
  });
  const concat = labels.map((item) => `[${item.tag}]`).join("");
  const filter = `${labels.map((item) => item.chain).join(";")};${concat}concat=n=${parts.length}:v=1:a=0,scale=${tier.scale}:flags=lanczos,format=yuv420p[v]`;
  args.push(
    "-filter_complex", filter,
    "-map", "[v]",
    "-an",
    "-c:v", "libx264",
    "-preset", "medium",
    "-tune", "animation",
    "-profile:v", "high",
    "-g", gop,
    "-keyint_min", gop,
    "-sc_threshold", "0",
    "-bf", "0",
    "-pix_fmt", "yuv420p",
    "-crf", tier.crf,
    "-movflags", "+faststart",
    dest,
  );
  execFileSync("ffmpeg", args, { stdio: "ignore" });
}

rmSync(outRoot, { recursive: true, force: true });
for (const tier of tiers) {
  const dir = join(outRoot, tier.id);
  mkdirSync(dir, { recursive: true });
  for (const [id, parts] of Object.entries(chapters)) {
    const dest = join(dir, `${id}.mp4`);
    encode(parts, tier, dest);
    console.log(`${tier.id} ${id} ${(statSync(dest).size / 1024).toFixed(0)}KB`);
  }
}

const stillDir = join(root, "public", "poster");
mkdirSync(stillDir, { recursive: true });
for (const [id, [file, ss]] of Object.entries(posters)) {
  execFileSync("ffmpeg", [
    "-y", "-ss", ss, "-i", join(mezzDir, `${file}.mp4`),
    "-frames:v", "1",
    "-vf", "scale=1200:-1:flags=lanczos",
    "-c:v", "libwebp", "-quality", "72",
    join(stillDir, `${id}.webp`),
  ], { stdio: "ignore" });
}
console.log("posters written");
