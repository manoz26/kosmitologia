"use client";

/* ══════════════════════════════════════════════════════════════════════════
   PhotoGallery — a set of library photos (src/data/photos.ts)
   ──────────────────────────────────────────────────────────────────────────
   Sharp corners, no frames, no shadows (DESIGN.md). Three layouts:
   • grid   — a clean grid of equal frames (brandymelville)
   • mosaic — one large photo and three small ones
   • strip  — a horizontal row that scrolls with the finger / trackpad
   ══════════════════════════════════════════════════════════════════════════ */

import Image from "next/image";

import { library, type LibraryKey } from "@/data/photos";
import { cn } from "@/lib/utils";

function Frame({ k, className, sizes }: { k: LibraryKey; className?: string; sizes: string }) {
  const p = library[k];
  return (
    <div className={cn("relative overflow-hidden bg-lachani-soft", className)}>
      <Image src={p.src} alt={p.alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: p.focus ?? "50% 50%" }} />
    </div>
  );
}

export function PhotoGallery({
  photos,
  layout = "grid",
  className,
}: {
  photos: LibraryKey[];
  layout?: "grid" | "mosaic" | "strip";
  className?: string;
}) {
  if (layout === "mosaic") {
    const [first, ...rest] = photos;
    return (
      <div className={cn("grid grid-cols-2 gap-2 md:grid-cols-4 md:grid-rows-2 md:gap-3", className)}>
        <Frame k={first} sizes="(min-width: 768px) 50vw, 100vw" className="col-span-2 aspect-[4/3] md:row-span-2 md:aspect-auto" />
        {rest.slice(0, 3).map((k, i) => (
          <Frame
            key={k}
            k={k}
            sizes="(min-width: 768px) 25vw, 50vw"
            className={cn("aspect-square", i === 2 && "col-span-2 aspect-[2/1] md:col-span-2 md:aspect-[2/1]")}
          />
        ))}
      </div>
    );
  }

  if (layout === "strip") {
    return (
      <div
        className={cn(
          "flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 [scrollbar-width:thin] md:gap-4",
          className,
        )}
        tabIndex={0}
        role="region"
        aria-label="Φωτογραφίες, κύλιση οριζόντια"
      >
        {photos.map((k) => (
          <Frame key={k} k={k} sizes="(min-width: 768px) 28vw, 75vw" className="aspect-[4/5] w-[75vw] shrink-0 snap-start sm:w-[40vw] lg:w-[26vw]" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3", className)}>
      {photos.map((k) => (
        <Frame key={k} k={k} sizes="(min-width: 768px) 33vw, 50vw" className="aspect-[4/5]" />
      ))}
    </div>
  );
}

export default PhotoGallery;
