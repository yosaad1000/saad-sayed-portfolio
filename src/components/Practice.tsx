"use client";

import { useLayoutEffect, useRef } from "react";
import { roles } from "@/data/site";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { motionReduced } from "@/lib/intro";

export function Practice() {
  const section = useRef<HTMLElement>(null);
  const rule = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (motionReduced()) return;
    const root = section.current;
    if (!root) return;
    const context = gsap.context(() => {
      if (rule.current) {
        gsap.fromTo(
          rule.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 40%",
              end: "bottom 70%",
              scrub: true,
            },
          },
        );
      }
      const links = root.querySelectorAll<HTMLAnchorElement>(".index-links a");
      links.forEach((link) => {
        const id = link.getAttribute("href")?.slice(1);
        const article = id ? document.getElementById(id) : null;
        if (!article) return;
        ScrollTrigger.create({
          trigger: article,
          start: "top 55%",
          end: "bottom 45%",
          toggleClass: { targets: link, className: "is-current" },
        });
      });
    }, root);
    return () => context.revert();
  }, []);

  const current = roles[0];
  const earlier = roles[1];
  const chapters = current.chapters ?? [];

  return (
    <section className="practice" id="practice" data-surface="paper" ref={section}>
      <p className="watermark" aria-hidden="true">
        QBITS
      </p>
      <header className="practice-head">
        <p className="kicker">Practice</p>
        <h2>Three systems inside one lab.</h2>
      </header>
      <div className="practice-layout">
        <aside className="practice-index">
          <p className="kicker">{current.title}</p>
          <p className="index-org">{current.org}</p>
          <p className="index-meta">
            {current.start} — {current.end}
            <br />
            {current.location}
          </p>
          <div className="index-links">
            <span className="index-rule" ref={rule} aria-hidden="true" />
            <ul>
            {chapters.map((chapter, index) => (
              <li key={chapter.id}>
                <a href={`#${chapter.id}`}>
                  {String(index + 1).padStart(2, "0")} {chapter.name}
                </a>
              </li>
            ))}
            </ul>
          </div>
        </aside>
        <div>
          {chapters.map((chapter) => (
            <article className="chapter" id={chapter.id} key={chapter.id}>
              <p className="kicker">{chapter.kicker}</p>
              <h3>{chapter.name}</h3>
              <p className="chapter-summary">{chapter.summary}</p>
              {chapter.stats.length > 0 ? (
                <div className="stats">
                  {chapter.stats.map((stat) => (
                    <p className="stat" key={stat.label}>
                      <b>{stat.value}</b>
                      <span>{stat.label}</span>
                    </p>
                  ))}
                </div>
              ) : null}
              <p className="tool-row">
                {chapter.tools.map((tool) => (
                  <span key={tool}>{tool}</span>
                ))}
              </p>
              <ol className="points">
                {chapter.points.map((point, index) => (
                  <li key={point}>
                    <span className="num">{String(index + 1).padStart(2, "0")}</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </div>
      {earlier ? (
        <div className="earlier">
          <div>
            <p className="kicker">Earlier</p>
            <h3>{earlier.org}</h3>
            <p className="index-meta">
              {earlier.title}
              <br />
              {earlier.start} — {earlier.end} · {earlier.location}
            </p>
          </div>
          <div>
            <p>{earlier.summary}</p>
            {earlier.points?.map((point) => (
              <p key={point}>{point}</p>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
