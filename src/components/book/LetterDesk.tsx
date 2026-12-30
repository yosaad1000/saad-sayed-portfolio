"use client";

import { FormEvent, useMemo, useState } from "react";
import { person } from "@/data/site";
import { validateLetter, type LetterErrors } from "@/lib/letter";

type LetterDeskProps = {
  onSent: () => void;
};

type Phase = "write" | "sending" | "fold" | "fly" | "error";

export function LetterDesk({ onSent }: LetterDeskProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [errors, setErrors] = useState<LetterErrors>({});
  const [phase, setPhase] = useState<Phase>("write");
  const [notice, setNotice] = useState("");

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
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        onSent();
        return;
      }
      setPhase("fold");
      window.setTimeout(() => setPhase("fly"), 1600);
      window.setTimeout(() => onSent(), 3200);
    } catch {
      setPhase("error");
      setNotice("The letter could not be sent. You can still email me directly.");
    }
  }

  return (
    <div className={`letter-desk phase-${phase}`}>
      <form className="letter-sheet" onSubmit={onSubmit} noValidate>
        <p className="letter-kicker">A letter for {person.given}</p>
        <label>
          Your name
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
          Your email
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
          Your letter
          <textarea
            name="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={8}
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
        <button type="submit" disabled={phase === "sending" || phase === "fold" || phase === "fly"}>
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
