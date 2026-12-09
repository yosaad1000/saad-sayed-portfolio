"use client";

import { useEffect, useRef, useState } from "react";
import { Crest } from "@/components/marks";
import { motionReduced } from "@/lib/intro";

const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

const sealFor: Record<string, string> = {
  ArrowUp: "寅",
  ArrowDown: "申",
  ArrowLeft: "酉",
  ArrowRight: "亥",
  b: "子",
  a: "丑",
};

type Mode = "" | "ball" | "full" | "key";
type Api = {
  play: (src: string, mode: Mode, label: string) => void;
  burn: () => void;
};

export function Effects() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<Api>({ play: () => undefined, burn: () => undefined });
  const [mode, setMode] = useState<Mode>("");
  const [seals, setSeals] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [crest, setCrest] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    let raf = 0;
    let arrows: string[] = [];
    let word = "";
    let sealTimer = 0;

    const stopKey = () => cancelAnimationFrame(raf);

    const keyLoop = () => {
      if (!video || !canvas) return;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return;
      const width = 480;
      const height = 270;
      canvas.width = width;
      canvas.height = height;
      const step = () => {
        if (video.paused || video.ended) return;
        context.drawImage(video, 0, 0, width, height);
        const image = context.getImageData(0, 0, width, height);
        const data = image.data;
        for (let index = 0; index < data.length; index += 4) {
          const luma = data[index] + data[index + 1] + data[index + 2];
          data[index + 3] = luma < 52 ? 0 : Math.min(255, (luma - 52) * 1.35);
        }
        context.putImageData(image, 0, 0);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const play = (src: string, next: Mode, label: string) => {
      setNote(label);
      if (motionReduced()) {
        document.documentElement.classList.add("fx-flash");
        window.setTimeout(() => document.documentElement.classList.remove("fx-flash"), 280);
        return;
      }
      if (!video) return;
      stopKey();
      setMode(next);
      video.src = src;
      video.currentTime = 0;
      void video.play().then(() => {
        if (next === "key") keyLoop();
      }).catch(() => undefined);
    };

    const burn = () => {
      document.documentElement.classList.add("is-burning");
      window.setTimeout(() => document.documentElement.classList.remove("is-burning"), 1700);
      play("/fx/amaterasu.mp4", "key", "Amaterasu");
    };

    const sharingan = () => {
      document.documentElement.classList.toggle("sharingan-cursor");
      setNote(
        document.documentElement.classList.contains("sharingan-cursor")
          ? "Sharingan cursor"
          : "Cursor cleared",
      );
    };

    api.current = { play, burn };

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key in sealFor) {
        arrows = [...arrows, key].slice(-konami.length);
        setSeals(arrows.map((item) => sealFor[item]));
        window.clearTimeout(sealTimer);
        sealTimer = window.setTimeout(() => {
          arrows = [];
          setSeals([]);
        }, 1600);
        if (arrows.join(",") === konami.join(",")) {
          arrows = [];
          setSeals([]);
          sharingan();
        }
      }
      if (/^[a-z]$/.test(key)) {
        word = (word + key).slice(-12);
        if (word.endsWith("katon")) play("/fx/katon.mp4", "ball", "Katon");
        if (word.endsWith("amaterasu")) burn();
        if (word.endsWith("kirin")) play("/fx/kirin.mp4", "full", "Kirin");
      }
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-sharingan]")) sharingan();
    };
    const onKirin = () => play("/fx/kirin.mp4", "full", "Kirin");
    const onCrest = () => {
      setCrest(true);
      window.setTimeout(() => setCrest(false), 2400);
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("fx:kirin", onKirin);
    window.addEventListener("fx:crest", onCrest);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("fx:kirin", onKirin);
      window.removeEventListener("fx:crest", onCrest);
      stopKey();
      window.clearTimeout(sealTimer);
    };
  }, []);

  return (
    <>
      <div className="seals">
        <button type="button" onClick={() => api.current.play("/fx/katon.mp4", "ball", "Katon")}>
          火遁
        </button>
        <button type="button" onClick={() => api.current.burn()}>
          天照
        </button>
        <button type="button" onClick={() => api.current.play("/fx/kirin.mp4", "full", "Kirin")}>
          麒麟
        </button>
      </div>
      <div className="seal-hud" aria-hidden="true">
        {seals.map((seal, index) => (
          <span key={`${seal}-${index}`}>{seal}</span>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {note}
      </p>
      <video
        ref={videoRef}
        className={`fx-video ${mode}`}
        muted
        playsInline
        onEnded={() => setMode("")}
      />
      <canvas ref={canvasRef} className={`fx-key ${mode === "key" ? "is-on" : ""}`} aria-hidden="true" />
      <div className="fx-dim" />
      {crest ? (
        <div className="crest-pop" role="status">
          <Crest />
          <p>五葉</p>
        </div>
      ) : null}
    </>
  );
}
