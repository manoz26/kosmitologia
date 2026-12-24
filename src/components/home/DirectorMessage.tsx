"use client";

/* ══════════════════════════════════════════════════════════════════════════
   DirectorMessage — «Μήνυμα του Διευθυντή»
   ──────────────────────────────────────────────────────────────────────────
   The director's own letter, between "where graduates work" and "who
   teaches": the one place on the home page where the programme speaks in a
   person's voice. Heading and portrait hold the left column (sticky beside
   the letter); the letter runs down the right, its first sentence large, and
   ends with his signature (Μάνος, 24/12/2026: «1, η αρχή με μεγάλα»).

   The single motion moment: the opening inks in word by word as it scrolls
   through the viewport (function-based transforms, see the WAAPI note in
   memory); with reduced motion it is simply printed.

   Data: directorMessage in src/data/program.ts, verbatim from the client.
   The portrait is src/data/photos.ts → director; without one, initials stand
   in (same convention as FacultyStrip).
   ══════════════════════════════════════════════════════════════════════════ */

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

import { directorMessage } from "@/data/program";
import { initialsOf } from "@/data/faculty";
import { photoOf } from "@/data/photos";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { useReduced } from "./lib/hooks";
import { ZigZag } from "./lib/ZigZag";

/* How many word-slots each word takes to ink in — >1 overlaps neighbours,
   so the quote darkens as a soft wave instead of word-by-word ticks. */
const INK_SPREAD = 4;
const INK_FLOOR = 0.16;

function InkWord({
  progress,
  index,
  count,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  count: number;
  children: string;
}) {
  const opacity = useTransform(progress, (v) => {
    const t = Math.min(1, Math.max(0, (v * (count + INK_SPREAD) - index) / INK_SPREAD));
    return INK_FLOOR + (1 - INK_FLOOR) * t;
  });
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

function InkQuote({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReduced();
  /* Fully inked once the quote's last line reaches mid-screen. */
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.55"] });
  const words = text.split(" ");

  return (
    <p
      ref={ref}
      className="text-[clamp(1.45rem,2.5vw,2.3rem)] font-light leading-[1.32] tracking-[-0.012em] text-text-primary"
    >
      {reduced
        ? text
        : words.map((word, i) => (
            <span key={i}>
              <InkWord progress={scrollYProgress} index={i} count={words.length}>
                {word}
              </InkWord>
              {i < words.length - 1 && " "}
            </span>
          ))}
    </p>
  );
}

function Portrait() {
  /* The only portrait we have is 212 px wide, so the frame stays at half
     that: sharp on a 2x screen. Initials if it is ever missing. */
  return photoOf("director") ? (
    <PhotoSlot photo="director" drift={false} sizes="106px" className="aspect-[212/232] w-[106px] shrink-0" />
  ) : (
    <span
      aria-hidden
      className="flex h-14 w-14 shrink-0 items-center justify-center bg-night font-heading text-lg font-bold text-night-ink"
    >
      {initialsOf(directorMessage.signature.name)}
    </span>
  );
}

function Signature() {
  const { name, rank, role } = directorMessage.signature;
  return (
    <div className="mt-8 text-text-secondary">
      <p>{directorMessage.closing}</p>
      <p className="mt-3 font-heading text-lg font-bold leading-snug text-text-primary">{name}</p>
      <p className="mt-0.5 text-sm leading-snug">{rank}</p>
      <p className="mt-0.5 text-sm font-semibold leading-snug text-ihu-green-dark">{role}</p>
    </div>
  );
}

export function DirectorMessage() {
  const m = directorMessage;
  return (
    <section
      id="minima"
      aria-labelledby="minima-title"
      className="relative w-full overflow-clip py-16 md:py-24 lg:py-28"
    >
      {/* Two thirds on the left, white space on the right — a letter on a page */}
      <ZigZag side="left" className="relative z-10">
        <article className="glass-lachani grid grid-cols-1 gap-y-8 edge-top px-6 py-10 sm:px-10 md:px-14 md:py-16 lg:grid-cols-12 lg:gap-x-10">
          {/* Sticky needs overflow-clip on the section, not -hidden */}
          <div className="lg:col-span-4">
            <div className="flex flex-col gap-6 lg:sticky lg:top-28 lg:gap-8">
              <h2
                id="minima-title"
                className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-text-primary md:text-3xl"
              >
                Μήνυμα του Διευθυντή
              </h2>
              <Portrait />
            </div>
          </div>

          <div className="lg:col-span-8">
            <InkQuote text={m.opening} />
            <div className="mt-8 max-w-[62ch] space-y-4 text-base leading-relaxed text-text-secondary md:text-[1.0625rem]">
              <p>{m.goal}</p>
              <p>{m.directionsLead}</p>
              <ul className="list-disc space-y-1.5 pl-5 marker:text-ihu-green-dark">
                {m.directions.map((d) => (
                  <li key={d} className="font-semibold text-text-primary">
                    {d}
                  </li>
                ))}
              </ul>
              {m.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <Signature />
          </div>
        </article>
      </ZigZag>
    </section>
  );
}

export default DirectorMessage;
