/**
 * Scroll-scrub encodes from the 2560x1440 mezzanines.
 * Desktop is 1920x1080. Phones are 1280x720.
 * Short GOP (a keyframe every 6 frames, no B-frames) so currentTime stays exact
 * without the cost of an all-intra file.
 *
 * MEZZ_DIR is the directory of {desk,fall,eye,...}.mp4 files.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mezzDir = process.env.MEZZ_DIR ?? "/tmp/mezz";
const outRoot = join(root, "public", "video");

const files = [
  "desk", "fall", "eye", "clash", "mark", "ice", "burn", "woods",
  "skel", "skelFull", "armor", "complete", "bow", "arrow",
];

for (const name of files) {
  const path = join(mezzDir, `${name}.mp4`);
  if (!existsSync(path)) {
    console.error(`missing mezzanine ${path}`);
    process.exit(1);
  }
}

function duration(name) {
  const out = execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "csv=p=0",
    join(mezzDir, `${name}.mp4`),
  ], { encoding: "utf8" });
  return Number(out.trim());
}

const dur = Object.fromEntries(files.map((name) => [name, duration(name)]));
const frame = 1 / 24;

/** @type {Record<string, { file: string, start: number, end: number }[]>} */
const chapters = {
  intro: [{ file: "desk", start: 0, end: dur.desk }],
  fall: [{ file: "fall", start: frame, end: dur.fall }],
  eye: [{ file: "eye", start: frame, end: dur.eye }],
  clash: [{ file: "clash", start: 0, end: dur.clash }],
  mark: [{ file: "mark", start: frame, end: dur.mark }],
  ice: [{ file: "ice", start: 0, end: dur.ice * 0.64 }],
  fire: [
    { file: "ice", start: dur.ice * 0.64, end: dur.ice },
    { file: "burn", start: frame, end: dur.burn * 0.36 },
  ],
  forest: [
    { file: "burn", start: dur.burn * 0.36, end: dur.burn },
    { file: "woods", start: frame, end: dur.woods * 0.5 },
  ],
  night: [{ file: "woods", start: dur.woods * 0.5, end: dur.woods }],
  // 07a–08b share a frame at each cut. Drop that frame so the scrub doesn't stutter.
  finale: [
    { file: "skel", start: 0, end: dur.skel },
    { file: "skelFull", start: frame, end: dur.skelFull },
    { file: "armor", start: frame, end: dur.armor },
    { file: "complete", start: frame, end: dur.complete },
    { file: "bow", start: frame, end: dur.bow },
    { file: "arrow", start: frame, end: dur.arrow },
  ],
};

const posters = {
  intro: ["desk", "2"],
  fall: ["fall", "3.2"],
  eye: ["eye", "3.6"],
  clash: ["clash", "3.6"],
  mark: ["mark", "3.5"],
  ice: ["ice", "1.1"],
  fire: ["ice", "5.1"],
  forest: ["woods", "1.2"],
  night: ["woods", "4.8"],
  finale: ["complete", "6"],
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
    const size = statSync(dest).size;
    console.log(`${tier.id} ${id} ${(size / 1024).toFixed(0)}KB`);
  }
}

const stillDir = join(root, "public", "still");
mkdirSync(stillDir, { recursive: true });
for (const [id, [file, ss]] of Object.entries(posters)) {
  execFileSync("ffmpeg", [
    "-y", "-ss", ss, "-i", join(mezzDir, `${file}.mp4`),
    "-frames:v", "1",
    "-vf", "scale=1920:1080:flags=lanczos",
    "-c:v", "libwebp", "-quality", "76",
    join(stillDir, `${id}.webp`),
  ], { stdio: "ignore" });
}
console.log("stills written");
