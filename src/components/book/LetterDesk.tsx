"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { person } from "@/data/site";
import { Handwriting, type PenPose } from "@/components/ink/Handwriting";
import { PaperPlane } from "@/components/book/PaperPlane";
import { validateLetter, type LetterErrors } from "@/lib/letter";

type LetterDeskProps = {
  onSent: () => void;
  onPen?: (pose: PenPose | null) => void;
  onWriting?: (writing: boolean) => void;
  skip?: boolean;
  speed?: number;
};

type Phase = "write" | "sending" | "fold" | "error";

const LINES = [
  { id: "title", text: `A letter for ${person.given}`, size: 30 },
  { id: "name", text: "Your name", size: 20 },
  { id: "email", text: "Your email", size: 20 },
  { id: "message", text: "Your letter", size: 20 },
] as const;

export function LetterDesk({
  onSent,
  onPen,
  onWriting,
  skip = false,
  speed = 1,
}: LetterDeskProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [errors, setErrors] = useState<LetterErrors>({});
  const [phase, setPhase] = useState<Phase>("write");
  const [notice, setNotice] = useState("");
  const [line, setLine] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const [hurry, setHurry] = useState(false);
  const inscribed = reduce || skip || hurry || line >= LINES.length;

  useEffect(() => {
    onWriting?.(!inscribed && phase === "write");
    if (inscribed) onPen?.(null);
  }, [inscribed, phase, onWriting, onPen]);

  const mailto = useMemo(() => {
    const subject = encodeURIComponent(`Letter from ${name || "a visitor"}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    return `mailto:${person.email}?subject=${subject}&body=${body}`;
  }, [name, email, message]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validateLetter({ name, email, message, company });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPhase("sending");
    setNotice("");
    onWriting?.(false);
    try {
      const response = await fetch("/api/letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, company }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setPhase("error");
        setNotice(
          data.error ||
            "The letter could not be sent. You can still email me directly.",
        );
        return;
      }
      if (reduce) {
        onSent();
        return;
      }
      setPhase("fold");
    } catch {
      setPhase("error");
      setNotice("The letter could not be sent. You can still email me directly.");
    }
  }

  if (phase === "fold") {
    return (
      <PaperPlane
        title={`A letter for ${person.given}`}
        name={name}
        email={email}
        message={message}
        onFlown={onSent}
      />
    );
  }

  return (
    <div className={`letter-desk phase-${phase}`}>
      <form
        className="letter-sheet"
        onSubmit={onSubmit}
        noValidate
        onFocusCapture={() => setHurry(true)}
      >
        <InkLine
          text={LINES[0].text}
          size={LINES[0].size}
          play={!inscribed && line === 0}
          done={inscribed || line > 0}
          speed={speed}
          onPen={onPen}
          onDone={() => setLine((current) => Math.max(current, 1))}
        />
        <label>
          <span className="sr-only">Your name</span>
          <InkLine
            text={LINES[1].text}
            size={LINES[1].size}
            play={!inscribed && line === 1}
            done={inscribed || line > 1}
            speed={speed}
            onPen={onPen}
            onDone={() => setLine((current) => Math.max(current, 2))}
          />
          <input
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            maxLength={80}
          />
          {errors.name ? <span className="field-error">{errors.name}</span> : null}
        </label>
        <label>
          <span className="sr-only">Your email</span>
          <InkLine
            text={LINES[2].text}
            size={LINES[2].size}
            play={!inscribed && line === 2}
            done={inscribed || line > 2}
            speed={speed}
            onPen={onPen}
            onDone={() => setLine((current) => Math.max(current, 3))}
          />
          <input
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            maxLength={120}
          />
          {errors.email ? <span className="field-error">{errors.email}</span> : null}
        </label>
        <label className="letter-body">
          <span className="sr-only">Your letter</span>
          <InkLine
            text={LINES[3].text}
            size={LINES[3].size}
            play={!inscribed && line === 3}
            done={inscribed || line > 3}
            speed={speed}
            onPen={onPen}
            onDone={() => setLine((current) => Math.max(current, 4))}
          />
          <textarea
            name="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={7}
            maxLength={4000}
          />
          {errors.message ? (
            <span className="field-error">{errors.message}</span>
          ) : null}
        </label>
        <label className="honeypot" aria-hidden="true">
          Company
          <input
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </label>
        <button type="submit" disabled={phase === "sending"}>
          {phase === "sending" ? "Sending…" : "Fold and send"}
        </button>
        {phase === "error" ? (
          <p className="letter-error" role="alert">
            {notice}{" "}
            <a href={mailto}>Email {person.email}</a>
          </p>
        ) : null}
      </form>
    </div>
  );
}

function InkLine({
  text,
  size,
  play,
  done,
  speed,
  onPen,
  onDone,
}: {
  text: string;
  size: number;
  play: boolean;
  done: boolean;
  speed: number;
  onPen?: (pose: PenPose | null) => void;
  onDone: () => void;
}) {
  if (!play && !done) {
    return <div className="letter-ink-slot" aria-hidden="true" />;
  }
  return (
    <div className="letter-ink" aria-hidden="true">
      <Handwriting
        text={text}
        font="allure"
        size={size}
        maxWidth={440}
        play={play}
        skip={!play}
        speed={speed}
        decorative
        onPen={onPen}
        onDone={onDone}
      />
    </div>
  );
}
