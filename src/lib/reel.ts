/** Five short clips. Desktop files are 1920×1080, phone files are 1280×720. */
export const clips = [
  { id: "desk", label: "Desk" },
  { id: "eye", label: "Eye" },
  { id: "clash", label: "Kunai" },
  { id: "ice", label: "Ice" },
  { id: "bow", label: "Susanoo" },
] as const;

export type ClipId = (typeof clips)[number]["id"];

export function videoSrc(tier: "d" | "m", id: ClipId) {
  return `/video/${tier}/${id}.mp4`;
}
