"use client";

import { useLayoutEffect, useRef } from "react";
import { statement } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { motionReduced } from "@/lib/intro";

export function Statement() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (motionReduced()) return;
    const root = ref.current;
    if (!root) return;
    const context = gsap.context(() => {
      const words = root.querySelectorAll(".word-inner");
      gsap.set(words, { yPercent: 110 });
      gsap.to(words, {
        yPercent: 0,
        duration: 0.9,
        stagger: 0.035,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 78%",
        },
      });
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section className="statement" id="statement" data-surface="paper" ref={ref}>
      <div className="statement-inner">
        {statement.lines.map((line, index) => {
          const Tag = index === 0 ? "h2" : "p";
          return (
            <Tag className="statement-line" key={line}>
              {line.split(" ").map((word) => (
                <span className="word" key={word}>
                  <span className="word-inner">{word}</span>
                </span>
              ))}
            </Tag>
          );
        })}
        <p className="statement-detail">{statement.detail}</p>
      </div>
    </section>
  );
}
