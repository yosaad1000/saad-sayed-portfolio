"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import type { Project } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { motionReduced } from "@/lib/intro";
import { Magnetic } from "@/components/Magnetic";

export function ProjectView({
  project,
  index,
  total,
  next,
}: {
  project: Project;
  index: number;
  total: number;
  next: Project;
}) {
  const title = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    if (motionReduced()) return;
    const node = title.current;
    if (!node) return;
    const context = gsap.context(() => {
      gsap.from(node, { y: 28, autoAlpha: 0, duration: 0.8, ease: "power3.out" });
    });
    return () => context.revert();
  }, []);

  return (
    <article>
      <header className="case-hero" data-surface="night">
        <Link className="back" href="/#work">
          Index
        </Link>
        <p className="kicker" style={{ marginTop: "1.4rem" }}>
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {project.kicker}
        </p>
        <h1 ref={title}>{project.name}</h1>
        <p className="lede">{project.summary}</p>
      </header>
      <div className="case-body" data-surface="paper">
        <dl className="case-facts">
          <div>
            <dt>Year</dt>
            <dd>{project.year}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{project.stack.join(", ")}</dd>
          </div>
          {project.links.map((link) => (
            <div key={link.href}>
              <dt>{link.label}</dt>
              <dd>
                <a href={link.href}>{link.href.replace(/^https?:\/\//, "")}</a>
              </dd>
            </div>
          ))}
        </dl>
        <ol className="points case-points">
          {project.highlights.map((highlight, item) => (
            <li key={highlight}>
              <span className="num">{String(item + 1).padStart(2, "0")}</span>
              <span>{highlight}</span>
            </li>
          ))}
        </ol>
      </div>
      <Magnetic className="next-case" href={`/work/${next.slug}`} data-cursor="open">
        <span>Next</span>
        <strong>{next.name}</strong>
      </Magnetic>
    </article>
  );
}
