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
  const echoRef = useRef<HTMLCanvasElement>(null);
  const [world, setWorld] = useState(false);

  useEffect(() => {
    if (!motionReduced()) return;
    const contact = document.getElementById("contact");
    if (!contact) return;
    const observer = new IntersectionObserver(
      ([entry]) => contact.classList.toggle("is-in", entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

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
    let glitchTimer = 0;
    let lastScroll = window.scrollY;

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
      const scrolled = window.scrollY;
      const dy = Math.abs(scrolled - lastScroll);
      lastScroll = scrolled;
      live.velocity += (Math.min(1, dy / 36) - live.velocity) * 0.2;
      if (live.pulse > 0) live.pulse = Math.max(0, live.pulse - 0.018);
      if (live.flash > 0) live.flash = Math.max(0, live.flash - 0.045);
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
      const echo = echoRef.current;
      if (echo && stage?.classList.contains("is-split") && video.readyState >= 2 && video.videoWidth > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(2, Math.round(echo.clientWidth * dpr));
        const height = Math.max(2, Math.round(echo.clientHeight * dpr));
        if (echo.width !== width || echo.height !== height) {
          echo.width = width;
          echo.height = height;
        }
        const ctx = echo.getContext("2d");
        if (ctx) {
          const gap = Math.round(width * 0.04);
          const pane = (width - gap) / 2;
          const sourceWidth = video.videoWidth;
          const sourceHeight = video.videoHeight;
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(video, 0, 0, sourceWidth * 0.68, sourceHeight, -pane * 0.06, 0, pane * 1.12, height);
          ctx.drawImage(video, sourceWidth * 0.32, 0, sourceWidth * 0.68, sourceHeight, pane + gap, 0, pane * 1.12, height);
        }
      }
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
        const y = window.scrollY;
        // The chained file ends on 08b's impact frame, then the scroll holds that frame
        // while the black fire fills the screen and burns away.
        const hitScroll = Math.max(top + vh * 0.85, contactTop - vh * 0.9);
        const settleScroll = Math.max(hitScroll + vh * 0.35, contactTop - vh * 0.06);
        videoProgress = Math.min(1, Math.max(0, (y - top) / Math.max(1, hitScroll - top)));
        arrow = Math.min(1, Math.max(0, (y - hitScroll) / Math.max(1, settleScroll - hitScroll)));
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
      if (arrow > 0.72) root.classList.add("arrow-hit");
      else if (arrow < 0.58) root.classList.remove("arrow-hit");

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
          stage.classList.remove("is-reveal");
          void stage.offsetWidth;
          stage.classList.add("is-slash");
          stage.classList.add("is-reveal");
          root.classList.remove("is-glitch");
          void root.offsetWidth;
          root.classList.add("is-glitch");
          window.clearTimeout(glitchTimer);
          glitchTimer = window.setTimeout(() => root.classList.remove("is-glitch"), 560);
        }
      }
      root.dataset.pace = chapter.pace ?? "hold";
      const edge = Math.min(progress, 1 - progress);
      stage.style.setProperty("--leak", chapter.leak ? Math.max(0, 1 - edge / 0.1).toFixed(3) : "0");

      const phone = tier === "m";
      const run = chapter.pace === "run";
      let filmX = 0;
      let filmY = 0;
      let filmS = 1;
      let filmR = 0;
      let originX = 50;
      if (run && id !== "fall") {
        // The frame itself crosses the viewport, so the runner travels left to right.
        const travel = phone ? 0.16 : 0.3;
        filmX = (progress - 0.5) * window.innerWidth * travel * 2;
        filmS = phone ? 1.06 : 1.12;
        filmR = (progress - 0.5) * (phone ? 0.6 : 1.1);
      } else if (run) {
        filmX = (progress - 0.42) * (phone ? 48 : 110);
        filmS = phone ? 1.04 : 1.1;
        filmR = (progress - 0.5) * (phone ? 0.8 : 1.6);
        originX = 44 + progress * 12;
      } else if (id === "eye") {
        const zoom = Math.sin(Math.min(1, progress) * Math.PI);
        filmS = 1 + zoom * (phone ? 0.16 : 0.34);
        filmY = zoom * (phone ? -8 : -18);
      } else if (id === "clash") {
        filmS = 1.06;
        filmR = progress > 0.4 && progress < 0.76 ? Math.sin(progress * 18) * 1.4 : 0;
      } else if (id === "intro") {
        filmY = progress * (phone ? 10 : 26);
        filmS = 1.05 - progress * 0.03;
      } else if (id === "night") {
        filmY = (progress - 0.5) * (phone ? 10 : 22);
        filmS = 1.03;
      } else if (id === "finale") {
        filmS = 1 + Math.min(arrow, 0.35) * 0.05;
      }
      stage.style.setProperty("--film-x", `${filmX.toFixed(1)}px`);
      stage.style.setProperty("--film-y", `${filmY.toFixed(1)}px`);
      stage.style.setProperty("--film-s", filmS.toFixed(3));
      stage.style.setProperty("--film-r", `${filmR.toFixed(2)}deg`);
      stage.style.setProperty("--film-ox", `${originX.toFixed(1)}%`);
      root.style.setProperty("--sweep", (run ? (progress - 0.5) * (phone ? 0.65 : 1) : 0).toFixed(3));
      stage.classList.toggle("is-run", run && id !== "fall" && !phone);
      stage.classList.toggle("is-split", id === "clash" && !phone && progress > 0.18 && progress < 0.86);
      stage.classList.toggle("is-portal", id === "fall" && progress < 0.26);
      if (id === "fall") stage.style.setProperty("--portal", `${(28 + Math.min(1, progress / 0.26) * 92).toFixed(0)}%`);
      root.classList.toggle("is-scatter", id === "clash" && progress > 0.46 && progress < 0.74);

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
      } else if (id === "finale" && arrow > 0.01 && arrow < 0.36) {
        const magnitude = Math.sin(((arrow - 0.01) / 0.35) * Math.PI);
        stage.style.setProperty("--shake-x", `${(Math.sin(arrow * 80) * 14 * magnitude).toFixed(2)}px`);
        stage.style.setProperty("--shake-y", `${(Math.cos(arrow * 64) * 8 * magnitude).toFixed(2)}px`);
        stage.style.setProperty("--shake-s", (1 + magnitude * 0.03).toFixed(3));
        if (arrow > 0.03 && arrow < 0.12 && stage.dataset.flashed !== "1") {
          stage.dataset.flashed = "1";
          stage.classList.remove("is-impact");
          void stage.offsetWidth;
          stage.classList.add("is-impact");
        }
        if (arrow < 0.02) delete stage.dataset.flashed;
      } else {
        stage.style.setProperty("--shake-x", "0px");
        stage.style.setProperty("--shake-y", "0px");
        stage.style.setProperty("--shake-s", "1");
        stage.classList.remove("is-impact");
        delete stage.dataset.flashed;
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
      window.clearTimeout(glitchTimer);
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
        x2={Math.round((50 + Math.cos(angle) * 72) * 100) / 100}
        y2={Math.round((50 + Math.sin(angle) * 72) * 100) / 100}
      />
    );
  });

  return (
    <div id="stage" className="stage" ref={stageRef}>
      <div className="film-progress" />
      <div className="stage-shake">
        <video ref={frontRef} className="film" muted playsInline preload="auto" aria-hidden="true" />
        <video ref={backRef} className="film" muted playsInline preload="auto" aria-hidden="true" />
        <canvas ref={echoRef} className="film-echo" aria-hidden="true" />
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
