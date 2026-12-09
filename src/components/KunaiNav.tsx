"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { navigation } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { motionReduced } from "@/lib/intro";
import { EyeMark, KunaiMark } from "@/components/marks";

const marks: Record<string, string> = {
  "#intro": "序",
  "#eye": "眼",
  "#work": "氷",
  "#practice": "終",
  "#contact": "門",
};

export function KunaiNav() {
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const hits = useRef(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname !== "/") document.documentElement.classList.add("kunai-armed");
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    const lenis = getLenis();
    if (open) lenis?.stop();
    else lenis?.start();
    if (!open) return () => document.documentElement.classList.remove("menu-open");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const node = cursorRef.current;
    if (!node) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    const onMove = (event: PointerEvent) => {
      const dx = event.clientX - x;
      const dy = event.clientY - y;
      x = event.clientX;
      y = event.clientY;
      const target = (event.target as HTMLElement | null)?.closest("a, button");
      let angle = Math.atan2(dy, dx);
      if (target) {
        const rect = target.getBoundingClientRect();
        angle = Math.atan2(rect.top + rect.height / 2 - y, rect.left + rect.width / 2 - x);
      }
      if (Math.hypot(dx, dy) < 0.5 && !target) return;
      node.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(angle * 180) / Math.PI}deg)`;
    };
    const onTab = (event: KeyboardEvent) => {
      if (event.key === "Tab") document.documentElement.classList.add("using-keys");
    };
    const onPointer = () => document.documentElement.classList.remove("using-keys");
    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onTab);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onTab);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  function go(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    setOpen(false);
    const button = buttonRef.current;
    if (button && !motionReduced()) {
      const ghost = button.cloneNode(true) as HTMLElement;
      const rect = button.getBoundingClientRect();
      ghost.className = "kunai-ghost";
      ghost.style.left = `${rect.left}px`;
      ghost.style.top = `${rect.top}px`;
      document.body.appendChild(ghost);
      const below = target.getBoundingClientRect().top >= 0;
      gsap.fromTo(
        ghost,
        { rotation: 0 },
        {
          y: below ? window.innerHeight * 0.72 : -140,
          rotation: below ? 70 : -30,
          duration: 0.55,
          ease: "power3.in",
          onComplete: () => ghost.remove(),
        },
      );
    }
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target as HTMLElement, { offset: 0, duration: 1.15 });
    else target.scrollIntoView();
  }

  function onIndex() {
    hits.current += 1;
    window.setTimeout(() => {
      hits.current = 0;
    }, 420);
    if (hits.current >= 3) {
      hits.current = 0;
      setOpen(false);
      window.dispatchEvent(new Event("fx:kirin"));
      return;
    }
    setOpen((value) => !value);
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="index-btn"
        aria-expanded={open}
        aria-controls="site-index"
        onClick={onIndex}
      >
        <span className="index-word">Index</span>
        <KunaiMark className="index-kunai" />
      </button>
      <nav id="site-index" className={`index-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        {navigation.map((item) => (
          <a key={item.href} href={pathname === "/" ? item.href : `/${item.href}`} onClick={(event) => go(event, item.href)}>
            <span className="jp">{marks[item.href]}</span>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="cursor-blade" ref={cursorRef} aria-hidden="true">
        <KunaiMark className="kunai" />
        <EyeMark className="eye" />
      </div>
    </>
  );
}
