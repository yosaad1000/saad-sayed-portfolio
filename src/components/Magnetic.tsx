"use client";

import { useRef, type MouseEvent, type ReactNode, type AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
};

export function Magnetic({ children, className, onMouseMove, onMouseLeave, ...props }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  function move(event: MouseEvent<HTMLAnchorElement>) {
    onMouseMove?.(event);
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    el.style.transition = "transform 0.08s linear";
    el.style.transform = `translate3d(${x * 0.28}px, ${y * 0.38}px, 0)`;
  }

  function leave(event: MouseEvent<HTMLAnchorElement>) {
    onMouseLeave?.(event);
    const el = ref.current;
    if (!el) return;
    el.style.transition = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = "translate3d(0, 0, 0)";
  }

  return (
    <a ref={ref} className={className} onMouseMove={move} onMouseLeave={leave} {...props}>
      {children}
    </a>
  );
}
