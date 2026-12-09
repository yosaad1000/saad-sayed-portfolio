"use client";

import { useEffect, useRef, useState } from "react";
import { Crest } from "@/components/marks";
import { motionReduced } from "@/lib/intro";
import { stage } from "@/lib/stage";

const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

const sealFor: Record<string, string> = {
  ArrowUp: "寅",
  ArrowDown: "申",
  ArrowLeft: "酉",
  ArrowRight: "亥",
  b: "子",
  a: "丑",
};

type Kind = "katon" | "amaterasu" | "kirin" | "wood" | "ice";

const casts: { kind: Kind; label: string }[] = [
  { kind: "katon", label: "火遁 · Fire Release" },
  { kind: "wood", label: "木遁 · Wood Release" },
  { kind: "ice", label: "氷遁 · Ice Release" },
  { kind: "amaterasu", label: "天照 · Amaterasu" },
  { kind: "kirin", label: "麒麟 · Kirin" },
];
type Api = {
  play: (kind: Kind, label: string) => void;
};

export function Effects() {
  const api = useRef<Api>({ play: () => undefined });
  const [seals, setSeals] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [banner, setBanner] = useState<{ id: number; label: string } | null>(null);
  const [crest, setCrest] = useState(false);

  useEffect(() => {
    let arrows: string[] = [];
    let word = "";
    let sealTimer = 0;

    const play = (kind: Kind, label: string) => {
      if (stage.burstKind === kind && stage.burst > 0.72) return;
      setNote(label);
      setBanner({ id: Date.now(), label });
      stage.jutsu = casts.findIndex((item) => item.kind === kind);
      if (motionReduced()) {
        document.documentElement.classList.add("fx-flash");
        window.setTimeout(() => document.documentElement.classList.remove("fx-flash"), 280);
        return;
      }
      stage.burstKind = kind;
      stage.burst = 1;
      if (kind === "amaterasu") {
        document.documentElement.classList.add("is-burning");
        window.setTimeout(() => document.documentElement.classList.remove("is-burning"), 1700);
      }
      window.dispatchEvent(new CustomEvent("fx:burst", { detail: kind }));
    };

    const sharingan = () => {
      document.documentElement.classList.toggle("sharingan-cursor");
      setNote(
        document.documentElement.classList.contains("sharingan-cursor")
          ? "Sharingan cursor"
          : "Cursor cleared",
      );
    };

    api.current = { play };

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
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
        if (word.endsWith("katon")) play("katon", "火遁 · Fire Release");
        if (word.endsWith("mokuton")) play("wood", "木遁 · Wood Release");
        if (word.endsWith("hyoton")) play("ice", "氷遁 · Ice Release");
        if (word.endsWith("amaterasu")) play("amaterasu", "天照 · Amaterasu");
        if (word.endsWith("kirin")) play("kirin", "麒麟 · Kirin");
      }
      if (key >= "1" && key <= "5") {
        const cast = casts[Number(key) - 1];
        play(cast.kind, cast.label);
      }
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-sharingan]")) sharingan();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea")) return;
      stage.pulse = 1;
    };
    const onKirin = () => play("kirin", "Kirin");
    const onCrest = () => {
      setCrest(true);
      window.setTimeout(() => setCrest(false), 2400);
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("fx:kirin", onKirin);
    window.addEventListener("fx:crest", onCrest);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("fx:kirin", onKirin);
      window.removeEventListener("fx:crest", onCrest);
      window.clearTimeout(sealTimer);
    };
  }, []);

  return (
    <>
      <div className="seals">
        <button type="button" onClick={() => api.current.play("katon", "Katon")}>
          火遁
        </button>
        <button type="button" onClick={() => api.current.play("amaterasu", "Amaterasu")}>
          天照
        </button>
        <button type="button" onClick={() => api.current.play("kirin", "Kirin")}>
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
      {banner ? (
        <div className="jutsu-banner" key={banner.id}>
          <p className="jp">{banner.label.split(" · ")[0]}</p>
          <p>{banner.label.split(" · ")[1]}</p>
        </div>
      ) : null}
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
