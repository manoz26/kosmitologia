/* ══════════════════════════════════════════════════════════════════════════
   Portrait — a teacher's photo, or their initials
   ──────────────────────────────────────────────────────────────────────────
   Square-cut like every photo on the site. The originals are small
   (212–491 px), so the frame is capped at half the photo's pixel size: sharp
   on a 2x screen. Without a photo: the initials, in the heading face, on a
   pale λαχανί square (no gradient, no shadow).
   ══════════════════════════════════════════════════════════════════════════ */

import Image from "next/image";

import { cn } from "@/lib/utils";

export function Portrait({
  photo,
  name,
  initials,
  size = 64,
  className,
}: {
  photo?: { src: string; size: number };
  name: string;
  initials: string;
  /** Frame side in CSS px. */
  size?: number;
  className?: string;
}) {
  const side = photo ? Math.min(size, Math.floor(photo.size / 2)) : size;
  return photo ? (
    <Image
      src={photo.src}
      alt={name}
      width={side}
      height={side}
      sizes={`${side}px`}
      className={cn("shrink-0 bg-lachani-soft object-cover object-[50%_25%]", className)}
      style={{ width: side, height: side }}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center bg-lachani-soft font-heading font-semibold tracking-[0.04em] text-ihu-green-dark",
        className,
      )}
      style={{ width: side, height: side, fontSize: Math.round(side * 0.3) }}
    >
      {initials}
    </span>
  );
}

export default Portrait;
