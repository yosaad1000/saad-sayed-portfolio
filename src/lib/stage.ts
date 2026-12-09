/** Shared with the scroll loop and the WebGL layer. Not React state. */
export const stage = {
  chapter: "intro",
  progress: 0,
  arrow: 0,
  burst: 0,
  burstKind: "" as "" | "katon" | "amaterasu" | "kirin" | "wood" | "ice",
  pointerX: 0.5,
  pointerY: 0.5,
  /** 0–1, how fast the page is scrolling. */
  velocity: 0,
  /** Click impulse. Decays every frame. */
  pulse: 0,
  /** Lightning flash. Decays every frame. */
  flash: 0,
  /** 0–4 while a hidden arena cast is running, otherwise -1. */
  jutsu: -1,
};
