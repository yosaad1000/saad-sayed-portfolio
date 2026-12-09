/**
 * All-intra H.264 scrubs. A keyframe on every frame so currentTime seeks land on the picture.
 * Desktop is 960px CRF 26. Phones are 540px CRF 30.
 * CLIP_DIR points at the generated source clips.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const clipDir = process.env.CLIP_DIR ?? "/home/ubuntu/.cursor/projects/agent/uploads";
const outRoot = join(root, "public", "video");

const files = {
  desk: "01_desk_6f18.mp4",
  fall: "02_portal_fall_89da.mp4",
  eye: "03_sharingan_6672.mp4",
  clash: "04_deflect_930e.mp4",
  mark: "05_kunai_3f02.mp4",
  ice: "06a_ice_to_fire_5580.mp4",
  burn: "06b_fire_to_forest_3dd7.mp4",
  woods: "06c_forest_to_night_b5b7.mp4",
  skel: "07a_skeleton_d0c3.mp4",
  skelFull: "07b_skeleton_full_ff6a.mp4",
  armor: "07c_armor_fcbc.mp4",
  complete: "07d_complete_73b2.mp4",
  bow: "08a_bow_4e93.mp4",
  arrow: "08b_arrow_2d8e.mp4",
};

function duration(name) {
  const out = execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "csv=p=0",
    join(clipDir, files[name]),
  ], { encoding: "utf8" });
  return Number(out.trim());
}

const dur = Object.fromEntries(Object.keys(files).map((name) => [name, duration(name)]));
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
  { id: "d", scale: "960:-2", crf: "26" },
  { id: "m", scale: "540:-2", crf: "30" },
];

function encode(parts, tier, dest) {
  const args = ["-y"];
  const used = [];
  for (const part of parts) {
    if (!used.includes(part.file)) used.push(part.file);
  }
  const indexOf = Object.fromEntries(used.map((file, index) => [file, index]));
  for (const file of used) args.push("-i", join(clipDir, files[file]));

  const labels = parts.map((part, index) => {
    const input = indexOf[part.file];
    const tag = `p${index}`;
    return {
      tag,
      chain: `[${input}:v]trim=start=${part.start.toFixed(3)}:end=${part.end.toFixed(3)},setpts=PTS-STARTPTS,fps=24[${tag}]`,
    };
  });
  const concat = labels.map((item) => `[${item.tag}]`).join("");
  const filter = `${labels.map((item) => item.chain).join(";")};${concat}concat=n=${parts.length}:v=1:a=0,scale=${tier.scale},format=yuv420p[v]`;
  args.push(
    "-filter_complex", filter,
    "-map", "[v]",
    "-an",
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-g", "1",
    "-keyint_min", "1",
    "-sc_threshold", "0",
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
    "-y", "-ss", ss, "-i", join(clipDir, files[file]),
    "-frames:v", "1",
    "-vf", "scale=960:-2:flags=lanczos",
    "-c:v", "libwebp", "-quality", "62",
    join(stillDir, `${id}.webp`),
  ], { stdio: "ignore" });
}
console.log("stills written");
