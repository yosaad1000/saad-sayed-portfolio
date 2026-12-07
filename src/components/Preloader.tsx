"use client";

import { useLayoutEffect, useRef } from "react";
import { introShouldPlay } from "@/lib/intro";

function finish(node: HTMLElement | null) {
  try {
    sessionStorage.setItem("ss-intro", "1");
  } catch {
    /* private mode */
  }
  document.documentElement.classList.add("intro-leave");
  window.dispatchEvent(new Event("intro:done"));
  window.setTimeout(() => {
    document.documentElement.classList.add("skip-intro");
    node?.remove();
    window.dispatchEvent(new Event("intro:unlock"));
  }, 760);
}

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const rule = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const rootEl = document.documentElement;
    if (rootEl.classList.contains("skip-intro") || !introShouldPlay()) {
      rootEl.classList.add("skip-intro");
      window.dispatchEvent(new Event("intro:done"));
      window.dispatchEvent(new Event("intro:unlock"));
      return;
    }

    rootEl.classList.add("intro-js");
    const started = performance.now();
    const duration = 680;
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(eased * 100);
      if (count.current) count.current.textContent = String(value).padStart(3, "0");
      if (rule.current) rule.current.style.transform = `scaleX(${eased})`;
      if (t < 1) frame = requestAnimationFrame(tick);
      else finish(root.current);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloader-top">
        <span>Saad Sayed</span>
        <span>Portfolio</span>
      </div>
      <span className="preloader-count" ref={count}>
        000
      </span>
      <div className="preloader-bottom">
        <span>AI Engineer</span>
        <span>Qbits Labs</span>
      </div>
      <span className="preloader-rule" ref={rule} />
    </div>
  );
}
