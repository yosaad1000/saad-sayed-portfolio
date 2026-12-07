"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
varying vec2 vUv;
uniform float uTime;
uniform vec2 uPointer;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  float aspect = 1.4;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  p += uPointer * 0.08;
  float t = uTime * 0.045;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(
    fbm(p + 1.8 * q + vec2(1.7, 9.2) + t * 0.35),
    fbm(p + 1.8 * q + vec2(8.3, 2.8))
  );
  float field = fbm(p + 2.2 * r);
  float ridge = pow(1.0 - abs(sin((field + q.x) * 8.0)), 4.0);
  vec3 night = vec3(0.02, 0.024, 0.02);
  vec3 copper = vec3(0.55, 0.2, 0.07);
  vec3 heat = vec3(0.95, 0.7, 0.42);
  vec3 color = night;
  color = mix(color, copper, smoothstep(0.42, 0.92, field) * 0.9);
  color += heat * ridge * 0.34;
  float vignette = smoothstep(1.15, 0.2, length((uv - 0.5) * vec2(1.2, 1.0)));
  color *= mix(0.35, 1.0, vignette);
  gl_FragColor = vec4(color, 1.0);
}
`;

function Field() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { viewport, pointer } = useThree();

  useFrame((state) => {
    const mat = material.current;
    if (!mat) return;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    const targetX = pointer.x;
    const targetY = pointer.y;
    mat.uniforms.uPointer.value.x += (targetX - mat.uniforms.uPointer.value.x) * 0.04;
    mat.uniforms.uPointer.value.y += (targetY - mat.uniforms.uPointer.value.y) * 0.04;
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    [],
  );

  return (
    <mesh scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        toneMapped={false}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function HeroCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 800 ? 1 : 1.5);

  useEffect(() => {
    const node = wrap.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting && document.visibilityState === "visible"),
      { threshold: 0.05 },
    );
    observer.observe(node);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") setActive(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="hero-canvas" ref={wrap} aria-hidden="true">
      <Canvas
        orthographic
        camera={{ position: [0, 0, 10], zoom: 1, near: 0.1, far: 30 }}
        dpr={dpr}
        frameloop={active ? "always" : "never"}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: false,
        }}
      >
        <Field />
      </Canvas>
    </div>
  );
}
