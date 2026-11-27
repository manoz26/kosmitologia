"use client";

/* ══════════════════════════════════════════════════════════════════════════
   CinematicScrollHero
   ──────────────────────────────────────────────────────────────────────────
   The full-screen cinematic opener of `/`. A tall (250vh) container pins the
   viewport; as the visitor scrolls, <ScrollFilm/> scrubs through the lab
   footage — 120 pre-extracted WebP frames eased onto a canvas (see
   ui/scroll-film.tsx for the engine and why it beats <video>.currentTime).

   The visitor lands on the crisp 2.8K poster (the footage's first frame);
   the film only moves once they scroll. The copy lifts & fades on the way
   in, and the dark footage melts into the λαχανί page below. Reduced-motion
   visitors get the static poster. It is the page's only hero, so it carries
   the single <h1> and the two CTAs (Αλλαγή 2 of the redesign).

   All scroll-linked styles are function-based on purpose: framer-motion
   turns range-based scroll transforms into native scroll-linked WAAPI
   animations, which we saw desync from the actual scroll position here.
   ══════════════════════════════════════════════════════════════════════════ */

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { ScrollFilm, HERO_FILM, useHeroFilm, useStaticFilm } from "@/components/ui/scroll-film";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* Shared overlay copy. Βήμα 3 (27/11/2026, Μάνος: «σχεδόν μόνο φωτογραφία,
   ο τίτλος με πολύ ωραία γραμματοσειρά στο κέντρο»): the title alone, in
   Noto Serif Display Light (the `--font-hero` variable is set by the home
   page), white, and one quiet line under it. No pill, no buttons — the way in
   lives in the menu («Υποβολή αίτησης»). */
function HeroCopy() {
  return (
    <>
      <h1 className="mx-auto max-w-5xl font-[family-name:var(--font-hero)] text-[2.3rem] font-light leading-[1.02] tracking-[-0.01em] text-white drop-shadow-[0_2px_30px_rgba(0,0,0,0.35)] sm:text-6xl md:text-[6.6rem]">
        Η επιστήμη
        <br />
        της κοσμητολογίας.
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-body text-white/90 drop-shadow-md">
        Από τη φύση, στο εργαστήριο, στο δέρμα.
      </p>
      <p className="sr-only">Μεταπτυχιακό Πρόγραμμα Σπουδών του Διεθνούς Πανεπιστημίου της Ελλάδος</p>
    </>
  );
}

export function CinematicScrollHero() {
  /* Both branches attach it: useScroll throws (in dev) on a target ref that
     never gets an element, which the static branch used to leave empty. */
  const containerRef = useRef<HTMLElement>(null);
  const staticFilm = useStaticFilm();
  const film = useHeroFilm();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const copyOpacity = useTransform(scrollYProgress, (p) => 1 - clamp01((p - 0.08) / 0.12));
  const copyY = useTransform(scrollYProgress, (p) => -90 * clamp01(p / 0.2));
  /* Once the copy has faded, its links must not catch clicks. */
  const copyPointer = useTransform(copyOpacity, (o) => (o < 0.15 ? "none" : "auto"));
  const cueOpacity = useTransform(scrollYProgress, (p) => 1 - clamp01(p / 0.06));
  /* The footage reaches its last frame at 85% and holds. Over the end of the
     pin the stage's lower part is masked away, so the page's own (fixed)
     λαχανί backdrop shows through and the film dissolves into Ανακοινώσεις
     with no seam. (A gradient to a fixed colour left a visible edge, because
     the backdrop behind it is a gradient too; fading the whole stage left an
     empty screen before the next section.) Smoothstep, so it eases in/out. */
  const stageMask = useTransform(scrollYProgress, (p) => {
    const t = clamp01((p - 0.8) / 0.2);
    if (t === 0) return "none";
    const solid = 100 - 48 * t * t * (3 - 2 * t);
    return `linear-gradient(to bottom, #000 ${solid.toFixed(1)}%, transparent 100%)`;
  });

  /* ── Touch device or reduced motion: static poster, normal height, no
     scrub. This is the crash guard — phones never mount the frame canvas, so
     the ~210MB of decoded footage that made WebKit reload the tab is gone. ── */
  if (staticFilm) {
    return (
      <section ref={containerRef} className="relative h-[100svh] w-full overflow-hidden bg-[#0a0a0a]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO_FILM.poster}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="section-container absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <HeroCopy />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#F2F6E6]" />
      </section>
    );
  }

  return (
    <section ref={containerRef} className="relative h-[250vh] w-full">
      <motion.div
        style={{ maskImage: stageMask, WebkitMaskImage: stageMask }}
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0a0a0a]"
      >
        {/* Poster-first scroll-scrubbed footage */}
        <ScrollFilm progress={scrollYProgress} {...film} />

        {/* Legibility scrim */}
        <div className="absolute inset-0 bg-black/38" aria-hidden />

        {/* Copy */}
        <motion.div
          style={{ opacity: copyOpacity, y: copyY, pointerEvents: copyPointer }}
          className="section-container absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        >
          <HeroCopy />
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="pointer-events-none absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-center"
        >
          <span className="mb-1 block text-label text-white/80">Κύλιση</span>
          <ChevronDown size={20} className="mx-auto text-white/80" />
        </motion.div>

      </motion.div>
    </section>
  );
}

export default CinematicScrollHero;
