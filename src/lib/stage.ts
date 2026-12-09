/** Shared with the scroll loop and the WebGL layer. Not React state. */
export const stage = {
  chapter: "intro",
  progress: 0,
  /** True until the first real scroll. The desk clip loops while this is set. */
  idle: true,
  /** 0–1 while the portal under the chair is opening, then fading into the fall. */
  portal: 0,
  arrow: 0,
  burst: 0,
  burstKind: "" as "" | "katon" | "amaterasu" | "kirin",
};
