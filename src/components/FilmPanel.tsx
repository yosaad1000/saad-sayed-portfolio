"use client";

import { useEffect, useRef } from "react";
import { videoSrc, type ClipId } from "@/lib/reel";

export function FilmPanel({
  id,
  label,
  poster,
  eager = false,
}: {
  id: ClipId;
  label: string;
  poster: string;
  eager?: boolean;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const phone = window.matchMedia("(max-width: 800px)");
    let loadedFor = "";
    let want = 0;

    const load = () => {
      const src = videoSrc(phone.matches ? "m" : "d", id);
      if (loadedFor === src) return;
      loadedFor = src;
      video.preload = "auto";
      video.src = src;
      video.load();
    };

    const apply = () => {
      if (reduce.matches) return;
      const rect = section.getBoundingClientRect();
      const span = section.offsetHeight - window.innerHeight * 0.7;
      const progress = span <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / span));
      const near = rect.top < window.innerHeight * 1.3 && rect.bottom > -200;
      if (eager || near) load();
      if (!video.duration || Number.isNaN(video.duration)) return;
      want = progress * Math.max(0, video.duration - 0.05);
      if (video.seeking) return;
      if (Math.abs(video.currentTime - want) > 0.04) video.currentTime = want;
    };

    const onSeeked = () => {
      if (!video.duration || video.seeking) return;
      if (Math.abs(video.currentTime - want) > 0.15) video.currentTime = want;
    };

    apply();
    window.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply);
    video.addEventListener("loadedmetadata", apply);
    video.addEventListener("seeked", onSeeked);
    phone.addEventListener("change", apply);
    return () => {
      window.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      video.removeEventListener("loadedmetadata", apply);
      video.removeEventListener("seeked", onSeeked);
      phone.removeEventListener("change", apply);
    };
  }, [eager, id]);

  return (
    <div className="scrub" ref={sectionRef}>
      <figure className="film">
        <video ref={videoRef} muted playsInline poster={poster} preload="none" />
        <img className="still" src={poster} alt="" />
        <figcaption>{label}</figcaption>
      </figure>
    </div>
  );
}
