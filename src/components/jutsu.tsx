"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { stage } from "@/lib/stage";

const phone = typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches;

const noise = `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
`;

const vert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const coverVert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}
`;

/** Cloudy fireball. Domain-warped fbm, a white core, and a soft outer glow. */
const katonFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uIntensity;
uniform float uVel;
uniform float uPulse;
uniform float uPointer;
${noise}
void main() {
  float t = uTime * (0.85 + uVel * 1.1);
  vec2 uv = vUv;
  vec2 warp = vec2(
    fbm(uv * 2.6 + vec2(uPointer * 0.6, -t * 0.62)),
    fbm(uv * 2.6 + vec2(5.2, -t * 0.84) + uPointer)
  );
  float body = fbm(uv * 2.3 + warp * 1.8 + vec2(0.0, -t)) - 0.5;
  float detail = fbm(uv * 5.5 + warp + vec2(0.0, -t * 1.4)) - 0.5;
  vec2 p = (uv - 0.5) * vec2(1.7, 2.0);
  p.x += (uPointer - 0.5) * 0.28;
  float d = 1.0 - length(p) * 1.05 + body * 1.35 + detail * 0.35 + (uv.y - 0.42) * 0.4 + uPulse * 0.2;
  float a = smoothstep(0.0, 0.07, d) * (1.0 - smoothstep(0.72, 1.0, length(p)));
  float halo = smoothstep(0.0, 0.55, a) * (1.0 - smoothstep(0.2, 1.15, length(p))) * 0.28;
  vec3 col = vec3(0.35, 0.03, 0.01);
  col = mix(col, vec3(1.0, 0.25, 0.02), smoothstep(0.02, 0.12, d));
  col = mix(col, vec3(1.0, 0.55, 0.06), smoothstep(0.16, 0.3, d));
  col = mix(col, vec3(1.0, 0.86, 0.35), smoothstep(0.36, 0.5, d));
  col = mix(col, vec3(1.0, 0.97, 0.82), smoothstep(0.58, 0.72, d));
  float edge = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x);
  gl_FragColor = vec4(col, clamp(a + halo, 0.0, 1.0) * edge * uIntensity);
}
`;

/** Inky vertical flames. uCrimson 0 keeps the purple eye fire; 1 is the finale palette. */
const darkFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uIntensity;
uniform float uVel;
uniform float uCrimson;
${noise}
float tongue(vec2 uv, float shift, float t) {
  float y = clamp(uv.y, 0.0, 1.0);
  float wd = 0.2 * sin(3.14159 * pow(max(y, 0.001), 0.5)) * (1.0 - y * 0.22) + 0.04;
  float dx = (fbm(vec2(uv.x * 2.4 + shift, y * 3.1 - t)) - 0.5) * 0.48 * (0.28 + y);
  dx += sin(y * 9.0 - t * 1.5 + shift) * 0.05 * y;
  float d = 1.0 - abs(uv.x - 0.5 + dx) / wd;
  d += (fbm(vec2(uv.x * 6.0 + shift, y * 5.0 - t * 1.2)) - 0.5) * 0.5 * y;
  return d;
}
void main() {
  float t = uTime * (0.38 + uVel * 0.25);
  float d = tongue(vUv, 0.2, t);
  float a = smoothstep(0.0, 0.05, d);
  a *= smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x) * smoothstep(1.0, 0.86, vUv.y);
  float edge = pow(clamp(1.0 - smoothstep(0.0, 0.26, d), 0.0, 1.0), 1.6);
  float n = fbm(vec2(vUv.x * 3.0, vUv.y * 2.2 - t * 1.4));
  vec3 ink = mix(vec3(0.01, 0.0, 0.02), vec3(0.012, 0.0, 0.006), uCrimson);
  vec3 mid = mix(vec3(0.28, 0.05, 0.5), vec3(0.55, 0.03, 0.015), uCrimson);
  vec3 hot = mix(vec3(0.72, 0.32, 1.0), vec3(1.0, 0.16, 0.03), uCrimson);
  vec3 col = ink;
  col = mix(col, mid, smoothstep(0.35, 0.85, n) * a);
  col = mix(col, hot, edge);
  gl_FragColor = vec4(col, a * (0.78 + edge * 0.35) * uIntensity);
}
`;

const frostFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uIntensity;
${noise}
void main() {
  vec2 p = vUv - 0.5;
  float r = length(p);
  float n = fbm(vUv * 7.0 + uTime * 0.12);
  float veins = smoothstep(0.46, 0.72, n);
  float shimmer = 0.65 + 0.35 * sin(uTime * 1.6 + n * 14.0);
  float disk = smoothstep(0.52, 0.28, r);
  vec3 col = mix(vec3(0.45, 0.72, 1.0), vec3(0.95, 0.98, 1.0), veins * shimmer);
  float alpha = disk * (0.18 + veins * 0.55) * uIntensity;
  gl_FragColor = vec4(col, alpha);
}
`;

const canopyFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uIntensity;
uniform float uVel;
${noise}
void main() {
  float t = uTime * (0.25 + uVel * 0.4);
  float n = fbm(vec2(vUv.x * 3.0 + t, vUv.y * 2.0 - t));
  float leaf = smoothstep(0.42, 0.74, n + (1.0 - vUv.y) * 0.25);
  vec3 col = mix(vec3(0.05, 0.16, 0.04), vec3(0.45, 0.78, 0.22), leaf);
  float alpha = leaf * smoothstep(0.0, 0.2, vUv.y) * uIntensity * 0.55;
  gl_FragColor = vec4(col, alpha);
}
`;

/** Fullscreen impact. Black body, slow tongues, crimson rims. Life is scroll, so it reverses. */
const infernoFrag = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uLife;
${noise}
float tongue(vec2 uv, float shift, float t) {
  float y = clamp(uv.y, 0.0, 1.0);
  float wd = 0.055 * sin(3.14159 * pow(max(y, 0.001), 0.62)) * (1.0 - y * 0.15) + 0.012;
  float dx = (fbm(vec2(uv.x * 2.3 + shift, y * 3.2 - t)) - 0.5) * 0.46 * (0.25 + y);
  dx += sin(y * 10.0 - t * 1.4 + shift) * 0.04 * y;
  return 1.0 - abs(uv.x - 0.5 + dx) / wd;
}
float ribbon(float d) {
  return smoothstep(0.2, 0.7, d) * (1.0 - smoothstep(0.7, 1.05, d));
}
void main() {
  float life = clamp(uLife, 0.0, 1.0);
  float t = uTime * 0.36;
  vec2 p = vUv - 0.5;
  p.x *= 1.5;
  float r = length(p);
  float front = smoothstep(0.0, 0.2, life) * 1.4;
  float disk = 1.0 - smoothstep(max(front - 0.24, 0.0), max(front, 0.05), r);
  float open = smoothstep(0.34, 0.96, life) * 1.28;
  float shell = mix(1.0, smoothstep(open, open + 0.32, r), smoothstep(0.32, 0.5, life));
  float fill = disk * shell;
  float d0 = tongue(vUv, 0.4, t);
  float d1 = tongue(vUv + vec2(-0.22, 0.0), 2.1, t + 1.3);
  float d2 = tongue(vUv + vec2(0.22, 0.0), 4.4, t + 2.2);
  float d3 = tongue(vUv + vec2(-0.08, 0.08), 6.2, t * 0.8);
  float d4 = tongue(vUv + vec2(0.1, -0.04), 8.5, t * 1.1);
  float edge = max(max(max(ribbon(d0), ribbon(d1)), max(ribbon(d2), ribbon(d3))), ribbon(d4));
  float frontRim = smoothstep(0.12, 0.0, abs(r - front)) * (1.0 - smoothstep(0.16, 0.4, life));
  float holeRim = smoothstep(0.1, 0.0, abs(r - open)) * smoothstep(0.36, 0.55, life) * (1.0 - smoothstep(0.82, 0.96, life));
  vec3 col = vec3(0.01, 0.0, 0.005);
  col = mix(col, vec3(0.16, 0.008, 0.006), edge);
  col = mix(col, vec3(0.82, 0.05, 0.015), pow(edge, 2.2));
  col = mix(col, vec3(1.0, 0.14, 0.03), clamp(frontRim + holeRim, 0.0, 1.0));
  float fade = 1.0 - smoothstep(0.9, 1.0, life);
  float alpha = clamp(fill * 0.66 + edge * 0.9, 0.0, 0.92) * fade;
  gl_FragColor = vec4(col, alpha);
}
`;

const flashFrag = `
precision highp float;
varying vec2 vUv;
uniform float uFlash;
uniform float uLife;
void main() {
  float life = clamp(uLife, 0.0, 1.0);
  float impact = smoothstep(0.0, 0.04, life) * (1.0 - smoothstep(0.08, 0.22, life));
  float bolt = clamp(uFlash, 0.0, 1.0);
  float d = length((vUv - 0.5) * vec2(1.15, 1.0));
  float wash = max(impact, bolt * 0.45) * mix(0.72, 0.08, smoothstep(0.0, 0.8, d));
  vec3 col = mix(vec3(0.85, 0.93, 1.0), vec3(1.0, 0.16, 0.03), impact * (1.0 - bolt));
  gl_FragColor = vec4(col, wash);
}
`;

const heatFrag = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uMap;
uniform float uTime;
uniform float uAmt;
${noise}
void main() {
  float n = fbm(vUv * 3.2 + vec2(0.0, -uTime * 0.45));
  vec2 o = vec2(n - 0.5, fbm(vUv * 3.2 + vec2(4.0, uTime * 0.3)) - 0.5) * 0.012 * uAmt;
  vec3 a = texture2D(uMap, vUv).rgb;
  vec3 b = texture2D(uMap, vUv + o).rgb;
  vec3 col = vec3(b.r, a.g, a.b);
  float k = smoothstep(0.002, 0.02, length(o)) * uAmt * 0.55;
  gl_FragColor = vec4(col, k);
}
`;

const veilFrag = `
precision highp float;
varying vec2 vUv;
uniform float uFire;
uniform float uDark;
uniform float uBolt;
uniform float uIce;
uniform float uWood;
void main() {
  vec2 p = vUv - 0.5;
  float soft = exp(-dot(p, p) * 4.2);
  vec3 col = vec3(1.0, 0.32, 0.04) * uFire
    + vec3(0.42, 0.02, 0.015) * uDark
    + vec3(0.35, 0.62, 1.0) * uBolt
    + vec3(0.55, 0.82, 1.0) * uIce
    + vec3(0.25, 0.7, 0.18) * uWood;
  gl_FragColor = vec4(col, soft * 0.14);
}
`;

const pointVert = `
attribute float aSize;
attribute vec3 aColor;
varying vec3 vColor;
void main() {
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * (6.0 / max(1.0, -mv.z));
  gl_Position = projectionMatrix * mv;
}
`;

const pointFrag = `
precision highp float;
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(vColor, a);
}
`;

type Mote = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  size: number;
  r: number;
  g: number;
  b: number;
};

function blank(count: number): Mote[] {
  return Array.from({ length: count }, () => ({
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, size: 8, r: 1, g: 1, b: 1,
  }));
}

function spawn(pool: Mote[], mote: Omit<Mote, "life"> & { life: number }) {
  const slot = pool.find((item) => item.life <= 0);
  if (!slot) return;
  Object.assign(slot, mote);
}

function Sheet({
  fragment,
  blending,
  position,
  scale,
  crimson,
  level,
}: {
  fragment: string;
  blending: THREE.Blending;
  position: [number, number, number];
  scale: [number, number, number];
  crimson?: boolean;
  level: () => number;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uVel: { value: 0 },
      uPulse: { value: 0 },
      uPointer: { value: 0.5 },
      uCrimson: { value: crimson ? 1 : 0 },
    }),
    [crimson],
  );

  useFrame(({ clock }) => {
    const material = mesh.current?.material as THREE.ShaderMaterial | undefined;
    if (!mesh.current || !material) return;
    const amount = level();
    mesh.current.visible = amount > 0.02;
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uIntensity.value = amount;
    material.uniforms.uVel.value = stage.velocity;
    material.uniforms.uPulse.value = stage.pulse;
    material.uniforms.uPointer.value = stage.pointerX;
    const lean = (stage.pointerX - 0.5) * 0.7 * Math.min(1, amount);
    mesh.current.position.x = position[0] + lean;
  });

  return (
    <mesh ref={mesh} position={position} scale={scale} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={blending}
        toneMapped={false}
        vertexShader={vert}
        fragmentShader={fragment}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function leafTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.translate(32, 128);
  const ink = ctx.createLinearGradient(0, 0, 0, -128);
  ink.addColorStop(0, "#1c4d12");
  ink.addColorStop(1, "#b6e06a");
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(28, -24, 26, -90, 0, -124);
  ctx.bezierCurveTo(-26, -90, -28, -24, 0, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(230, 255, 180, 0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, -118);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Leaves() {
  const count = phone ? 18 : 56;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const map = useMemo(() => leafTexture(), []);
  const geometry = useMemo(() => new THREE.PlaneGeometry(0.32, 0.58), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const n = Math.sin(index * 12.9898 + 3.1) * 43758.5453;
        const a = n - Math.floor(n);
        const m = Math.sin(index * 78.233 + 1.7) * 43758.5453;
        const b = m - Math.floor(m);
        return {
          x: (a - 0.5) * 6.2,
          y: (b - 0.4) * 3.4,
          spin: 0.4 + a * 1.4,
          phase: b * 6.2,
          scale: 0.35 + a * 0.55,
        };
      }),
    [count],
  );

  useFrame(({ clock }) => {
    const tree = mesh.current;
    if (!tree) return;
    const cast = stage.burstKind === "wood" ? stage.burst : 0;
    const on = stage.chapter === "forest" || stage.chapter === "fall" || cast > 0.02;
    tree.visible = on;
    if (!on) return;
    const time = clock.elapsedTime;
    const gust = 0.15 + stage.velocity * 0.9 + cast;
    seeds.forEach((seed, index) => {
      const sway = Math.sin(time * seed.spin + seed.phase) * gust;
      dummy.position.set(seed.x + sway + (stage.pointerX - 0.5) * 0.35, seed.y + Math.sin(time * 0.6 + seed.phase) * 0.2, 0);
      dummy.rotation.set(seed.phase, sway, sway * 0.8);
      dummy.scale.setScalar(seed.scale * (stage.chapter === "forest" ? 1 : 0.7 + cast));
      dummy.updateMatrix();
      tree.setMatrixAt(index, dummy.matrix);
    });
    tree.instanceMatrix.needsUpdate = true;
  });

  const material = useMemo(() => {
    if (!map) return null;
    return new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, [map]);

  if (!material) return null;
  return <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />;
}

function Spikes() {
  const group = useRef<THREE.Group>(null);
  const specs = useMemo(
    () =>
      Array.from({ length: phone ? 0 : 9 }, (_, index) => {
        const angle = (index / 9) * Math.PI * 2;
        return { angle, radius: 2.15 + (index % 4) * 0.32, height: 0.85 + (index % 3) * 0.35 };
      }),
    [],
  );

  useFrame(({ clock }) => {
    const root = group.current;
    if (!root) return;
    const cast = stage.burstKind === "ice" ? stage.burst : 0;
    const on = stage.chapter === "ice" || cast > 0.02;
    root.visible = on;
    if (!on) return;
    const grow = stage.chapter === "ice" ? 0.25 + stage.progress * 0.95 : cast;
    root.children.forEach((child, index) => {
      const spec = specs[index];
      if (!spec) return;
      const x = Math.cos(spec.angle) * spec.radius;
      const h = Math.max(0.04, spec.height * grow);
      child.position.set(x, -1.62 + h * 0.45, Math.sin(spec.angle) * 0.15);
      child.scale.set(Math.abs(x) < 1.4 ? 0.001 : 0.34, Math.abs(x) < 1.4 ? 0.001 : h, 0.34);
      child.rotation.z = Math.sin(clock.elapsedTime * 0.7 + index) * 0.04;
    });
  });

  if (phone) return null;
  return (
    <group ref={group}>
      {specs.map((spec) => (
        <mesh key={spec.angle} frustumCulled={false}>
          <coneGeometry args={[0.26, 1, 6]} />
          <meshStandardMaterial
            color="#d7f3ff"
            emissive="#1d6ea8"
            emissiveIntensity={0.45}
            roughness={0.08}
            metalness={0.12}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}
    </group>
  );
}

function Bolts() {
  const group = useRef<THREE.Group>(null);
  const built = useRef(0);
  const { camera } = useThree();

  useFrame(({ clock }) => {
    const root = group.current;
    if (!root) return;
    const clash = stage.chapter === "clash" && stage.progress > 0.36 && stage.progress < 0.8;
    const cast = stage.burstKind === "kirin" ? stage.burst : 0;
    const on = clash || cast > 0.04;
    root.visible = on;
    if (!on) return;
    const now = clock.elapsedTime;
    const flicker = 0.45 + 0.55 * Math.abs(Math.sin(now * 48));
    root.children.forEach((child, index) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = [0.45, 0.8, 1][index] * flicker * (clash ? 0.85 + stage.velocity * 0.3 : cast);
    });
    const step = phone ? 0.18 : 0.07;
    if (now - built.current < step) return;
    built.current = now;
    if (Math.random() < 0.25) stage.flash = Math.max(stage.flash, clash ? 0.28 : 0.55);

    const aim = new THREE.Vector3((stage.pointerX - 0.5) * 3.2, (0.5 - stage.pointerY) * 1.6, 0);
    const origin = cast > 0.04 ? new THREE.Vector3(aim.x, 2.3, 0) : new THREE.Vector3(-0.15, 1.7, 0);
    const end = cast > 0.04 ? aim : new THREE.Vector3(0.2, -1.35, 0);
    const paths = [jag(origin, end, phone ? 10 : 18, cast > 0.04 ? 0.28 : 0.16)];
    const branches = phone ? 2 : 5;
    for (let i = 0; i < branches; i += 1) {
      const at = paths[0][2 + Math.floor(Math.random() * Math.max(1, paths[0].length - 4))];
      const tip = at.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.8, -0.4 - Math.random() * 0.8, 0));
      paths.push(jag(at, tip, 6, 0.28));
    }
    const widths = [0.07, 0.028, 0.01];
    root.children.forEach((child, index) => {
      const positions: number[] = [];
      const indices: number[] = [];
      let cursor = 0;
      for (const path of paths) {
        const ribbon = ribbonOf(path, widths[index], camera.position);
        positions.push(...ribbon.positions);
        for (const indexValue of ribbon.indices) indices.push(indexValue + cursor);
        cursor += ribbon.count;
      }
      const mesh = child as THREE.Mesh;
      mesh.geometry.dispose();
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setIndex(indices);
      mesh.geometry = geometry;
    });
  });

  return (
    <group ref={group}>
      <mesh frustumCulled={false}>
        <bufferGeometry />
        <meshBasicMaterial color="#2f6bff" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh frustumCulled={false}>
        <bufferGeometry />
        <meshBasicMaterial color="#9fd8ff" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh frustumCulled={false}>
        <bufferGeometry />
        <meshBasicMaterial color="#ffffff" transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function jag(from: THREE.Vector3, to: THREE.Vector3, steps: number, amp: number) {
  const points = [from.clone()];
  for (let i = 1; i < steps; i += 1) {
    const point = from.clone().lerp(to, i / steps);
    point.x += (i % 2 === 0 ? -1 : 1) * (0.12 + Math.random() * amp);
    point.y += (Math.random() - 0.5) * amp * 0.35;
    points.push(point);
  }
  points.push(to.clone());
  return points;
}

function ribbonOf(points: THREE.Vector3[], width: number, camera: THREE.Vector3) {
  const positions: number[] = [];
  const indices: number[] = [];
  let count = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const side = b.clone().sub(a).cross(camera.clone().sub(mid));
    if (side.lengthSq() < 1e-8) side.set(1, 0, 0);
    side.normalize();
    const w0 = width * (1 - (i / points.length) * 0.55);
    const w1 = width * (1 - ((i + 1) / points.length) * 0.55);
    for (const vertex of [
      a.clone().addScaledVector(side, w0),
      a.clone().addScaledVector(side, -w0),
      b.clone().addScaledVector(side, w1),
      b.clone().addScaledVector(side, -w1),
    ]) {
      positions.push(vertex.x, vertex.y, vertex.z);
    }
    indices.push(count, count + 1, count + 2, count + 1, count + 3, count + 2);
    count += 4;
  }
  return { positions, indices, count };
}

function Motes() {
  const hotCount = phone ? 48 : 150;
  const softCount = phone ? 28 : 80;
  const hot = useRef(blank(hotCount));
  const soft = useRef(blank(softCount));
  const hotMesh = useRef<THREE.Points>(null);
  const softMesh = useRef<THREE.Points>(null);
  const hotPos = useMemo(() => new Float32Array(hotCount * 3), [hotCount]);
  const hotCol = useMemo(() => new Float32Array(hotCount * 3), [hotCount]);
  const hotSize = useMemo(() => new Float32Array(hotCount), [hotCount]);
  const softPos = useMemo(() => new Float32Array(softCount * 3), [softCount]);
  const softCol = useMemo(() => new Float32Array(softCount * 3), [softCount]);
  const softSize = useMemo(() => new Float32Array(softCount), [softCount]);
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(0.033, delta);
    const view = camera as THREE.PerspectiveCamera;
    const height = 2 * Math.tan((view.fov * Math.PI) / 360) * view.position.z;
    const width = height * view.aspect;
    const px = (stage.pointerX - 0.5) * width;
    const py = (0.5 - stage.pointerY) * height;
    const fire = stage.chapter === "fire" || (stage.burstKind === "katon" && stage.burst > 0.05);
    const dark = (stage.chapter === "finale" && stage.arrow > 0.03 && stage.arrow < 0.7) || (stage.burstKind === "amaterasu" && stage.burst > 0.05);
    const ice = stage.chapter === "ice" || (stage.burstKind === "ice" && stage.burst > 0.05);
    const budget = phone ? 1 : 2;

    let spawned = 0;
    const kick = () => spawned < budget && (spawned += 1);
    if (fire) {
      while (kick()) {
        spawn(hot.current, ember(px, py, true));
      }
      if (Math.random() < 0.45) spawn(soft.current, smoke(true));
    }
    if (dark && Math.random() < 0.7) {
      while (kick()) spawn(hot.current, ember(px, py, false));
      if (Math.random() < 0.35) spawn(soft.current, smoke(false));
    }
    if (ice) {
      while (kick()) spawn(soft.current, flake());
    }
    if (stage.pulse > 0.55) {
      for (let i = 0; i < (phone ? 4 : 8); i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 2.4;
        spawn(hot.current, {
          x: px, y: py, z: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          vz: 0,
          life: 0.45 + Math.random() * 0.3,
          max: 0.7,
          size: 10,
          r: 1, g: 0.75, b: 0.3,
        });
      }
    }

    const hotOn = fire || dark || stage.pulse > 0.2;
    const softOn = fire || dark || ice || stage.pulse > 0.2;
    if (!hotOn) for (const mote of hot.current) mote.life = Math.min(mote.life, 0.12);
    if (!softOn) for (const mote of soft.current) mote.life = Math.min(mote.life, 0.12);
    step(hot.current, dt, px, py, true);
    step(soft.current, dt, px, py, false);
    write(hot.current, hotMesh.current, hotPos, hotCol, hotSize);
    write(soft.current, softMesh.current, softPos, softCol, softSize);
  });

  return (
    <>
      <points ref={hotMesh} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[hotPos, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[hotCol, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[hotSize, 1]} />
        </bufferGeometry>
        <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} vertexShader={pointVert} fragmentShader={pointFrag} />
      </points>
      <points ref={softMesh} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[softPos, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[softCol, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[softSize, 1]} />
        </bufferGeometry>
        <shaderMaterial transparent depthWrite={false} blending={THREE.NormalBlending} toneMapped={false} vertexShader={pointVert} fragmentShader={pointFrag} />
      </points>
    </>
  );
}

function ember(px: number, py: number, warm: boolean): Mote {
  return {
    x: (Math.random() - 0.5) * 3.2 + px * 0.15,
    y: -1.3 + Math.random() * 0.4,
    z: 0,
    vx: (Math.random() - 0.5) * 0.8,
    vy: 0.6 + Math.random() * 1.6 + stage.velocity,
    vz: 0,
    life: 0.7 + Math.random() * 0.8,
    max: 1.4,
    size: warm ? 14 : 11,
    r: warm ? 1 : 0.85,
    g: warm ? 0.45 : 0.08,
    b: warm ? 0.08 : 0.02,
  };
}

function smoke(warm: boolean): Mote {
  return {
    x: (Math.random() - 0.5) * 2.4,
    y: -0.8,
    z: 0,
    vx: (Math.random() - 0.5) * 0.3,
    vy: 0.35 + Math.random() * 0.4,
    vz: 0,
    life: 1.4 + Math.random(),
    max: 2.2,
    size: 28,
    r: warm ? 0.18 : 0.05,
    g: warm ? 0.12 : 0.02,
    b: warm ? 0.1 : 0.03,
  };
}

function flake(): Mote {
  return {
    x: (Math.random() - 0.5) * 6,
    y: 1.6 + Math.random(),
    z: 0,
    vx: 0.15,
    vy: -0.35 - Math.random() * 0.45,
    vz: 0,
    life: 3.5,
    max: 3.5,
    size: 7,
    r: 0.85,
    g: 0.93,
    b: 1,
  };
}

function step(pool: Mote[], dt: number, px: number, py: number, rise: boolean) {
  for (const mote of pool) {
    if (mote.life <= 0) continue;
    mote.life -= dt;
    mote.vy += (rise ? 0.35 : -0.15) * dt;
    mote.vx *= Math.pow(0.985, dt * 60);
    mote.vy *= Math.pow(0.992, dt * 60);
    mote.vx += Math.sin(mote.life * 6 + mote.x) * 0.4 * dt;
    const dx = px - mote.x;
    const dy = py - mote.y;
    if (dx * dx + dy * dy < 2.2) {
      mote.vx += dx * 0.35 * dt;
      mote.vy += dy * 0.35 * dt;
    }
    mote.x += mote.vx * dt;
    mote.y += mote.vy * dt;
  }
}

function write(pool: Mote[], mesh: THREE.Points | null, pos: Float32Array, col: Float32Array, size: Float32Array) {
  if (!mesh) return;
  let alive = 0;
  pool.forEach((mote, index) => {
    const k = mote.life > 0 ? Math.min(1, mote.life / mote.max) : 0;
    if (k > 0) alive += 1;
    pos[index * 3] = k > 0 ? mote.x : 0;
    pos[index * 3 + 1] = k > 0 ? mote.y : -40;
    pos[index * 3 + 2] = 0;
    col[index * 3] = mote.r;
    col[index * 3 + 1] = mote.g;
    col[index * 3 + 2] = mote.b;
    size[index] = k > 0 ? mote.size * (0.55 + (1 - k) * 0.7) : 0;
  });
  mesh.visible = alive > 0;
  const geometry = mesh.geometry;
  (geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  (geometry.getAttribute("aColor") as THREE.BufferAttribute).needsUpdate = true;
  (geometry.getAttribute("aSize") as THREE.BufferAttribute).needsUpdate = true;
}

function Finale() {
  const fire = useRef<THREE.Mesh>(null);
  const flash = useRef<THREE.Mesh>(null);
  const fireUniforms = useMemo(() => ({ uTime: { value: 0 }, uLife: { value: 0 } }), []);
  const flashUniforms = useMemo(() => ({ uFlash: { value: 0 }, uLife: { value: 0 } }), []);

  useFrame(({ clock }) => {
    const life = stage.chapter === "finale" ? stage.arrow : 0;
    const fireMaterial = fire.current?.material as THREE.ShaderMaterial | undefined;
    if (fire.current && fireMaterial) {
      fire.current.visible = life > 0.012 && life < 0.995;
      fireMaterial.uniforms.uTime.value = clock.elapsedTime;
      fireMaterial.uniforms.uLife.value = life;
    }
    const flashMaterial = flash.current?.material as THREE.ShaderMaterial | undefined;
    if (flash.current && flashMaterial) {
      flashMaterial.uniforms.uLife.value = life;
      flashMaterial.uniforms.uFlash.value = stage.flash;
      flash.current.visible = (life > 0.01 && life < 0.28) || stage.flash > 0.04;
    }
  });

  return (
    <>
      <mesh ref={fire} frustumCulled={false} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.NormalBlending}
          toneMapped={false}
          vertexShader={coverVert}
          fragmentShader={infernoFrag}
          uniforms={fireUniforms}
        />
      </mesh>
      <mesh ref={flash} frustumCulled={false} renderOrder={3}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          vertexShader={coverVert}
          fragmentShader={flashFrag}
          uniforms={flashUniforms}
        />
      </mesh>
    </>
  );
}

function Heat() {
  const mesh = useRef<THREE.Mesh>(null);
  const map = useRef<THREE.VideoTexture | null>(null);
  const uniforms = useMemo(
    () => ({
      uMap: { value: new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1) },
      uTime: { value: 0 },
      uAmt: { value: 0 },
    }),
    [],
  );

  useFrame(({ clock }) => {
    const material = mesh.current?.material as THREE.ShaderMaterial | undefined;
    if (!mesh.current || !material) return;
    const video = document.querySelector("video.film.is-on") as HTMLVideoElement | null;
    const finale = stage.chapter === "finale" ? stage.arrow * (1 - smooth(stage.arrow)) : 0;
    const amount =
      (stage.chapter === "fire" ? 0.75 : 0) +
      finale +
      ((stage.burstKind === "katon" || stage.burstKind === "amaterasu") && stage.burst > 0.05 ? stage.burst * 0.7 : 0);
    if (!video || video.readyState < 2 || amount < 0.04) {
      mesh.current.visible = false;
      return;
    }
    if (!map.current || map.current.image !== video) {
      map.current?.dispose();
      map.current = new THREE.VideoTexture(video);
      map.current.colorSpace = THREE.SRGBColorSpace;
      material.uniforms.uMap.value = map.current;
    }
    map.current.needsUpdate = true;
    mesh.current.visible = true;
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uAmt.value = Math.min(1, amount);
  });

  if (phone) return null;
  return (
    <mesh ref={mesh} frustumCulled={false} renderOrder={1}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.NormalBlending}
        toneMapped={false}
        vertexShader={coverVert}
        fragmentShader={heatFrag}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function smooth(life: number) {
  const x = Math.min(1, Math.max(0, (life - 0.45) / 0.4));
  return x * x * (3 - 2 * x);
}

function Veil() {
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uFire: { value: 0 },
      uDark: { value: 0 },
      uBolt: { value: 0 },
      uIce: { value: 0 },
      uWood: { value: 0 },
    }),
    [],
  );

  useFrame(() => {
    const material = mesh.current?.material as THREE.ShaderMaterial | undefined;
    if (!mesh.current || !material) return;
    const fire = Math.max(stage.chapter === "fire" ? 0.8 : 0, stage.burstKind === "katon" ? stage.burst : 0);
    const dark = Math.max(
      stage.chapter === "eye" ? 0.45 : 0,
      stage.chapter === "finale" && stage.arrow > 0.02 && stage.arrow < 0.85 ? stage.arrow : 0,
      stage.burstKind === "amaterasu" ? stage.burst : 0,
    );
    const bolt = Math.max(
      stage.chapter === "clash" && stage.progress > 0.36 && stage.progress < 0.8 ? 0.7 : 0,
      stage.burstKind === "kirin" ? stage.burst : 0,
    );
    const ice = Math.max(stage.chapter === "ice" ? 0.45 : 0, stage.burstKind === "ice" ? stage.burst : 0);
    const wood = Math.max(stage.chapter === "forest" ? 0.35 : 0, stage.burstKind === "wood" ? stage.burst : 0);
    material.uniforms.uFire.value = fire;
    material.uniforms.uDark.value = dark;
    material.uniforms.uBolt.value = bolt;
    material.uniforms.uIce.value = ice;
    material.uniforms.uWood.value = wood;
    mesh.current.visible = fire + dark + bolt + ice + wood > 0.04;
  });

  return (
    <mesh ref={mesh} frustumCulled={false} renderOrder={5}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        vertexShader={coverVert}
        fragmentShader={veilFrag}
        uniforms={uniforms}
      />
    </mesh>
  );
}

export function Jutsu() {
  useFrame((_, delta) => {
    const rate = stage.jutsu >= 0 ? 0.16 : 0.32;
    if (stage.burst > 0) stage.burst = Math.max(0, stage.burst - delta * rate);
    if (stage.burst <= 0.01) stage.jutsu = -1;
  });

  const wide: [number, number, number] = phone ? [3.3, 2.2, 1] : [4.8, 3.1, 1];

  return (
    <>
      <Heat />
      <Sheet
        fragment={katonFrag}
        blending={THREE.AdditiveBlending}
        position={[0, -0.85, 0]}
        scale={phone ? [3.4, 2.4, 1] : [5.2, 3.4, 1]}
        level={() => Math.max(stage.chapter === "fire" ? 0.72 + stage.velocity * 0.28 : 0, stage.burstKind === "katon" ? stage.burst : 0)}
      />
      <Sheet
        fragment={darkFrag}
        blending={THREE.NormalBlending}
        position={[0, -0.55, 0.05]}
        scale={wide}
        level={() => Math.max(stage.chapter === "eye" ? 0.62 : 0, stage.burstKind === "amaterasu" ? stage.burst : 0)}
      />
      <Sheet
        fragment={frostFrag}
        blending={THREE.NormalBlending}
        position={[0, -1.15, -0.1]}
        scale={phone ? [4, 2.2, 1] : [6.4, 3.2, 1]}
        level={() => Math.max(stage.chapter === "ice" ? 0.42 : 0, stage.burstKind === "ice" ? stage.burst : 0)}
      />
      <Sheet
        fragment={canopyFrag}
        blending={THREE.NormalBlending}
        position={[0, -0.4, -0.2]}
        scale={wide}
        level={() => Math.max(stage.chapter === "forest" ? 0.55 : 0, stage.burstKind === "wood" ? stage.burst * 0.8 : 0)}
      />
      <Spikes />
      <Leaves />
      <Bolts />
      <Motes />
      <Finale />
      <Veil />
    </>
  );
}
