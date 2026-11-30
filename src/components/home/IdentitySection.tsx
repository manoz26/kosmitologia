"use client";

/* ══════════════════════════════════════════════════════════════════════════
   IdentitySection — «Το Τμήμα και το Ίδρυμα»
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 7 (30/11/2026): one section for the Department and its history.
   The copy on two thirds, a campus detail photo on the other third, and
   under them the four dates side by side (MilestoneTimeline, formerly its
   own section «Ορόσημα διαδρομής»). The four tilt cards with icon tiles are
   gone; what they said that is in the study guide is now in the copy, and
   the unsourced «~20.000 φοιτητές» went with them.
   Two drawn props (a leaf, a molecule) drift slowly with the scroll.
   ══════════════════════════════════════════════════════════════════════════ */

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import { Reveal, SectionHeading } from "./lib/primitives";
import { Leaf3D, Molecule3D } from "./lib/cosmetic3d";
import { useReduced } from "./lib/hooks";
import { MilestoneTimeline } from "./HistoryMilestones3D";
import { library, photos } from "@/data/photos";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function IdentitySection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // Function-based — range-based scroll transforms desync via WAAPI (see CinematicScrollHero).
  const propY = useTransform(scrollYProgress, (p) => (reduced ? 0 : 60 - 120 * clamp01(p)));
  const propY2 = useTransform(scrollYProgress, (p) => (reduced ? 0 : -40 + 120 * clamp01(p)));

  return (
    <section ref={ref} id="about" className="relative w-full overflow-hidden py-16 md:py-24 lg:py-28">
      {/* decorative props */}
      <motion.div style={{ y: propY }} className="pointer-events-none absolute -left-6 top-24 hidden opacity-70 md:block" aria-hidden>
        <Leaf3D size={120} />
      </motion.div>
      <motion.div style={{ y: propY2 }} className="pointer-events-none absolute right-4 top-[38%] hidden opacity-50 md:block" aria-hidden>
        <Molecule3D size={140} />
      </motion.div>

      <div className="section-container relative z-10 px-4">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* copy — two thirds */}
          <div className="lg:col-span-7">
            <SectionHeading
              align="left"
              label="Το Ίδρυμα"
              title={
                <>
                  Το Τμήμα και το <span className="ml-[0.14em]">Ίδρυμα</span>
                </>
              }
            />
            <Reveal delay={0.16}>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
                Το Τμήμα Επιστημών Διατροφής και Διαιτολογίας ανήκει στη Σχολή Επιστημών Υγείας του Διεθνούς
                Πανεπιστημίου της Ελλάδος και λειτουργεί στην Αλεξάνδρεια Πανεπιστημιούπολη, στη Σίνδο
                Θεσσαλονίκης.
              </p>
            </Reveal>
            <Reveal delay={0.22}>
              <p className="mt-4 max-w-2xl leading-relaxed text-text-secondary">
                Είναι ένα από τα τέσσερα τμήματα ανώτατης εκπαίδευσης στη Διατροφή και Διαιτολογία στην Ελλάδα, και
                από το 2019 φιλοξενεί και το γνωστικό αντικείμενο της Αισθητικής & Κοσμητολογίας. Πάνω σε αυτή τη
                διπλή βάση, διατροφή και επιστήμη του δέρματος, στηρίζεται το ΠΜΣ. Οι απόφοιτοί του μπορούν να
                συνεχίσουν για διδακτορικό, στην Ελλάδα ή στο εξωτερικό.
              </p>
            </Reveal>
          </div>

          {/* a detail of the campus — the other third (Θ16) */}
          <Reveal delay={0.28} className="lg:col-span-4 lg:col-start-9">
            <figure className="max-w-sm lg:max-w-none">
              <PhotoSlot photo="sxetikaDetail" sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/5] w-full" />
              {photos.sxetikaDetail.photo && (
                <figcaption className="mt-3 text-sm text-text-secondary">{library[photos.sxetikaDetail.photo].caption}</figcaption>
              )}
            </figure>
          </Reveal>
        </div>

        {/* the four dates, side by side */}
        <MilestoneTimeline className="mt-16 lg:mt-24" />
      </div>
    </section>
  );
}

export default IdentitySection;
