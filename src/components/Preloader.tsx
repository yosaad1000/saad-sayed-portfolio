"use client";

import { useEffect, useRef, useState } from "react";
import { EyeMark } from "@/components/marks";

export function Preloader() {
  const finishRef = useRef<() => void>(() => undefined);
  const [leave, setLeave] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      const root = document.documentElement;
      if (root.classList.contains("reduce-motion") || root.classList.contains("skip-intro")) {
        window.dispatchEvent(new Event("intro:unlock"));
        setHide(true);
        return;
      }
      root.classList.add("intro-leave");
      setLeave(true);
      window.dispatchEvent(new Event("intro:unlock"));
      try {
        sessionStorage.setItem("ss-intro", "1");
      } catch {
        /* private mode */
      }
      window.setTimeout(() => setHide(true), 720);
    };
    finishRef.current = finish;
    const root = document.documentElement;
    if (root.classList.contains("reduce-motion") || root.classList.contains("skip-intro")) {
      finish();
      return;
    }
    window.addEventListener("film:ready", finish, { once: true });
    const cap = window.setTimeout(finish, 2600);
    return () => {
      window.removeEventListener("film:ready", finish);
      window.clearTimeout(cap);
    };
  }, []);

  if (hide) return null;

  return (
    <div className={`preloader ${leave ? "is-leave" : ""}`} role="status">
      <EyeMark className="pre-eye" />
      <p className="jp">序</p>
      <p className="pre-name">Saad Sayed</p>
      <button type="button" className="text-btn" onClick={() => finishRef.current()}>
        Enter
      </button>
    </div>
  );
}
