"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { Jutsu } from "@/components/jutsu";
import { Relics } from "@/components/Relics";
import { stage } from "@/lib/stage";

const liveChapters = new Set(["fall", "eye", "clash", "ice", "fire", "forest", "finale"]);

export function World() {
  const [hot, setHot] = useState(false);
  const dpr = typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches
    ? 1
    : Math.min(window.devicePixelRatio || 1, 2);

  useEffect(() => {
    let timer = 0;
    const sync = () => {
      const phone = window.matchMedia("(max-width: 800px)").matches;
      const relics = !phone && (stage.chapter === "intro" || stage.chapter === "fall");
      const needed = liveChapters.has(stage.chapter) || stage.burst > 0.02 || relics;
      setHot(needed && document.visibilityState === "visible");
    };
    const onBurst = () => {
      sync();
      window.clearTimeout(timer);
      timer = window.setTimeout(sync, 4200);
    };
    window.addEventListener("film:chapter", sync);
    window.addEventListener("fx:burst", onBurst);
    document.addEventListener("visibilitychange", sync);
    const frame = requestAnimationFrame(() => window.dispatchEvent(new Event("film:chapter")));
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("film:chapter", sync);
      window.removeEventListener("fx:burst", onBurst);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className="world">
      <Canvas
        frameloop={hot ? "always" : "never"}
        dpr={dpr}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 5], fov: 42 }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[-2, 3, 2]} intensity={1.1} />
        <Jutsu />
        <Relics />
      </Canvas>
    </div>
  );
}
