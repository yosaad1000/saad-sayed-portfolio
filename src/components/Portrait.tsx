"use client";

import { useState } from "react";
import Image from "next/image";
import { photo } from "@/data/site";

export function Portrait({
  className = "",
  size = "hero",
}: {
  className?: string;
  size?: "hero" | "footer" | "about";
}) {
  const [failed, setFailed] = useState(false);
  const about = size === "about";
  const src = about ? photo.portraitSrc : photo.src;
  const position = about ? photo.portraitPosition : photo.position;
  const sizes = about
    ? "(max-width: 900px) 72vw, 280px"
    : size === "hero"
      ? "120px"
      : "132px";

  return (
    <span className={`portrait portrait-${size} ${className}`.trim()}>
      {failed ? (
        <span className="portrait-fallback" aria-hidden="true">
          {photo.monogram}
        </span>
      ) : (
        <Image
          src={src}
          alt={about ? photo.portraitAlt : photo.alt}
          fill
          sizes={sizes}
          priority={size === "hero"}
          style={{ objectFit: "cover", objectPosition: position }}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
