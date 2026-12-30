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
  crease: 640,
  half: 1200,
  "nose-crease": 560,
  nose: 1100,
  "wing-crease": 560,
  wings: 1100,
  fly: 1600,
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
          <div className="plane-nose">
            <div className="plane-face plane-face-front" />
            <div className="plane-face plane-face-back" />
          </div>
          <div className="plane-wing plane-wing-left">
            <div className="plane-face plane-face-front" />
            <div className="plane-face plane-face-back" />
          </div>
          <div className="plane-wing plane-wing-right">
            <div className="plane-face plane-face-front" />
            <div className="plane-face plane-face-back" />
          </div>
          <svg className="plane-creases" viewBox="0 0 480 620" aria-hidden="true">
            <path className="crease crease-v" d="M240 18 C238 160 243 320 239 602" />
            <path className="crease crease-nose" d="M252 172 C310 164 380 178 456 168" />
            <path className="crease crease-wing-l" d="M292 220 C300 360 308 480 318 596" />
            <path className="crease crease-wing-r" d="M428 220 C420 360 412 480 402 596" />
          </svg>
        </div>
      </div>
      <p className="sr-only" role="status">
        Folding the letter into a paper plane.
      </p>
    </div>
  );
}
