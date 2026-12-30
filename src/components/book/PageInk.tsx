"use client";

import { useRef, useState } from "react";
import { doodles } from "@/data/doodles";
import type { BookBlock, BookPage } from "@/data/book";
import { Handwriting, type PenPose } from "@/components/ink/Handwriting";
import { InkDrawing } from "@/components/ink/InkDrawing";
import { PenNib } from "@/components/ink/PenNib";
import { tipToClient } from "@/lib/penTip";

type PageInkProps = {
  page: BookPage;
  active: boolean;
  skip: boolean;
  speed: number;
  onPen?: (pose: PenPose | null) => void;
  onDone?: () => void;
};

export function PageInk({
  page,
  active,
  skip,
  speed,
  onPen,
  onDone,
}: PageInkProps) {
  return (
    <PageInkInner
      key={`${page.id}-${active ? "on" : "off"}-${skip ? "skip" : "play"}`}
      page={page}
      active={active}
      skip={skip}
      speed={speed}
      onPen={onPen}
      onDone={onDone}
    />
  );
}

function PageInkInner({
  page,
  active,
  skip,
  speed,
  onPen,
  onDone,
}: PageInkProps) {
  const [step, setStep] = useState(active && !skip ? 0 : page.blocks.length);

  const advance = (index: number) => {
    const next = Math.max(step, index + 1);
    setStep(next);
    if (next >= page.blocks.length) onDone?.();
  };

  return (
    <div className="page-ink">
      <p className="page-label sr-only">{page.label}</p>
      {page.blocks.map((block, index) => (
        <BlockView
          key={`${page.id}-${index}`}
          block={block}
          play={active && index === step && !skip}
          done={!active || index < step || skip}
          speed={speed}
          onPen={onPen}
          onDone={() => {
            if (active) advance(index);
          }}
        />
      ))}
    </div>
  );
}

function BlockView({
  block,
  play,
  done,
  speed,
  onPen,
  onDone,
}: {
  block: BookBlock;
  play: boolean;
  done: boolean;
  speed: number;
  onPen?: (pose: PenPose | null) => void;
  onDone: () => void;
}) {
  const visible = play || done;
  const doodle = block.kind === "doodle" ? doodles[block.id] : null;
  const size = block.kind === "title" ? 32 : block.kind === "kicker" ? 16 : 18;
  const font = "allure";
  const text =
    block.kind === "links"
      ? block.items.map((item) => item.label).join("  ·  ")
      : block.kind === "doodle"
        ? ""
        : block.kind === "bullet"
          ? `– ${block.text}`
          : block.text;

  const maxWidth = 340;

  if (block.kind === "doodle" && doodle) {
    return (
      <DoodleBlock
        doodle={doodle}
        visible={visible}
        play={play}
        onPen={onPen}
        onDone={onDone}
      />
    );
  }

  if (!visible) {
    return (
      <div className="ink-slot">
        <p className="sr-only">{text}</p>
      </div>
    );
  }

  return (
    <div className={`ink-block ink-${block.kind}`}>
      <Handwriting
        text={text}
        font={font}
        size={size}
        maxWidth={maxWidth}
        play={play}
        skip={!play}
        speed={speed}
        onPen={onPen}
        onDone={onDone}
      />
      {block.kind === "links" ? (
        <ul className="page-links">
          {block.items.map((item) => (
            <li key={item.href}>
              <a href={item.href} target="_blank" rel="noreferrer">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function DoodleBlock({
  doodle,
  visible,
  play,
  onPen,
  onDone,
}: {
  doodle: { viewBox: string; paths: string[] };
  visible: boolean;
  play: boolean;
  onPen?: (pose: PenPose | null) => void;
  onDone: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState({ x: 0, y: 0, angle: 0 });
  const [drawing, setDrawing] = useState(play);

  return (
    <div ref={wrapRef} className={`ink-doodle${visible ? " is-on" : ""}`}>
      {visible ? (
        <>
          <InkDrawing
            paths={doodle.paths}
            viewBox={doodle.viewBox}
            duration={play ? 1100 : 0}
            strokeWidth={2}
            onTip={(x, y, angle) => {
              setTip({ x, y, angle });
              const svg = wrapRef.current?.querySelector("svg");
              if (!svg || !onPen) return;
              const client = tipToClient(svg, x, y);
              onPen({ x: client.x, y: client.y, angle: angle - 48 });
            }}
            onDone={
              play
                ? () => {
                    setDrawing(false);
                    onDone();
                  }
                : undefined
            }
          />
          <PenNib
            x={tip.x}
            y={tip.y}
            angle={tip.angle}
            viewBox={doodle.viewBox}
            visible={play && drawing}
          />
        </>
      ) : null}
    </div>
  );
}
