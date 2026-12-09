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
    const loopA = 0.28;
    const loopB = 3.45;
    const portalAt = 3.65;
    let idle = true;
    let idleTime = loopA;
    let idleDir = 1;
    let armScroll = 0;
    let armTime = loopA;
    let leftTop = false;
    let wakeAt = 0;
    let touchY = 0;
    let lastTick = performance.now();
    let litTimer = 0;
    let litEl: HTMLElement | null = null;
    live.idle = true;
    document.documentElement.classList.add("is-idle");

    const wake = () => {
      if (!idle) return;
      idle = false;
      live.idle = false;
      armScroll = window.scrollY;
      armTime = Math.min(loopB, Math.max(loopA, idleTime));
      shown = armTime;
      target = armTime;
      wakeAt = performance.now();
      document.documentElement.classList.remove("is-idle");
      document.documentElement.classList.add("is-awake");
    };

    const rest = () => {
      idle = true;
      live.idle = true;
      live.portal = 0;
      leftTop = false;
      idleTime = Math.min(loopB, Math.max(loopA, shown));
      document.documentElement.classList.add("is-idle");
      document.documentElement.classList.remove("is-awake");
    };

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY > 2) wake();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      if (touchY - y > 12) wake();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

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
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTick) / 1000);
      lastTick = now;
      const scrolled = window.scrollY;
      if (idle && scrolled > 8) wake();
      if (!idle && scrolled > 48) leftTop = true;
      if (!idle && live.chapter === "intro" && scrolled < 4 && (leftTop || now - wakeAt > 700)) rest();
      const video = videos[active];
      const duration = video.duration;
      const onDesk = live.chapter === "intro" && video.dataset.chapter === "intro";
      if (idle && onDesk && Number.isFinite(duration) && duration > 1) {
        if (video.readyState >= 2 && !video.seeking) {
          idleTime += dt * idleDir * 0.95;
          if (idleTime >= loopB) {
            idleTime = loopB;
            idleDir = -1;
          } else if (idleTime <= loopA) {
            idleTime = loopA;
            idleDir = 1;
          }
          shown = idleTime;
          target = idleTime;
          if (Math.abs(video.currentTime - idleTime) > 1 / 36) {
            try {
              video.currentTime = idleTime;
            } catch {
              /* The next frame tries again. */
            }
          }
        }
        live.portal = 0;
      } else if (Number.isFinite(duration) && duration > 0.05) {
        const end = Math.max(0, duration - 1 / 24);
        if (!idle && onDesk) {
          const open = Math.min(1, Math.max(0, (scrolled - armScroll) / (window.innerHeight * 0.62)));
          const from = Math.min(armTime, loopB);
          const into = Math.max(from, portalAt);
          const catchUp = Math.min(1, open / 0.22);
          const through = Math.max(0, (open - 0.22) / 0.78);
          target = Math.min(end, from + (into - from) * catchUp + (end - into) * through);
          live.portal = Math.min(1, Math.max(0, (target - portalAt) / Math.max(0.2, end - portalAt)));
        } else {
          target = videoProgress >= 0.995 ? end : videoProgress * end;
        }
        if (snap) {
          shown = target;
          snap = false;
        } else if (Math.abs(target - shown) > 0.45 && !onDesk) {
          shown = target;
        } else {
          shown += (target - shown) * 0.22;
        }
        seekTo(video, shown);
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
        // Hold the impact frame, then let the rest of the scroll drive the flame.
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
          void stage.offsetWidth;
          stage.classList.add("is-slash");
          litEl?.classList.remove("is-lit");
          section.classList.add("is-lit");
          litEl = section;
          window.clearTimeout(litTimer);
          litTimer = window.setTimeout(() => {
            litEl?.classList.remove("is-lit");
            litEl = null;
          }, 1100);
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
      } else if (id === "finale" && arrow > 0.01 && arrow < 0.32) {
        const magnitude = Math.sin(((arrow - 0.01) / 0.31) * Math.PI);
        stage.style.setProperty("--shake-x", `${(Math.sin(arrow * 80) * 10 * magnitude).toFixed(2)}px`);
        stage.style.setProperty("--shake-y", `${(Math.cos(arrow * 64) * 6 * magnitude).toFixed(2)}px`);
        stage.style.setProperty("--shake-s", (1 + magnitude * 0.02).toFixed(3));
      } else {
        stage.style.setProperty("--shake-x", "0px");
        stage.style.setProperty("--shake-y", "0px");
        stage.style.setProperty("--shake-s", "1");
        stage.classList.remove("is-impact");
      }
      if (id === "fall") live.portal = Math.max(0, 0.55 * (1 - progress / 0.34));
      else if (id !== "intro") live.portal = 0;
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
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.clearTimeout(litTimer);
      document.documentElement.classList.remove("is-idle");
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
        <video ref={backRef} className="film" muted playsInline preload="none" aria-hidden="true" />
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
