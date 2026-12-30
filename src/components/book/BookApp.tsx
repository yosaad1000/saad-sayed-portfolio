"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { bookPages, doodleTransitions } from "@/data/book";
import { doodles } from "@/data/doodles";
import { person } from "@/data/site";
import { InkDrawing } from "@/components/ink/InkDrawing";
import { InkPen } from "@/components/ink/InkPen";
import { tipToClient } from "@/lib/penTip";
import type { PenPose } from "@/components/ink/Handwriting";
import { ScribbleLayer } from "@/components/ink/ScribbleLayer";
import { LetterDesk } from "@/components/book/LetterDesk";
import { PageInk } from "@/components/book/PageInk";

type Mode = "closed" | "opening" | "open" | "doodle" | "tear" | "letter" | "thanks";

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 800px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return mobile;
}

export function BookApp() {
  const mobile = useIsMobile();
  const stageRef = useRef<HTMLDivElement>(null);
  const doodleRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("closed");
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState(0);
  const [flipDir, setFlipDir] = useState<1 | -1>(1);
  const [writing, setWriting] = useState(false);
  const [skip, setSkip] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [pen, setPen] = useState<PenPose>({ x: 80, y: 80, angle: -38 });
  const [penOn, setPenOn] = useState(false);
  const drag = useRef<{ x: number; active: boolean } | null>(null);
  const reduceMotion = useRef(false);

  const pages = bookPages;
  const perView = mobile ? 1 : 2;
  const maxIndex = Math.max(0, pages.length - perView);
  const visible = pages.slice(index, index + perView);

  useEffect(() => {
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const openBook = useCallback(() => {
    setMode(reduceMotion.current ? "open" : "opening");
    setIndex(0);
    setWriting(false);
    setSkip(false);
    if (!reduceMotion.current) {
      window.setTimeout(() => {
        setMode("open");
        setWriting(true);
      }, 900);
    } else {
      setWriting(true);
    }
  }, []);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (mode === "closed") {
        if (dir === 1) openBook();
        return;
      }
      if (mode === "opening" || mode !== "open") return;
      const next = index + dir * perView;
      const showingContact = pages
        .slice(index, index + perView)
        .some((page) => page.id === "contact");
      if (dir === 1 && showingContact) {
        setMode(reduceMotion.current ? "letter" : "tear");
        return;
      }
      if (next < 0 || next > maxIndex) return;

      const finish = () => {
        setIndex(Math.min(Math.max(next, 0), maxIndex));
        setFlip(0);
        setWriting(true);
        setSkip(false);
        setSpeed(1);
        setMode("open");
      };

      if (reduceMotion.current) {
        finish();
        return;
      }

      setFlipDir(dir);
      setWriting(false);
      setMode("doodle");
      window.setTimeout(() => {
        setFlip(1);
        window.setTimeout(finish, 720);
      }, 900);
    },
    [mode, index, perView, maxIndex, pages, openBook],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        go(-1);
      } else if (event.key === "Home") {
        event.preventDefault();
        setMode("closed");
        setIndex(0);
      } else if (event.key === "Enter" && mode === "closed") {
        openBook();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, mode, openBook]);

  const onPointerMove = (event: ReactPointerEvent) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!writing && mode !== "doodle") {
      setPen({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        angle: -38,
      });
      setPenOn(true);
    }
    if (drag.current?.active) {
      const dx = drag.current.x - event.clientX;
      const width = rect.width * 0.45;
      setFlip(Math.min(Math.max(dx / width, 0), 1) * (flipDir === 1 ? 1 : 1));
    }
  };

  const onPointerDown = (event: ReactPointerEvent) => {
    if (mode !== "open") return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = event.clientX - rect.left;
    if (x > rect.width * 0.72) {
      drag.current = { x: event.clientX, active: true };
      setFlipDir(1);
    } else if (x < rect.width * 0.28) {
      drag.current = { x: event.clientX, active: true };
      setFlipDir(-1);
    }
  };

  const onPointerUp = (event: ReactPointerEvent) => {
    if (!drag.current?.active) return;
    const dx = drag.current.x - event.clientX;
    drag.current = null;
    if (flipDir === 1 && dx > 50) go(1);
    else if (flipDir === -1 && dx < -50) go(-1);
    else setFlip(0);
  };

  const doodleId = doodleTransitions[index % doodleTransitions.length];
  const doodle = doodles[doodleId];

  const penPose = useMemo(() => pen, [pen]);

  return (
    <div
      className={`desk mode-${mode}${mobile ? " is-mobile" : ""}`}
      ref={stageRef}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={() => setPenOn(false)}
    >
      <div className="desk-grain" aria-hidden="true" />
      <header className="book-chrome">
        <p>{person.name}</p>
        <nav aria-label="Book">
          <button type="button" onClick={() => go(-1)} disabled={mode === "closed"}>
            Previous page
          </button>
          <button type="button" onClick={() => (mode === "closed" ? openBook() : go(1))}>
            {mode === "closed" || mode === "opening" ? "Open the book" : "Next page"}
          </button>
        </nav>
      </header>

      {mode === "closed" || mode === "opening" ? (
        <button
          type="button"
          className={`closed-book${mode === "opening" ? " is-opening" : ""}`}
          onClick={openBook}
        >
          <span className="cover-spine" />
          <span className="cover-face">
            <span className="cover-kicker">A handwritten notebook</span>
            <span className="cover-name">{person.name}</span>
            <span className="cover-role">{person.title}</span>
          </span>
          <span className="cover-edge" />
        </button>
      ) : null}

      {mode !== "closed" && mode !== "opening" && mode !== "letter" && mode !== "tear" && mode !== "thanks" ? (
        <div
          className={`open-book${flip ? " is-flipping" : ""}`}
          style={{ ["--flip" as string]: String(flip) }}
        >
          <div className="book-shadow" />
          <div className="page-stack left-stack" />
          <div className="spread">
            {visible.map((page, pageIndex) => (
              <article
                key={page.id}
                className={`sheet ${pageIndex === 0 ? "verso" : "recto"}`}
                data-page={page.id}
              >
                <div className="paper-fiber" />
                <div className="margin-rule" />
                <PageInk
                  page={page}
                  active={writing && mode === "open" && pageIndex === visible.length - 1}
                  skip={skip}
                  speed={speed}
                  onPen={(pose) => {
                    if (!pose) return;
                    const stage = stageRef.current;
                    if (!stage) return;
                    const a = stage.getBoundingClientRect();
                    setPen({
                      x: pose.x - a.left,
                      y: pose.y - a.top,
                      angle: pose.angle,
                    });
                    setPenOn(true);
                  }}
                  onDone={() => setWriting(false)}
                />
                <ScribbleLayer enabled={mode === "open"} />
                <span className="page-number">{index + pageIndex + 1}</span>
              </article>
            ))}
            {!mobile && visible.length === 1 ? (
              <article className="sheet recto blank-sheet">
                <div className="paper-fiber" />
              </article>
            ) : null}
          </div>
          <div className="page-stack right-stack" />
          <div
            className="flip-shade"
            style={{ opacity: flip * 0.45 }}
            aria-hidden="true"
          />
        </div>
      ) : null}

      {mode === "doodle" && doodle ? (
        <div className="doodle-transition" aria-hidden="true" ref={doodleRef}>
          <InkDrawing
            paths={doodle.paths}
            viewBox={doodle.viewBox}
            duration={800}
            strokeWidth={2.2}
            onTip={(x, y, angle) => {
              const svg = doodleRef.current?.querySelector("svg");
              const stage = stageRef.current;
              if (!svg || !stage) return;
              const client = tipToClient(svg, x, y);
              const box = stage.getBoundingClientRect();
              setPen({
                x: client.x - box.left,
                y: client.y - box.top,
                angle: angle - 48,
              });
              setPenOn(true);
            }}
          />
        </div>
      ) : null}

      {mode === "tear" ? (
        <div className="tear-stage">
          <div className="torn-page">
            <div className="paper-fiber" />
            <p>Write to me</p>
          </div>
          <button
            type="button"
            className="tear-continue"
            onClick={() => setMode("letter")}
          >
            Take the page
          </button>
          <TearTimer onDone={() => setMode("letter")} />
        </div>
      ) : null}

      {mode === "letter" ? (
        <LetterDesk
          skip={skip}
          speed={speed}
          onWriting={setWriting}
          onPen={(pose) => {
            if (!pose) return;
            const stage = stageRef.current;
            if (!stage) return;
            const box = stage.getBoundingClientRect();
            setPen({
              x: pose.x - box.left,
              y: pose.y - box.top,
              angle: pose.angle,
            });
            setPenOn(true);
          }}
          onSent={() => {
            setWriting(false);
            setPenOn(false);
            setMode("thanks");
          }}
        />
      ) : null}

      {mode === "thanks" ? (
        <div className="thanks-page">
          <article className="sheet">
            <div className="paper-fiber" />
            <PageInk
              page={{
                id: "thanks",
                label: "Thank you",
                blocks: [
                  { kind: "title", text: "Thank you" },
                  {
                    kind: "body",
                    text: "Your letter is on its way. I will write back soon.",
                  },
                  { kind: "doodle", id: "marginFlourish" },
                ],
              }}
              active
              skip={false}
              speed={1}
            />
          </article>
        </div>
      ) : null}

      <InkPen
        x={penPose.x}
        y={penPose.y}
        angle={penPose.angle}
        writing={writing}
        visible={
          penOn &&
          mode !== "tear" &&
          mode !== "thanks" &&
          (mode !== "letter" || writing)
        }
      />

      <p className="hint">
        Drag a page corner, use arrow keys, or swipe. Click the pen while it writes to hurry the ink.
      </p>

      <button
        type="button"
        className="pen-hit"
        aria-label="Speed up the handwriting"
        onClick={() => {
          if (writing) {
            setSpeed(3.2);
            setSkip(true);
          }
        }}
      />
    </div>
  );
}

function TearTimer({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(onDone, reduce ? 0 : 1800);
    return () => window.clearTimeout(id);
  }, [onDone]);
  return null;
}
