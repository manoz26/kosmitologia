/* ══════════════════════════════════════════════════════════════════════════
   LachaniPageHeader
   ──────────────────────────────────────────────────────────────────────────
   The title block of every subpage (they render <ScrollBackdrop/> under it).

   • With a photo (src/data/photos.ts): the photo fills most of the first
     screen and the title sits on it in white, bottom left, with the intro on
     its baseline to the right (Μάνος, Βήμα 1, 26/11/2026: «2», like
     iwishchicevents / zoe). The photo is darkened evenly so white type
     passes AA; the navbar turns light over it (Navbar.tsx → DARK_TOP).
   • Without one (or an empty frame on the production site): breadcrumb,
     then the title left and the intro right on the 12-column grid.

   Server component; the photo is a client island.
   ══════════════════════════════════════════════════════════════════════════ */

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { photoOf, showEmptySlots, type PhotoKey } from "@/data/photos";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

export function LachaniPageHeader({
  eyebrow,
  title,
  highlight,
  intro,
  photo,
  photoCaption,
  compact = false,
  children,
}: {
  eyebrow?: string;
  title: string;
  highlight?: string;
  intro?: string;
  /** The photo the title sits on. */
  photo?: PhotoKey;
  /** Overrides the library photo's caption. */
  photoCaption?: string;
  /** A shorter photo, so what follows shows on the first phone screen. */
  compact?: boolean;
  /** Extra content on the photo, under the title (white type). */
  children?: ReactNode;
}) {
  const pageName = [title, highlight].filter(Boolean).join(" ");
  if (photo && (photoOf(photo) || showEmptySlots)) {
    return <PhotoHeader {...{ eyebrow, pageName, intro, photo, photoCaption, compact, children }} />;
  }
  return (
    <header className="section-container px-4 pb-12 pt-32 md:pb-16 md:pt-36">
      <Crumbs pageName={pageName} />
      <div className="relative mt-8 border-t border-ihu-green-dark/20 pt-8 md:mt-10 md:pt-10">
        <span aria-hidden className="absolute -top-px left-0 h-[3px] w-12 bg-ihu-green-dark" />
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <h1 className="font-display text-[2.75rem] font-light leading-[1.02] tracking-[-0.01em] text-text-primary sm:text-6xl lg:col-span-7 lg:text-display">
            {title}
            {highlight && (
              <>
                {" "}
                <span className="text-gradient-fresh">{highlight}</span>
              </>
            )}
          </h1>
          {(eyebrow || intro) && (
            <div className="lg:col-span-5 lg:pb-2 xl:col-span-4 xl:col-start-9">
              {eyebrow && <p className="text-sm font-semibold text-ihu-green-dark">{eyebrow}</p>}
              {intro && <p className="mt-3 text-base leading-relaxed text-text-secondary md:text-lg">{intro}</p>}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function Crumbs({ pageName, light = false }: { pageName: string; light?: boolean }) {
  return (
    <nav aria-label="Διαδρομή" className="text-sm">
      <ol className={light ? "flex items-center gap-1.5 text-white/85" : "flex items-center gap-1.5 text-text-secondary"}>
        <li>
          <Link
            href="/"
            className={light ? "font-medium transition-colors hover:text-white" : "font-medium transition-colors hover:text-ihu-green-dark"}
          >
            Αρχική
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight size={14} className={light ? "text-white/60" : "text-text-secondary/60"} />
        </li>
        <li aria-current="page" className={light ? "font-semibold text-white" : "font-semibold text-ihu-green-dark"}>
          {pageName}
        </li>
      </ol>
    </nav>
  );
}

function PhotoHeader({
  eyebrow,
  pageName,
  intro,
  photo,
  photoCaption,
  compact,
  children,
}: {
  eyebrow?: string;
  pageName: string;
  intro?: string;
  photo: PhotoKey;
  photoCaption?: string;
  compact?: boolean;
  children?: ReactNode;
}) {
  const caption = photoCaption ?? photoOf(photo)?.caption;
  return (
    <header className={compact ? "relative" : "relative mb-12 md:mb-16"}>
      <PhotoSlot
        photo={photo}
        priority
        drift={false}
        sizes="100vw"
        contained
        className={
          compact
            ? "h-[38svh] min-h-[290px] w-full md:h-[min(64svh,720px)] md:min-h-[480px]"
            : children
              ? "min-h-[min(100svh,980px)] w-full"
              : "h-[min(88svh,920px)] min-h-[560px] w-full"
        }
      >
        {/* An even darkening for contrast, deeper toward the title. */}
        <div aria-hidden className="absolute inset-0 bg-[#141c0c]/45" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#141c0c]/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col">
          <div className={compact || children ? "section-container w-full px-4 pt-24 md:pt-36" : "section-container w-full px-4 pt-32 md:pt-36"}>
            <Crumbs pageName={pageName} light />
          </div>
          <div className={compact ? "section-container mt-auto w-full px-4 pb-5 md:pb-14" : "section-container mt-auto w-full px-4 pb-10 md:pb-14"}>
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
              <h1 className="font-display text-[2.75rem] font-light leading-[1.02] tracking-[-0.01em] text-white sm:text-6xl lg:col-span-8 lg:text-display">
                {pageName}
              </h1>
              {(eyebrow || intro) && (
                <div className="lg:col-span-4 lg:pb-3">
                  {eyebrow && <p className="text-sm font-semibold text-[#cfe38a]">{eyebrow}</p>}
                  {intro && (
                    <p className={compact ? "mt-3 hidden text-base leading-relaxed text-white/90 md:block md:text-lg" : "mt-3 text-base leading-relaxed text-white/90 md:text-lg"}>
                      {intro}
                    </p>
                  )}
                </div>
              )}
            </div>
            {children}
            {caption && <p className={compact ? "mt-4 text-xs text-white/75 md:mt-8" : "mt-8 text-xs text-white/75"}>{caption}</p>}
          </div>
        </div>
      </PhotoSlot>
    </header>
  );
}

export default LachaniPageHeader;
