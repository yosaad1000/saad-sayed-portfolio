"use client";

import { useEffect, useRef } from "react";

export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const el = dot.current;
    if (!el) return;
    if (root.classList.contains("reduce-motion")) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    root.classList.add("has-cursor");
    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let seen = false;
    let frame = 0;

    const onMove = (event: MouseEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!seen) {
        seen = true;
        cx = x;
        cy = y;
        el.style.opacity = "1";
      }
      root.classList.remove("using-keys");
    };

    const onOver = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const hot = target?.closest("[data-cursor]");
      const mode = hot?.getAttribute("data-cursor") ?? "";
      el.classList.toggle("is-hot", Boolean(mode));
      el.dataset.label = mode === "open" ? "Open" : mode === "mail" ? "Mail" : "";
    };

    const onLeave = (event: MouseEvent) => {
      if (!event.relatedTarget) el.style.opacity = "0";
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") root.classList.add("using-keys");
    };

    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mouseout", onLeave);
    window.addEventListener("keydown", onKey);
    frame = requestAnimationFrame(loop);

    return () => {
      root.classList.remove("has-cursor");
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mouseout", onLeave);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return <div className="cursor" ref={dot} aria-hidden="true" />;
}
