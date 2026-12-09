"use client";

import { useState } from "react";
import { Crest } from "@/components/marks";

const found = new Set<string>();

export function Leaf({ id, className }: { id: string; className?: string }) {
  const [on, setOn] = useState(found.has(id));

  return (
    <button
      type="button"
      className={`leaf ${className ?? ""} ${on ? "is-found" : ""}`}
      aria-pressed={on}
      aria-label="Hidden leaf"
      onClick={() => {
        found.add(id);
        setOn(true);
        if (found.size >= 5) window.dispatchEvent(new Event("fx:crest"));
      }}
    >
      <Crest />
    </button>
  );
}
