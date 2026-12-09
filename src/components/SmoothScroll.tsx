"use client";

import { useEffect, useLayoutEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis";
import { syncRootClasses } from "@/lib/intro";

function Boot() {
  useLayoutEffect(() => {
    syncRootClasses();
  }, []);
  return null;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    let lenis: Lenis | null = null;
    let ticker: ((time: number) => void) | null = null;

    const start = () => {
      if (lenis) return;
      if (document.documentElement.classList.contains("reduce-motion")) return;
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        anchors: { offset: 0 },
        autoRaf: false,
        stopInertiaOnNavigate: true,
      });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      ticker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    if (document.documentElement.classList.contains("skip-intro")) start();
    else window.addEventListener("intro:unlock", start, { once: true });

    return () => {
      window.removeEventListener("intro:unlock", start);
      if (ticker) gsap.ticker.remove(ticker);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <>
      <Boot />
      {children}
    </>
  );
}
