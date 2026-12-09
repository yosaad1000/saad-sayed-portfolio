export type Span = { scene: string; from: number; to: number };

export type ReelChapter = {
  id: string;
  spans: Span[];
  pace?: "run";
  leak?: boolean;
  impact?: boolean;
  chroma?: boolean;
  arm?: boolean;
};

export const reel: ReelChapter[] = [
  { id: "intro", spans: [{ scene: "desk", from: 0, to: 1 }] },
  { id: "fall", spans: [{ scene: "fall", from: 0, to: 1 }], pace: "run", leak: true },
  { id: "eye", spans: [{ scene: "eye", from: 0, to: 1 }], chroma: true },
  { id: "clash", spans: [{ scene: "clash", from: 0, to: 1 }], impact: true },
  { id: "mark", spans: [{ scene: "mark", from: 0, to: 1 }], arm: true },
  {
    id: "ice",
    spans: [{ scene: "ice", from: 0, to: 0.64 }],
    pace: "run",
    leak: true,
    arm: true,
  },
  {
    id: "fire",
    spans: [
      { scene: "ice", from: 0.64, to: 1 },
      { scene: "burn", from: 0, to: 0.36 },
    ],
    pace: "run",
    leak: true,
    arm: true,
  },
  {
    id: "forest",
    spans: [
      { scene: "burn", from: 0.36, to: 1 },
      { scene: "woods", from: 0, to: 0.5 },
    ],
    pace: "run",
    leak: true,
    arm: true,
  },
  {
    id: "night",
    spans: [{ scene: "woods", from: 0.5, to: 1 }],
    pace: "run",
    leak: true,
    arm: true,
  },
  { id: "finale", spans: [{ scene: "army", from: 0, to: 1 }], arm: true },
];

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function resolveFrame(
  chapter: ReelChapter,
  progress: number,
  counts: Record<string, number>,
) {
  const weights = chapter.spans.map((span) => Math.max(0.0001, span.to - span.from));
  const sum = weights.reduce((total, weight) => total + weight, 0);
  let cursor = clamp(progress) * sum;

  for (let index = 0; index < chapter.spans.length; index += 1) {
    const span = chapter.spans[index];
    const weight = weights[index];
    if (cursor <= weight || index === chapter.spans.length - 1) {
      const local = Math.min(1, Math.max(0, cursor / weight));
      const t = span.from + local * (span.to - span.from);
      const count = Math.max(1, counts[span.scene] ?? 1);
      return {
        scene: span.scene,
        index: Math.min(count - 1, Math.max(0, Math.round(t * (count - 1)))),
      };
    }
    cursor -= weight;
  }

  return { scene: chapter.spans[0].scene, index: 0 };
}

export function upcomingScene(chapter: ReelChapter, scene: string) {
  const spanIndex = chapter.spans.findIndex((span) => span.scene === scene);
  if (spanIndex >= 0 && chapter.spans[spanIndex + 1]) return chapter.spans[spanIndex + 1].scene;
  const chapterIndex = reel.findIndex((item) => item.id === chapter.id);
  return reel[chapterIndex + 1]?.spans[0]?.scene ?? null;
}
