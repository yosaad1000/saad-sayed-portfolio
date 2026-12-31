"use client";

import { useSyncExternalStore } from "react";
import { person } from "@/data/site";

function subscribe(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(id);
}

function formatNow() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: person.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

export function LocalClock() {
  const time = useSyncExternalStore(subscribe, formatNow, () => "--:--:--");

  return (
    <p className="local-clock">
      <span className="status-dot" aria-hidden="true" />
      <span className="clock-label">Available</span>
      <time dateTime={time === "--:--:--" ? undefined : time}>{time}</time>
      <span className="clock-zone">
        {person.location} · {person.timeZoneLabel}
      </span>
    </p>
  );
}
