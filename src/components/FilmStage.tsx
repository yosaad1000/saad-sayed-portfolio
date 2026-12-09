"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { motionReduced } from "@/lib/intro";
import { reel, videoSrc } from "@/lib/reel";
import { stage as live } from "@/lib/stage";

const World = dynamic(() => import("@/components/World").then((mod) => mod.World), { ssr: false });

function docTop(element: HTMLElement) {
  let y = 0;
  let node: HTMLElement | null = element;
  while (node) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

export function FilmStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLVideoElement>(null);
  const backRef = useRef<HTMLVideoElement>(null);
  const [world, setWorld] = useState(false);

  useEffect(() => {
    if (motionReduced()) return;
    const stage = stageRef.current;
    const reelEl = document.getElementById("reel");
    const front = frontRef.current;
    const back = backRef.current;
    if (!stage || !reelEl || !front || !back) return;

    setWorld(true);
    const videos = [front, back];
    let active = 0;
    let shown = 0;
    let target = 0;
    let videoProgress = 0;
    let snap = false;
    let chapterId = "";
    let tier: "d" | "m" = window.matchMedia("(max-width: 800px)").matches ? "m" : "d";
    let raf = 0;
    let readySent = false;

    const arm = (video: HTMLVideoElement) => {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
    };

    const kick = (video: HTMLVideoElement) => {
      arm(video);
      void video.play().then(() => video.pause()).catch(() => undefined);
    };

    const load = (video: HTMLVideoElement, id: string) => {
      const src = videoSrc(tier, id);
      if (video.dataset.chapter === id && video.dataset.tier === tier) return;
      video.dataset.chapter = id;
      video.dataset.tier = tier;
      video.preload = "auto";
      arm(video);
      video.src = src;
      video.load();
    };

    const onReady = () => {
      if (readySent) return;
      readySent = true;
      window.dispatchEvent(new Event("film:ready"));
    };
    front.addEventListener("canplay", onReady);
    front.addEventListener("loadeddata", () => kick(front), { once: true });
    load(front, "intro");
    front.classList.add("is-on");

    const unlock = () => {
      kick(front);
      kick(back);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("intro:unlock", unlock);

    let seeking = false;
    let seekTimer = 0;

    function seekTo(video: HTMLVideoElement, time: number) {
      if (seeking || video.readyState < 2) return;
      if (Math.abs(video.currentTime - time) < 1 / 30) return;
      seeking = true;
      const release = () => {
        seeking = false;
        window.clearTimeout(seekTimer);
        video.removeEventListener("seeked", release);
      };
      video.addEventListener("seeked", release);
      seekTimer = window.setTimeout(release, 80);
      try {
        video.currentTime = time;
      } catch {
        release();
      }
    }

    function tick() {
      const video = videos[active];
      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0.05) {
        const end = Math.max(0, duration - 1 / 24);
        target = videoProgress >= 0.995 ? end : videoProgress * end;
        if (snap) {
          shown = target;
          snap = false;
        }
      }
      if (Math.abs(target - shown) > 0.45) shown = target;
      else shown += (target - shown) * 0.22;
      seekTo(video, shown);
      raf = requestAnimationFrame(tick);
    }

    function paint() {
      const sections = [...reelEl!.querySelectorAll<HTMLElement>("section.chapter[data-chapter]")];
      if (sections.length === 0 || !stage) return;
      const mark = window.scrollY + window.innerHeight * 0.42;
      let section = sections[0];
      for (const candidate of sections) {
        if (docTop(candidate) <= mark) section = candidate;
      }
      const top = docTop(section);
      const height = Math.max(1, section.offsetHeight);
      const progress = Math.min(1, Math.max(0, (mark - top) / height));
      const id = section.dataset.chapter ?? "intro";
      const chapter = reel.find((item) => item.id === id) ?? reel[0];

      videoProgress = progress;
      let arrow = 0;
      if (id === "finale") {
        const contact = document.getElementById("contact");
        const vh = window.innerHeight;
        const contactTop = contact ? docTop(contact) : top + height * 0.86;
        // The chained file ends on 08b's impact frame. Land that frame as contact arrives.
        const playEnd = Math.max(top + vh * 0.8, contactTop - vh * 0.12);
        const y = window.scrollY;
        videoProgress = Math.min(1, Math.max(0, (y - top) / Math.max(1, playEnd - top)));
        // The last moments of 08b are the arrowhead and the violet rings.
        const impactIn = 0.968;
        arrow = videoProgress <= impactIn ? 0 : Math.min(1, (videoProgress - impactIn) / (1 - impactIn));
      }

      const current = videos[active];
      const standby = videos[1 - active];
      if (current.dataset.chapter !== id) {
        snap = true;
        seeking = false;
        if (standby.dataset.chapter === id && standby.readyState >= 2) {
          current.classList.remove("is-on");
          standby.classList.add("is-on");
          active = 1 - active;
        } else {
          load(current, id);
        }
      }
      const next = reel[reel.findIndex((item) => item.id === id) + 1];
      if (next && progress > 0.55) load(videos[1 - active], next.id);

      live.chapter = id;
      live.progress = progress;
      live.arrow = arrow;
      const root = document.documentElement;
      if (arrow > 0.45) root.classList.add("arrow-hit");
      else if (arrow < 0.08) root.classList.remove("arrow-hit");

      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--p", max > 0 ? String(window.scrollY / max) : "0");
      if (id !== chapterId) {
        const first = chapterId === "";
        chapterId = id;
        for (const candidate of sections) candidate.classList.toggle("is-current", candidate === section);
        root.dataset.chapter = id;
        if (chapter.arm) root.classList.add("kunai-armed");
        window.dispatchEvent(new CustomEvent("film:chapter", { detail: id }));
        if (!first) {
          stage.classList.remove("is-slash");
          void stage.offsetWidth;
          stage.classList.add("is-slash");
        }
      }
      root.dataset.pace = chapter.pace ?? "hold";
      const edge = Math.min(progress, 1 - progress);
      stage.style.setProperty("--leak", chapter.leak ? Math.max(0, 1 - edge / 0.1).toFixed(3) : "0");

      if (chapter.impact) {
        const hit = progress > 0.46 && progress < 0.72;
        const magnitude = hit ? Math.sin(((progress - 0.46) / 0.26) * Math.PI) : 0;
        stage.style.setProperty("--shake-x", `${(Math.sin(progress * 90) * 12 * magnitude).toFixed(2)}px`);
        stage.style.setProperty("--shake-y", `${(Math.cos(progress * 70) * 7 * magnitude).toFixed(2)}px`);
        stage.style.setProperty("--shake-s", (1 + magnitude * 0.025).toFixed(3));
        if (progress > 0.5 && progress < 0.58 && stage.dataset.flashed !== "1") {
          stage.dataset.flashed = "1";
          stage.classList.remove("is-impact");
          void stage.offsetWidth;
          stage.classList.add("is-impact");
        }
        if (progress < 0.42 || progress > 0.8) delete stage.dataset.flashed;
      } else {
        stage.style.setProperty("--shake-x", "0px");
        stage.style.setProperty("--shake-y", "0px");
        stage.style.setProperty("--shake-s", "1");
        stage.classList.remove("is-impact");
      }
      stage.classList.toggle("is-chroma", Boolean(chapter.chroma) && progress > 0.38 && progress < 0.64);
    }

    const trigger = ScrollTrigger.create({
      trigger: reelEl,
      start: "top top",
      end: "bottom bottom",
      pin: stage,
      pinSpacing: false,
      onUpdate: paint,
      onRefresh: paint,
    });

    const onResize = () => {
      const next: "d" | "m" = window.matchMedia("(max-width: 800px)").matches ? "m" : "d";
      if (next !== tier) {
        tier = next;
        document.documentElement.dataset.tier = next;
        for (const video of videos) {
          const id = video.dataset.chapter;
          delete video.dataset.chapter;
          if (id) load(video, id);
        }
        shown = target;
      }
      paint();
    };
    window.addEventListener("resize", onResize);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("intro:unlock", refresh);
    raf = requestAnimationFrame(tick);
    paint();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(seekTimer);
      trigger.kill();
      front.removeEventListener("canplay", onReady);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("intro:unlock", unlock);
      window.removeEventListener("intro:unlock", refresh);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const lines = Array.from({ length: 18 }, (_, index) => {
    const angle = (index / 18) * Math.PI * 2;
    return (
      <line
        key={index}
        x1="50"
        y1="50"
        x2={50 + Math.cos(angle) * 72}
        y2={50 + Math.sin(angle) * 72}
      />
    );
  });

  return (
    <div id="stage" className="stage" ref={stageRef}>
      <div className="film-progress" />
      <div className="stage-shake">
        <video ref={frontRef} className="film" muted playsInline preload="auto" aria-hidden="true" />
        <video ref={backRef} className="film" muted playsInline preload="auto" aria-hidden="true" />
        <div className="vignette" />
        <svg className="speed" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {lines}
        </svg>
        <div className="impact" />
      </div>
      <div className="leak leak-a" />
      <div className="leak leak-b" />
      <div className="slash" aria-hidden="true" />
      {world ? <World /> : null}
    </div>
  );
}
