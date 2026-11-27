"use client";

/* ══════════════════════════════════════════════════════════════════════════
   CareerPaths3D — scroll-driven "rising platform" of flipping career columns
   ──────────────────────────────────────────────────────────────────────────
   Career destinations live on a 3D platform that is tilted away from the
   viewer. As the section scrolls up into view the whole platform *rises and
   levels out* (rotateX → 0) while each column lifts from depth with a
   stagger. Each column keeps its hover/focus flip: the front says what the
   path is and its typical roles, the back the skills and where the jobs are.
   Βήμα 3 (27/11/2026, επιλογή «3 κομψή»): a night-green section, Literata
   titles, no cards — type and air only. Both faces share one grid cell, so
   a column is exactly as tall as its content (no empty space).
   Live data from @/data/careers.
   ══════════════════════════════════════════════════════════════════════════ */

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

import { careerPaths, careerStats, type CareerPath } from "@/data/careers";
import { SectionHeading, buttonClass } from "./lib/primitives";
import { useReduced } from "./lib/hooks";

function FlipColumn({ path }: { path: CareerPath }) {
  const face = "[grid-area:1/1] flex flex-col [backface-visibility:hidden]";
  return (
    <div
      className="group h-full rounded-sm outline-none [perspective:1600px] focus-visible:ring-2 focus-visible:ring-hero-lime focus-visible:ring-offset-8 focus-visible:ring-offset-night"
      tabIndex={0}
      aria-label={`${path.title}: δεξιότητες και τομείς απασχόλησης`}
    >
      <div className="grid h-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus-within:[transform:rotateY(180deg)] motion-reduce:transition-none">
        {/* Front — what the path is + its typical roles */}
        <div className={face}>
          <h3 className="font-display text-title font-normal text-night-ink">{path.title}</h3>
          <p className="mt-3 text-small text-night-ink/70">{path.shortDescription}</p>
          <p className="mt-4 text-small text-night-ink/70">
            <span className="font-semibold text-night-ink">Ενδεικτικοί ρόλοι:</span> {path.roles.join(", ")}
          </p>
          <p className="mt-auto inline-flex items-center gap-1.5 pt-5 text-label font-semibold text-hero-lime">
            Δεξιότητες και τομείς <ArrowRight size={14} aria-hidden />
          </p>
        </div>

        {/* Back — the skills it needs and where the jobs are */}
        <div className={`${face} [transform:rotateY(180deg)]`}>
          <h3 className="font-display text-title font-normal text-night-ink">{path.title}</h3>
          <p className="mt-3 text-small text-night-ink/70">
            <span className="font-semibold text-night-ink">Δεξιότητες:</span> {path.skills.join(", ")}.
          </p>
          <p className="mt-3 text-small text-night-ink/70">
            <span className="font-semibold text-night-ink">Τομείς απασχόλησης:</span> {path.opportunities.join(", ")}.
          </p>
        </div>
      </div>
    </div>
  );
}

/* The sixth column: the career numbers (15+ / 12+) and the way in. */
function StatsColumn() {
  return (
    <div className="flex h-full flex-col justify-center">
      <dl className="grid grid-cols-2 gap-6">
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
      <p className="mt-6 text-small text-night-ink/70">
        Ρόλοι σε Ε&Α, βιομηχανία, κλινική πράξη και αγορά, σε κλάδους εργοδοτών με τους οποίους συνεργάζεται το πρόγραμμα.
      </p>
      <Link href="/eggrafes" className={buttonClass({ onNight: true, className: "mt-7" })}>
        Υποβολή αίτησης
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

/* ── Per-column lift: each one rises out of depth with a stagger ── */
function ColumnRiser({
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
    offset: ["start end", "center center"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 26, restDelta: 0.001 });

  // the whole platform tilts up from a raked angle to flat
  const rotateX = useTransform(smooth, [0, 1], reduced ? [0, 0] : [32, 0]);
  const platformY = useTransform(smooth, [0, 1], reduced ? [0, 0] : [60, 0]);
  const platformOpacity = useTransform(smooth, [0, 0.4], [reduced ? 1 : 0.2, 1]);
  const total = careerPaths.length + 1;

  return (
    <section id="karieres" className="night relative w-full overflow-hidden bg-night py-24 md:py-32">
      <div className="section-container relative z-10 px-4">
        <SectionHeading
          onNight
          label="Καριέρα"
          title="Πέντε μονοπάτια σταδιοδρομίας"
          description="Το προφίλ των αποφοίτων αντιστοιχεί σε σύγχρονα, άρτια εκπαιδευμένα στελέχη, για τον ιδιωτικό και τον δημόσιο τομέα."
        />

        {/* the raked 3D platform */}
        <div ref={ref} className="mt-16 [perspective:1500px] [perspective-origin:50%_0%]">
          <motion.div
            style={{ rotateX, y: platformY, opacity: platformOpacity, transformOrigin: "50% 15%" }}
            className="grid grid-cols-1 gap-x-12 gap-y-16 [transform-style:preserve-3d] sm:grid-cols-2 lg:grid-cols-3"
          >
            {careerPaths.map((path, i) => (
              <ColumnRiser key={path.id} progress={smooth} index={i} total={total} still={reduced}>
                <FlipColumn path={path} />
              </ColumnRiser>
            ))}
            <ColumnRiser progress={smooth} index={careerPaths.length} total={total} still={reduced}>
              <StatsColumn />
            </ColumnRiser>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default CareerPaths3D;
