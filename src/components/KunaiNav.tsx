"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { navigation } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { motionReduced } from "@/lib/intro";
import { stage } from "@/lib/stage";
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
  const cursorXY = useRef({ x: 0, y: 0 });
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
    if (!window.matchMedia("(pointer: fine)").matches || motionReduced()) return;
    const trails = [...node.querySelectorAll<HTMLElement>(".blade-trail")];
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let angle = 0;
    let targetAngle = 0;
    const trail = trails.map(() => ({ x, y }));
    cursorXY.current = { x, y };

    const onMove = (event: PointerEvent) => {
      const dx = event.clientX - tx;
      const dy = event.clientY - ty;
      tx = event.clientX;
      ty = event.clientY;
      stage.pointerX = event.clientX / window.innerWidth;
      stage.pointerY = event.clientY / window.innerHeight;
      if (Math.hypot(dx, dy) > 0.6) targetAngle = Math.atan2(dy, dx);
      const link = (event.target as HTMLElement | null)?.closest("a, button");
      node.classList.toggle("is-magnet", Boolean(link));
      if (link) {
        const rect = link.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        tx += (cx - tx) * 0.28;
        ty += (cy - ty) * 0.28;
        targetAngle = Math.atan2(cy - y, cx - x);
      }
    };
    const onDown = () => {
      node.classList.remove("is-spin");
      void node.offsetWidth;
      node.classList.add("is-spin");
    };
    const onTab = (event: KeyboardEvent) => {
      if (event.key === "Tab") document.documentElement.classList.add("using-keys");
    };
    const onPointer = () => document.documentElement.classList.remove("using-keys");
    let frame = 0;
    const loop = () => {
      x += (tx - x) * 0.38;
      y += (ty - y) * 0.38;
      let delta = targetAngle - angle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      angle += delta * 0.28;
      cursorXY.current = { x, y };
      node.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(angle * 180) / Math.PI}deg)`;
      trail.forEach((point, index) => {
        const previous = index === 0 ? { x, y } : trail[index - 1];
        point.x += (previous.x - point.x) * 0.42;
        point.y += (previous.y - point.y) * 0.42;
        trails[index].style.transform = `translate3d(${point.x - x}px, ${point.y - y}px, 0) rotate(${(-angle * 180) / Math.PI}deg)`;
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onTab);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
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
    const mark = cursorRef.current?.querySelector(".kunai");
    if (mark && !motionReduced()) {
      const ghost = document.createElement("div");
      ghost.className = "kunai-ghost";
      ghost.appendChild(mark.cloneNode(true));
      const from = cursorXY.current;
      const dest = target.getBoundingClientRect();
      ghost.style.left = `${from.x}px`;
      ghost.style.top = `${from.y}px`;
      document.body.appendChild(ghost);
      gsap.fromTo(
        ghost,
        { rotation: 0 },
        {
          left: dest.left + Math.min(dest.width * 0.25, 180),
          top: Math.max(72, Math.min(window.innerHeight * 0.62, dest.top + 48)),
          rotation: 520,
          duration: 0.7,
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
        <span className="blade-trail" />
        <span className="blade-trail" />
        <span className="blade-trail" />
        <KunaiMark className="kunai" />
        <EyeMark className="eye" />
      </div>
    </>
  );
}
