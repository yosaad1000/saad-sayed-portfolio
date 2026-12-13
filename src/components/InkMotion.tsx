"use client";

import { useEffect } from "react";

export function InkMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = [...document.querySelectorAll<HTMLElement>(".panel, .film")];
    if (reduce || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-in"));
      root.classList.add("js");
      if (reduce) root.classList.add("reduce");
      return;
    }
    const view = window.innerHeight * 0.94;
    nodes.forEach((node) => {
      const box = node.getBoundingClientRect();
      if (box.top < view && box.bottom > 0) node.classList.add("is-in");
    });
    root.classList.add("js");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
    );
    nodes.forEach((node) => {
      if (!node.classList.contains("is-in")) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
