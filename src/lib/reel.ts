export type ReelChapter = {
  id: string;
  pace?: "run";
  leak?: boolean;
  impact?: boolean;
  chroma?: boolean;
  arm?: boolean;
};

/** One short-GOP file per chapter, in scroll order. */
export const reel: ReelChapter[] = [
  { id: "intro" },
  { id: "fall", pace: "run", leak: true },
  { id: "eye", chroma: true },
  { id: "clash", impact: true },
  { id: "mark", arm: true },
  { id: "ice", pace: "run", leak: true, arm: true },
  { id: "fire", pace: "run", leak: true, arm: true },
  { id: "forest", pace: "run", leak: true, arm: true },
  { id: "night", arm: true },
  { id: "finale", arm: true },
];

export function videoSrc(tier: "d" | "m", id: string) {
  return `/video/${tier}/${id}.mp4`;
}
