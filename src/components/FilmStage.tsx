"use client";

import { useEffect, useRef } from "react";
import { frameCounts, frameSrc, type FrameTier, type SceneId } from "@/generated/cinema";
import { ScrollTrigger } from "@/lib/gsap";
import { motionReduced } from "@/lib/intro";
import { reel, resolveFrame, upcomingScene } from "@/lib/reel";

type Job = { tier: FrameTier; scene: SceneId; index: number };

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
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (motionReduced()) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const reelEl = document.getElementById("reel");
    const context = canvas?.getContext("2d", { alpha: false });
    if (!stage || !canvas || !context || !reelEl) return;

    const cache = new Map<string, ImageBitmap>();
    const pending = new Set<string>();
    const queued = new Set<string>();
    let queue: Job[] = [];
    let activeLoads = 0;
    let disposed = false;
    let readySent = false;
    let playKey = "";
    let drawnKey = "";
    let chapterId = "";
    let tier: FrameTier = document.documentElement.dataset.tier === "m" ? "m" : "d";

    const keyOf = (scene: string, index: number, which = tier) => `${which}/${scene}/${index}`;

    function pump() {
      while (activeLoads < 4 && queue.length > 0) {
        const job = queue.shift();
        if (!job) break;
        const key = keyOf(job.scene, job.index, job.tier);
        queued.delete(key);
        if (cache.has(key) || pending.has(key) || job.tier !== tier) continue;
        const count = frameCounts[job.tier][job.scene];
        if (job.index < 0 || job.index >= count) continue;
        pending.add(key);
        activeLoads += 1;
        fetch(frameSrc(job.tier, job.scene, job.index))
          .then((response) => {
            if (!response.ok) throw new Error("frame");
            return response.blob();
          })
          .then((blob) => createImageBitmap(blob))
          .then((bitmap) => {
            if (disposed || job.tier !== tier) {
              bitmap.close();
              return;
            }
            cache.set(key, bitmap);
            evict();
            maybeReady();
            paint();
          })
          .catch(() => undefined)
          .finally(() => {
            pending.delete(key);
            activeLoads -= 1;
            if (!disposed) pump();
          });
      }
    }

    function want(scene: string, index: number, urgent: boolean) {
      const id = scene as SceneId;
      const count = frameCounts[tier][id];
      if (!count || index < 0 || index >= count) return;
      const key = keyOf(id, index);
      if (cache.has(key) || pending.has(key) || queued.has(key)) return;
      queued.add(key);
      const job = { tier, scene: id, index };
      if (urgent) queue.unshift(job);
      else queue.push(job);
      if (queue.length > 28) {
        const dropped = queue.pop();
        if (dropped) queued.delete(keyOf(dropped.scene, dropped.index, dropped.tier));
      }
    }

    function evict() {
      if (cache.size <= 42) return;
      const ranked = [...cache.keys()]
        .filter((key) => key !== playKey)
        .map((key) => {
          const [, scene, index] = key.split("/");
          const distance = key.startsWith(`${tier}/${playKey.split("/")[1]}/`)
            ? Math.abs(Number(index) - Number(playKey.split("/")[2]))
            : scene
              ? 500 + Number(index)
              : 800;
          return { key, distance };
        })
        .sort((a, b) => b.distance - a.distance);
      while (cache.size > 30 && ranked.length > 0) {
        const next = ranked.shift();
        if (!next) break;
        cache.get(next.key)?.close();
        cache.delete(next.key);
      }
    }

    function maybeReady() {
      if (readySent) return;
      let have = 0;
      for (let index = 0; index < 8; index += 1) {
        if (cache.has(keyOf("desk", index))) have += 1;
      }
      if (have >= 6) {
        readySent = true;
        window.dispatchEvent(new Event("film:ready"));
      }
    }

    function nearest(scene: string, index: number) {
      const direct = cache.get(keyOf(scene, index));
      if (direct) return direct;
      for (let distance = 1; distance <= 8; distance += 1) {
        const behind = cache.get(keyOf(scene, index - distance));
        if (behind) return behind;
        const ahead = cache.get(keyOf(scene, index + distance));
        if (ahead) return ahead;
      }
      return null;
    }

    function resize() {
      if (!stage || !canvas) return;
      const ratio = Math.min(window.devicePixelRatio || 1, tier === "m" ? 1.15 : 1.35);
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      drawnKey = "";
      paint();
    }

    function paint() {
      if (!stage || !canvas || !context || !reelEl) return;
      const sections = [...reelEl.querySelectorAll<HTMLElement>("[data-chapter]")];
      if (sections.length === 0) return;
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
      const frame = resolveFrame(chapter, progress, frameCounts[tier]);
      playKey = keyOf(frame.scene, frame.index);
      want(frame.scene, frame.index, true);
      for (let step = 1; step <= 8; step += 1) want(frame.scene, frame.index + step, step < 4);
      for (let step = 1; step <= 5; step += 1) want(frame.scene, frame.index - step, false);
      if (progress > 0.62) {
        const next = upcomingScene(chapter, frame.scene);
        if (next) {
          want(next, 0, false);
          want(next, 1, false);
          want(next, 2, false);
        }
      }

      const bitmap = nearest(frame.scene, frame.index);
      if (bitmap && drawnKey !== playKey) {
        const width = canvas.width;
        const height = canvas.height;
        const ratio = bitmap.width / bitmap.height;
        const frameRatio = width / height;
        let dw = width;
        let dh = height;
        let dx = 0;
        let dy = 0;
        if (ratio > frameRatio) {
          dh = height;
          dw = height * ratio;
          dx = (width - dw) / 2;
        } else {
          dw = width;
          dh = width / ratio;
          dy = (height - dh) / 2;
        }
        context.fillStyle = "#070910";
        context.fillRect(0, 0, width, height);
        context.drawImage(bitmap, dx, dy, dw, dh);
        drawnKey = playKey;
      }

      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--p", max > 0 ? String(window.scrollY / max) : "0");
      if (id !== chapterId) {
        chapterId = id;
        for (const candidate of sections) candidate.classList.toggle("is-current", candidate === section);
        root.dataset.chapter = id;
        if (chapter.arm) root.classList.add("kunai-armed");
        window.dispatchEvent(new CustomEvent("film:chapter", { detail: id }));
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
      pump();
    }

    for (let index = 0; index < 16; index += 1) want("desk", index, true);
    pump();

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
      const next: FrameTier = window.matchMedia("(max-width: 800px)").matches ? "m" : "d";
      if (next !== tier) {
        tier = next;
        document.documentElement.dataset.tier = next;
        queue = [];
        queued.clear();
        for (const bitmap of cache.values()) bitmap.close();
        cache.clear();
        drawnKey = "";
        readySent = true;
      }
      resize();
    };
    resize();
    window.addEventListener("resize", onResize);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("intro:unlock", refresh);

    return () => {
      disposed = true;
      trigger.kill();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("intro:unlock", refresh);
      for (const bitmap of cache.values()) bitmap.close();
      cache.clear();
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
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="vignette" />
        <svg className="speed" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {lines}
        </svg>
        <div className="impact" />
      </div>
      <div className="leak leak-a" />
      <div className="leak leak-b" />
    </div>
  );
}
