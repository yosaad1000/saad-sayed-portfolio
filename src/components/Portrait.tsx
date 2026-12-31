import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { photo } from "@/data/site";

export function hasPortrait() {
  return existsSync(join(process.cwd(), "public", "saad.jpg"));
}

export function Portrait({
  className = "",
  size = "hero",
}: {
  className?: string;
  size?: "hero" | "footer";
}) {
  const present = hasPortrait();

  return (
    <span className={`portrait portrait-${size} ${className}`.trim()}>
      {present ? (
        <Image src={photo.src} alt={photo.alt} width={264} height={264} />
      ) : (
        <span className="portrait-fallback" aria-hidden="true">
          {photo.monogram}
        </span>
      )}
    </span>
  );
}
