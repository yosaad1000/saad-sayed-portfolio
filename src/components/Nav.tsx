"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navigation, person } from "@/data/site";
import { getLenis } from "@/lib/lenis";

export function Nav() {
  const pathname = usePathname();
  const [night, setNight] = useState(true);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-surface]"));
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        setNight((visible.target as HTMLElement).dataset.surface !== "paper");
      },
      { rootMargin: "-8% 0px -75% 0px", threshold: [0.15, 0.4, 0.75] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setOpen(false);
    const el = bar.current;
    if (!el) return;
    if (document.documentElement.classList.contains("reduce-motion")) return;
    const animation = el.animate(
      [
        { transform: "scaleX(0)", opacity: 1 },
        { transform: "scaleX(1)", opacity: 1, offset: 0.72 },
        { transform: "scaleX(1)", opacity: 0 },
      ],
      { duration: 700, easing: "cubic-bezier(0.76, 0, 0.18, 1)" },
    );
    return () => animation.cancel();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = menuRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = root ? Array.from(root.querySelectorAll<HTMLElement>("a, button")) : [];
    focusable[0]?.focus();
    getLenis()?.stop();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || focusable.length === 0) return;
      const firstItem = focusable[0];
      const lastItem = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      getLenis()?.start();
      previous?.focus();
    };
  }, [open]);

  function hrefFor(hash: string) {
    return pathname === "/" ? hash : `/${hash}`;
  }

  return (
    <header className="nav" data-tone={night ? "night" : "paper"}>
      <Link href="/" className="nav-mark" aria-label={`${person.name}, home`}>
        SS
      </Link>
      <nav className="nav-links" aria-label="Primary">
        {navigation.map((item) => (
          <a key={item.href} href={hrefFor(item.href)}>
            {item.label}
          </a>
        ))}
      </nav>
      <button
        ref={toggleRef}
        className="nav-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <span className="route-bar" ref={bar} />
      {open ? (
        <div className="menu" id="site-menu" ref={menuRef} role="dialog" aria-modal="true" aria-label="Menu">
          <button className="menu-close" type="button" onClick={() => setOpen(false)}>
            Close
          </button>
          {navigation.map((item) => (
            <a key={item.href} href={hrefFor(item.href)} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
        </div>
      ) : null}
    </header>
  );
}
