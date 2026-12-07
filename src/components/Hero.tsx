"use client";

import dynamic from "next/dynamic";
import { useLayoutEffect, useState } from "react";
import { heroMeta, person } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { introShouldPlay, motionReduced } from "@/lib/intro";
import { Magnetic } from "@/components/Magnetic";

const HeroCanvas = dynamic(() => import("@/components/HeroCanvas"), { ssr: false });

function chars(text: string) {
  return text.split("").map((char, index) => (
    <span className="char" key={`${char}-${index}`}>
      {char}
    </span>
  ));
}

export function Hero() {
  const [showField, setShowField] = useState(false);

  useLayoutEffect(() => {
    const reduced = motionReduced();
    const title = document.querySelector(".hero-title");
    if (!reduced && title && introShouldPlay()) {
      const glyphs = title.querySelectorAll(".char");
      gsap.set(glyphs, { yPercent: 110 });
      const play = () => {
        gsap.to(glyphs, {
          yPercent: 0,
          duration: 1.05,
          stagger: 0.035,
          ease: "power4.out",
        });
      };
      window.addEventListener("intro:done", play, { once: true });
    }

    if (reduced) return;

    const show = () => setShowField(true);
    if (!introShouldPlay() || document.documentElement.classList.contains("skip-intro")) show();
    else window.addEventListener("intro:done", show, { once: true });

    const context = gsap.context(() => {
      gsap.to(".hero-copy", {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    return () => context.revert();
  }, []);

  return (
    <section className="hero" id="top" data-surface="night">
      {showField ? <HeroCanvas /> : null}
      <div className="hero-frame" aria-hidden="true" />
      <div className="hero-copy">
        <p className="eyebrow">
          {person.title} · {person.company}
        </p>
        <h1 className="hero-title">
          <span className="sr-only">{person.name}</span>
          <span className="hero-line" aria-hidden="true">
            <em>{chars(person.given)}</em>
          </span>
          <span className="hero-line" aria-hidden="true">
            {chars(person.family)}
          </span>
        </h1>
      </div>
      <div className="hero-bottom">
        <p className="hero-lead">
          {person.role}, {person.company}. LLM systems, RAG, agents, and document AI. {person.location}.
        </p>
        <Magnetic className="btn" href="#work" data-cursor="go">
          Selected work <span aria-hidden="true">→</span>
        </Magnetic>
      </div>
      <div className="hero-foot">
        {heroMeta.map((item) => (
          <p key={item.label}>
            <span className="meta-label">{item.label}</span>
            <span>{item.value}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
