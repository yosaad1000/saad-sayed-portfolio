export function motionReduced() {
  if (typeof document === "undefined") return false;
  return (
    document.documentElement.classList.contains("reduce-motion") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** First visits on a machine that hydrated quickly get the intro. Slow hydrations skip it. */
export function introShouldPlay() {
  if (typeof document === "undefined") return false;
  if (document.documentElement.classList.contains("skip-intro")) return false;
  if (motionReduced()) return false;
  const start = Number(document.documentElement.dataset.introStart || Date.now());
  return Date.now() - start < 1600;
}

export function syncRootClasses() {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = window.matchMedia("(min-width: 960px)").matches;
  root.classList.add("js");
  root.dataset.tier = window.matchMedia("(max-width: 800px)").matches ? "m" : "d";
  root.classList.toggle("reduce-motion", reduce);
  if (reduce) root.classList.add("kunai-armed");
  root.classList.toggle("can-pin", wide && !reduce);
  let seen = false;
  try {
    seen = sessionStorage.getItem("ss-intro") === "1";
  } catch {
    seen = false;
  }
  if (reduce || seen) root.classList.add("skip-intro");
}
