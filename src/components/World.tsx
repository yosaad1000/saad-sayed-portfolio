"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { stage } from "@/lib/stage";

const vert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const noise = `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.05 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
`;

const katonFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScroll;
uniform float uIntensity;
${noise}
void main() {
  vec2 uv = vUv;
  float n = fbm(vec2(uv.x * 3.2 + uScroll, uv.y * 2.4 - uTime * 0.9 + uScroll * 0.6));
  float tongue = n * 0.9 + (1.0 - uv.y) * 0.75 - abs(uv.x - 0.5) * 0.9;
  float flame = smoothstep(0.4, 0.78, tongue);
  float core = smoothstep(0.62, 0.96, tongue);
  vec3 col = mix(vec3(0.85, 0.12, 0.02), vec3(1.0, 0.55, 0.08), flame);
  col = mix(col, vec3(1.0, 0.93, 0.75), core);
  float edge = smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.78, uv.x);
  float top = smoothstep(1.0, 0.62, uv.y);
  float alpha = flame * edge * top * smoothstep(0.0, 0.08, uv.y) * uIntensity;
  gl_FragColor = vec4(col, alpha);
}
`;

const amaterasuFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScroll;
uniform float uIntensity;
${noise}
void main() {
  vec2 uv = vUv;
  float n = fbm(vec2(uv.x * 2.6 + uScroll * 0.4, uv.y * 3.4 - uTime * 0.32));
  float body = smoothstep(0.36, 0.7, n + (1.0 - uv.y) * 0.4 - abs(uv.x - 0.5) * 0.35);
  float edge = smoothstep(0.52, 0.88, n);
  vec3 col = mix(vec3(0.015, 0.0, 0.02), vec3(0.62, 0.08, 0.95), edge);
  float edge = smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x);
  float alpha = body * edge * smoothstep(1.0, 0.7, uv.y) * uIntensity;
  gl_FragColor = vec4(col, alpha);
}
`;

const chidoriFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScroll;
uniform float uIntensity;
${noise}
void main() {
  float y = vUv.y;
  float jag = (noise(vec2(y * 10.0 + uTime * 8.0, uScroll * 6.0)) - 0.5) * 0.62;
  float core = smoothstep(0.05, 0.0, abs(vUv.x - 0.5 - jag));
  float jagB = (noise(vec2(y * 17.0, uTime * 3.4)) - 0.5) * 0.8;
  float branch = smoothstep(0.028, 0.0, abs(vUv.x - 0.28 - jagB)) * step(0.2, y) * step(y, 0.82);
  float jagC = (noise(vec2(y * 14.0, uTime * 4.2 + 3.0)) - 0.5) * 0.75;
  float branchC = smoothstep(0.028, 0.0, abs(vUv.x - 0.72 - jagC)) * step(0.12, y) * step(y, 0.7);
  float alpha = clamp(core + branch * 0.85 + branchC * 0.85, 0.0, 1.0) * uIntensity;
  vec3 col = vec3(0.72, 0.9, 1.0) * (0.55 + core);
  gl_FragColor = vec4(col, alpha);
}
`;

const burstFrag = `
precision highp float;
varying vec2 vUv;
uniform float uRadius;
uniform float uIntensity;
void main() {
  float d = length(vUv - 0.5);
  float ring = smoothstep(0.045, 0.0, abs(d - uRadius));
  float glow = smoothstep(uRadius, 0.0, d);
  float alpha = (ring * 0.95 + glow * 0.28) * uIntensity;
  vec3 col = mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.95, 0.8), ring);
  gl_FragColor = vec4(col, alpha);
}
`;

function Sheet({
  fragment,
  blending,
  position,
  scale,
  level,
}: {
  fragment: string;
  blending: THREE.Blending;
  position: [number, number, number];
  scale: [number, number, number];
  level: () => number;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uIntensity: { value: 0 },
    }),
    [],
  );

  useFrame(({ clock }) => {
    const material = mesh.current?.material as THREE.ShaderMaterial | undefined;
    if (!mesh.current || !material) return;
    const amount = level();
    mesh.current.visible = amount > 0.02;
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uScroll.value = stage.progress;
    material.uniforms.uIntensity.value = amount;
  });

  return (
    <mesh ref={mesh} position={position} scale={scale} frustumCulled={false}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={blending}
        vertexShader={vert}
        fragmentShader={fragment}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function Drift({ kind }: { kind: "ember" | "leaf" }) {
  const count = kind === "ember" ? 70 : 42;
  const meshRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const seeds = useMemo(() => {
    const salt = kind === "ember" ? 1 : 7;
    return Array.from({ length: count }, (_, index) => {
      const n = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
      return n - Math.floor(n);
    });
  }, [count, kind]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const show =
      kind === "ember"
        ? stage.chapter === "fire" || stage.chapter === "finale" || (stage.burstKind === "katon" && stage.burst > 0.05)
        : stage.chapter === "forest" || stage.chapter === "fall";
    mesh.visible = show;
    if (!show) return;
    const attribute = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    const array = attribute.array as Float32Array;
    const time = clock.elapsedTime;
    const speed = kind === "leaf" ? 0.06 : 0.16;
    seeds.forEach((seed, index) => {
      array[index * 3] = (seed - 0.5) * 7.2 + Math.sin(time * 0.6 + seed * 14) * 0.4;
      array[index * 3 + 1] = ((seed * 2.7 + time * speed) % 1) * 5.2 - 2.6;
      array[index * 3 + 2] = Math.sin(seed * 20) * 0.35;
    });
    attribute.needsUpdate = true;
  });

  return (
    <points ref={meshRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={kind === "leaf" ? 0.075 : 0.042}
        color={kind === "leaf" ? "#d7e48a" : "#ff7a32"}
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function Arrow() {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const flash = useRef<THREE.Mesh>(null);
  const ringUniforms = useMemo(
    () => ({
      uRadius: { value: 0.05 },
      uIntensity: { value: 0 },
    }),
    [],
  );

  useFrame(() => {
    // `stage.arrow` is 0 until the last moments of 08b, then 1 on the impact frame.
    const travel = stage.chapter === "finale" ? stage.arrow : 0;
    if (group.current) group.current.visible = false;
    const material = ring.current?.material as THREE.ShaderMaterial | undefined;
    if (ring.current && material) {
      ring.current.visible = travel > 0.02;
      material.uniforms.uRadius.value = 0.04 + travel * 0.46;
      const fade = travel < 0.2 ? travel / 0.2 : Math.max(0.15, 1 - (travel - 0.2) * 0.7);
      material.uniforms.uIntensity.value = fade;
    }
    const flashMaterial = flash.current?.material as THREE.MeshBasicMaterial | undefined;
    if (flash.current && flashMaterial) {
      const punch = travel > 0.05 ? Math.min(1, (travel - 0.05) / 0.2) : 0;
      const fade = travel > 0.45 ? Math.max(0, 1 - (travel - 0.45) / 0.4) : 1;
      flashMaterial.opacity = punch * fade * 0.55;
      flash.current.visible = flashMaterial.opacity > 0.02;
    }
  });

  return (
    <>
      <group ref={group} />
      <mesh ref={ring} position={[0, 0.15, 1.35]} frustumCulled={false}>
        <planeGeometry args={[6.5, 6.5]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={vert}
          fragmentShader={burstFrag}
          uniforms={ringUniforms}
        />
      </mesh>
      <mesh ref={flash} position={[0, 0, 1.7]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial color="#fff4e4" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
}

function Scene() {
  useFrame((_, delta) => {
    if (stage.burst > 0) stage.burst = Math.max(0, stage.burst - delta * 0.35);
  });

  const phone = typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches;
  const flameScale: [number, number, number] = phone ? [3.2, 2.1, 1] : [4.4, 2.8, 1];

  return (
    <>
      <Sheet
        fragment={katonFrag}
        blending={THREE.AdditiveBlending}
        position={[0, -1.15, 0]}
        scale={flameScale}
        level={() => {
          const realm = stage.chapter === "fire" ? 0.92 : 0;
          const burst = stage.burstKind === "katon" ? stage.burst : 0;
          return Math.max(realm, burst);
        }}
      />
      <Sheet
        fragment={amaterasuFrag}
        blending={THREE.NormalBlending}
        position={[0, -0.85, 0.1]}
        scale={phone ? [3.4, 2.2, 1] : [4.6, 3, 1]}
        level={() => {
          const realm = stage.chapter === "eye" ? 0.55 : 0;
          const burst = stage.burstKind === "amaterasu" ? stage.burst * 1.15 : 0;
          return Math.max(realm, burst);
        }}
      />
      <Sheet
        fragment={chidoriFrag}
        blending={THREE.AdditiveBlending}
        position={[0, 0.1, 0.2]}
        scale={phone ? [2.4, 3.4, 1] : [3.1, 4.4, 1]}
        level={() => {
          const hit = stage.chapter === "clash" && stage.progress > 0.4 && stage.progress < 0.78 ? 0.95 : 0;
          const burst = stage.burstKind === "kirin" ? stage.burst : 0;
          return Math.max(hit, burst);
        }}
      />
      <Drift kind="ember" />
      <Drift kind="leaf" />
      <Arrow />
    </>
  );
}

const liveChapters = new Set(["fall", "eye", "clash", "fire", "forest", "finale"]);

export function World() {
  const [hot, setHot] = useState(false);
  const dpr = typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches
    ? 1
    : Math.min(window.devicePixelRatio || 1, 1.25);

  useEffect(() => {
    let timer = 0;
    const sync = () => {
      const needed = liveChapters.has(stage.chapter) || stage.burst > 0.02;
      setHot(needed && document.visibilityState === "visible");
    };
    const onBurst = () => {
      sync();
      window.clearTimeout(timer);
      timer = window.setTimeout(sync, 3200);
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
        <Scene />
      </Canvas>
    </div>
  );
}
