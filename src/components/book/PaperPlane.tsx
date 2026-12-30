"use client";

import { useEffect, useState } from "react";

export type FoldStep =
  | "sheet"
  | "crease"
  | "half"
  | "nose-crease"
  | "nose"
  | "wing-crease"
  | "wings"
  | "fly";

const ORDER: FoldStep[] = [
  "sheet",
  "crease",
  "half",
  "nose-crease",
  "nose",
  "wing-crease",
  "wings",
  "fly",
];

const HOLD_MS: Record<FoldStep, number> = {
  sheet: 420,
  crease: 700,
  half: 1300,
  "nose-crease": 720,
  nose: 1600,
  "wing-crease": 900,
  wings: 1700,
  fly: 1700,
};

type PaperPlaneProps = {
  title: string;
  name: string;
  email: string;
  message: string;
  onFlown: () => void;
};

export function PaperPlane({
  title,
  name,
  email,
  message,
  onFlown,
}: PaperPlaneProps) {
  const [step, setStep] = useState<FoldStep>("sheet");

  useEffect(() => {
    const index = ORDER.indexOf(step);
    const wait = HOLD_MS[step];
    const id = window.setTimeout(() => {
      if (step === "fly") {
        onFlown();
        return;
      }
      setStep(ORDER[index + 1] ?? "fly");
    }, wait);
    return () => window.clearTimeout(id);
  }, [step, onFlown]);

  const letter = (
    <div className="plane-letter">
      <p className="plane-title">{title}</p>
      <p>{name}</p>
      <p>{email}</p>
      <p className="plane-message">{message}</p>
    </div>
  );

  return (
    <div className="letter-desk phase-plane">
      <div
        className={`paper-plane step-${step}`}
        data-fold-step={step}
        aria-hidden="true"
      >
        <div className="plane-packet">
          <div className="plane-half plane-half-right">
            <div className="plane-clip plane-clip-right">{letter}</div>
          </div>
          <div className="plane-half plane-half-left">
            <div className="plane-face plane-face-front">
              <div className="plane-clip plane-clip-left">{letter}</div>
            </div>
            <div className="plane-face plane-face-back" />
          </div>
          <div className="plane-strip">
            <div className="plane-blank-body" />
            <div className="nose-flap nose-flap-left">
              <div className="flap-hinge">
                <div className="flap-face flap-front" />
                <div className="flap-face flap-back" />
              </div>
            </div>
            <div className="nose-flap nose-flap-right">
              <div className="flap-hinge">
                <div className="flap-face flap-front" />
                <div className="flap-face flap-back" />
              </div>
            </div>
            <div className="wing-flap wing-flap-left">
              <div className="flap-hinge">
                <div className="flap-face flap-front" />
                <div className="flap-face flap-back" />
              </div>
            </div>
            <div className="wing-flap wing-flap-right">
              <div className="flap-hinge">
                <div className="flap-face flap-front" />
                <div className="flap-face flap-back" />
              </div>
            </div>
            <svg className="plane-creases plane-creases-strip" viewBox="0 0 240 620" aria-hidden="true">
              <path className="crease crease-nose-l" d="M120 4 C116 70 64 146 2 223" />
              <path className="crease crease-nose-r" d="M120 4 C126 72 178 148 238 223" />
              <path className="crease crease-wing-l" d="M58 236 C56 360 54 480 52 608" />
              <path className="crease crease-wing-r" d="M182 236 C184 360 186 480 188 608" />
            </svg>
          </div>
          <svg className="plane-creases plane-creases-sheet" viewBox="0 0 480 620" aria-hidden="true">
            <path className="crease crease-v" d="M240 18 C238 160 243 320 239 602" />
          </svg>
        </div>
      </div>
      <p className="sr-only" role="status">
        Folding the letter into a paper plane.
      </p>
    </div>
  );
}
