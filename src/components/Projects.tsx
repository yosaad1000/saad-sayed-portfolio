"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { projects } from "@/data/site";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Plate } from "@/components/Plates";

export function Projects() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const root = section.current;
    const row = track.current;
    if (!root || !row) return;

    let context: gsap.Context | null = null;
    const wide = window.matchMedia("(min-width: 960px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const setup = () => {
      context?.revert();
      trigger.current = null;
      const pin = wide.matches && !reduce.matches;
      document.documentElement.classList.toggle("can-pin", pin);
      if (!pin) return;

      context = gsap.context(() => {
        const tween = gsap.to(row, {
          x: () => -(row.scrollWidth - window.innerWidth),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${Math.max(row.scrollWidth - window.innerWidth, 1)}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        trigger.current = tween.scrollTrigger ?? null;
      }, root);
    };

    setup();
    wide.addEventListener("change", setup);
    reduce.addEventListener("change", setup);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("intro:unlock", onLoad);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      wide.removeEventListener("change", setup);
      reduce.removeEventListener("change", setup);
      window.removeEventListener("intro:unlock", onLoad);
      context?.revert();
    };
  }, []);

  function focusPanel(index: number) {
    const self = trigger.current;
    if (!self) return;
    const last = Math.max(projects.length - 1, 1);
    const progress = index / last;
    const top = self.start + (self.end - self.start) * progress;
    window.scrollTo({ top, behavior: "auto" });
  }

  return (
    <section className="projects" id="work" data-surface="night" ref={section} aria-label="Selected work">
      <div className="projects-bar">
        <span className="kicker">Selected work</span>
        <span className="progress" aria-hidden="true">
          <span ref={bar} />
        </span>
        <span className="hint hint-wide">Scroll</span>
        <span className="kicker">{String(projects.length).padStart(2, "0")}</span>
      </div>
      <div className="projects-viewport" data-lenis-prevent>
        <div className="project-track" ref={track}>
          {projects.map((project, index) => (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className="project-panel"
              data-cursor="open"
              onFocus={() => focusPanel(index)}
            >
              <div className="plate">
                <Plate slug={project.slug} />
              </div>
              <div>
                <div className="panel-kicker">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{project.kicker}</span>
                </div>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
                <div className="stack-row">
                  {project.stack.slice(0, 5).map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div className="panel-go">Case</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
