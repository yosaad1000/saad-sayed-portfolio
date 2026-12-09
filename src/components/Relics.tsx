"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { stage } from "@/lib/stage";

function sealTexture(tall: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = tall ? 320 : 160;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  ctx.fillStyle = tall ? "#f4efe4" : "#d5dbe3";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#1c140e";
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, tall ? 48 : 34, 0.5, Math.PI * 1.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(canvas.width * 0.28, canvas.height * 0.72);
  ctx.lineTo(canvas.width * 0.74, canvas.height * 0.28);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) ctx.fillRect(46, 50 + i * 24, 36 - i * 8, 5);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function puffTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const paint = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  paint.addColorStop(0, "rgba(255,255,255,0.55)");
  paint.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function Relics() {
  const phone = typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches;
  const group = useRef<THREE.Group>(null);
  const tagMap = useMemo(() => sealTexture(true), []);
  const plateMap = useMemo(() => sealTexture(false), []);
  const smokeMap = useMemo(() => puffTexture(), []);
  const petalCount = 14;

  useFrame(({ clock }) => {
    const root = group.current;
    if (!root) return;
    const intro = stage.chapter === "intro";
    const portal = stage.chapter === "fall" && stage.progress < 0.42;
    root.visible = intro || portal;
    if (!root.visible) return;
    const pull = intro ? stage.progress : 0.72 + stage.progress * 0.4;
    const radius = 2.55 * (1 - pull * 0.78) + 0.25;
    const mouseX = (stage.pointerX - 0.5) * 1.1;
    const mouseY = (0.5 - stage.pointerY) * 0.7;
    const time = clock.elapsedTime;
    root.children.forEach((child, index) => {
      if ((child as THREE.Light).isLight) return;
      const orbit = time * 0.32 + index * 0.7;
      const spread = child.name === "petal" ? radius * 0.85 : radius;
      child.position.x = Math.cos(orbit) * spread + mouseX * (0.15 + (index % 5) * 0.04);
      child.position.y = Math.sin(orbit * 0.85) * spread * 0.48 + mouseY;
      child.position.z = Math.sin(orbit * 1.3) * 0.45;
      child.rotation.y = orbit;
      child.rotation.z = orbit * 0.4;
      if (child.name === "puff") {
        const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        material.opacity = 0.18 + Math.sin(time * 1.4 + index) * 0.06;
      }
    });
  });

  if (phone) return null;

  return (
    <group ref={group}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <group name="kunai" scale={1.35}>
        <mesh position={[0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.07, 0.62, 4]} />
          <meshStandardMaterial color="#d5e4ee" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh position={[-0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.28, 8]} />
          <meshStandardMaterial color="#2a3144" roughness={0.6} />
        </mesh>
        <mesh position={[-0.24, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.07, 0.015, 8, 16]} />
          <meshStandardMaterial color="#c5d5e2" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
      <group name="shuriken">
        {[0, 1, 2, 3].map((blade) => (
          <mesh key={blade} rotation={[0, 0, (blade * Math.PI) / 4]}>
            <boxGeometry args={[0.46, 0.07, 0.02]} />
            <meshStandardMaterial color="#e8eef4" metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
      </group>
      <mesh name="tag">
        <planeGeometry args={[0.42, 0.56]} />
        <meshStandardMaterial map={tagMap} roughness={0.85} />
      </mesh>
      <mesh name="scroll" rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.62, 12]} />
        <meshStandardMaterial color="#d7c4a2" roughness={0.8} />
      </mesh>
      <mesh name="plate">
        <boxGeometry args={[0.72, 0.28, 0.05]} />
        <meshStandardMaterial map={plateMap} metalness={0.45} roughness={0.4} />
      </mesh>
      {Array.from({ length: petalCount }, (_, index) => (
        <mesh key={index} name="petal">
          <planeGeometry args={[0.12, 0.18]} />
          <meshBasicMaterial color={index % 2 ? "#e7b7c6" : "#d5e09a"} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[0, 1, 2].map((index) => (
        <mesh key={index} name="puff" position={[0.4 * index, 0.2, -0.2]}>
          <planeGeometry args={[0.7, 0.7]} />
          <meshBasicMaterial map={smokeMap} transparent opacity={0.2} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
