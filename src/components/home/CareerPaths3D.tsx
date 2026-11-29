"use client";

/* ══════════════════════════════════════════════════════════════════════════
   CareerPaths3D — «Πέντε μονοπάτια σταδιοδρομίας» (/programma#karieres)
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 5 (29/11/2026, Μάνος: «3 Λίστα σαν της αρχικής»): the home page
   shows the five directions as an index (CareerIndex); here they open up in
   detail, one row each: the same photo as on the home, the title and what
   the path is, then the roles, the skills and where the jobs are, all in
   view (the flip columns are gone). A night-green section.

   The 3D stays: the list sits on a platform tilted away from the viewer
   that rises and levels out as it scrolls into view, each row lifting from
   depth with a stagger. Still under reduced motion.
   Live data from @/data/careers; only sectors, no company names.
   ══════════════════════════════════════════════════════════════════════════ */

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

import { careerPaths, careerStats, type CareerPath } from "@/data/careers";
import { library } from "@/data/photos";
import { CAREER_PHOTO } from "./CareerIndex";
import { SectionHeading, buttonClass } from "./lib/primitives";
import { useReduced } from "./lib/hooks";

const ROW = "grid gap-6 border-t-2 border-hero-lime/70 pt-8 md:grid-cols-12 md:gap-x-10";

function PathRow({ path }: { path: CareerPath }) {
  const p = library[CAREER_PHOTO[path.id]];
  return (
    <article className={ROW}>
      <div className="relative aspect-[16/9] overflow-hidden md:col-span-3 md:aspect-[4/3]">
        <Image
          src={p.src}
          alt={p.alt}
          fill
          sizes="(min-width: 768px) 22vw, 100vw"
          className="object-cover"
          style={p.focus ? { objectPosition: p.focus } : undefined}
        />
      </div>
      <div className="md:col-span-4">
        <h3 className="font-display text-[clamp(1.6rem,2.4vw,2.25rem)] font-light leading-[1.12] text-night-ink">{path.title}</h3>
        <p className="mt-3 text-small text-night-ink/70">{path.shortDescription}</p>
      </div>
      <dl className="grid gap-4 text-small md:col-span-5">
        <div>
          <dt className="font-semibold text-night-ink">Ενδεικτικοί ρόλοι</dt>
          <dd className="mt-1 text-night-ink/70">{path.roles.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-semibold text-night-ink">Δεξιότητες</dt>
          <dd className="mt-1 text-night-ink/70">{path.skills.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-semibold text-night-ink">Τομείς απασχόλησης</dt>
          <dd className="mt-1 text-night-ink/70">{path.opportunities.join(", ")}</dd>
        </div>
      </dl>
    </article>
  );
}

/* The last row: the career numbers (15+ / 12+) and the way in. */
function StatsRow() {
  return (
    <div className={ROW}>
      <dl className="grid grid-cols-2 gap-6 md:col-span-4 md:col-start-4">
        {careerStats
          .filter((s) => s.suffix === "+")
          .map((s) => (
            <div key={s.label}>
              <dd className="font-display text-[3.75rem] font-light leading-none text-hero-lime">
                {s.value}
                {s.suffix}
              </dd>
              <dt className="mt-2 text-small text-night-ink/70">{s.label}</dt>
            </div>
          ))}
      </dl>
      <div className="md:col-span-5 md:col-start-8">
        <p className="text-small text-night-ink/70">
          Ρόλοι σε Ε&Α, βιομηχανία, κλινική πράξη και αγορά, σε κλάδους εργοδοτών με τους οποίους συνεργάζεται το πρόγραμμα.
        </p>
        <Link href="/eggrafes" className={buttonClass({ onNight: true, className: "mt-6" })}>
          Υποβολή αίτησης
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

/* ── Per-row lift: each one rises out of depth with a stagger ── */
function RowRiser({
  progress,
  index,
  total,
  still,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  total: number;
  still: boolean;
  children: React.ReactNode;
}) {
  const start = (index / total) * 0.4;
  const end = start + 0.55;
  const z = useTransform(progress, [start, end], still ? [0, 0] : [-260, 0], { clamp: true });
  const y = useTransform(progress, [start, end], still ? [0, 0] : [70, 0], { clamp: true });
  const opacity = useTransform(progress, [start, Math.min(1, start + 0.3)], still ? [1, 1] : [0, 1], { clamp: true });
  return (
    <motion.div style={{ z, y, opacity }} className="[transform-style:preserve-3d] will-change-transform">
      {children}
    </motion.div>
  );
}

export function CareerPaths3D() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({
    target: ref,
    /* the list is tall: level it out by the time its top reaches the upper third */
    offset: ["start end", "start 30%"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 26, restDelta: 0.001 });

  // the whole platform tilts up from a raked angle to flat
  const rotateX = useTransform(smooth, [0, 1], reduced ? [0, 0] : [24, 0]);
  const platformY = useTransform(smooth, [0, 1], reduced ? [0, 0] : [60, 0]);
  const platformOpacity = useTransform(smooth, [0, 0.4], [reduced ? 1 : 0.2, 1]);
  const total = careerPaths.length + 1;

  return (
    <section id="karieres" className="night relative w-full overflow-hidden bg-night py-16 md:py-24 lg:py-28">
      <div className="section-container relative z-10 px-4">
        <SectionHeading
          onNight
          label="Καριέρα"
          title="Πέντε μονοπάτια σταδιοδρομίας"
          description="Το προφίλ των αποφοίτων αντιστοιχεί σε σύγχρονα, άρτια εκπαιδευμένα στελέχη, για τον ιδιωτικό και τον δημόσιο τομέα."
        />

        {/* the raked 3D platform */}
        <div ref={ref} className="mt-14 [perspective:1500px] [perspective-origin:50%_0%] md:mt-16">
          <motion.div
            style={{ rotateX, y: platformY, opacity: platformOpacity, transformOrigin: "50% 10%" }}
            className="grid grid-cols-1 gap-y-12 [transform-style:preserve-3d]"
          >
            {careerPaths.map((path, i) => (
              <RowRiser key={path.id} progress={smooth} index={i} total={total} still={reduced}>
                <PathRow path={path} />
              </RowRiser>
            ))}
            <RowRiser progress={smooth} index={careerPaths.length} total={total} still={reduced}>
              <StatsRow />
            </RowRiser>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default CareerPaths3D;
