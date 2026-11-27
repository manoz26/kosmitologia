"use client";

/* ══════════════════════════════════════════════════════════════════════════
   ProgramRhythm3D — "Πώς λειτουργεί"
   ──────────────────────────────────────────────────────────────────────────
   How the programme is taught: the learning formats (in-person teaching and
   lab practice). A <ZigZag/> section: the text takes two thirds on the
   left, a photo of lab practice the right third (src/data/photos.ts →
   labPractice; a placeholder until it is set). The Fri–Sun "weekly rhythm"
   cards and the distance-learning format were removed on 2026-10-01 — that
   schedule is not in the study guide.
   ══════════════════════════════════════════════════════════════════════════ */

import { AsidePhoto } from "@/components/ui/PhotoSlot";
import { learningFormats } from "./lib/data";
import { Reveal, SectionHeading } from "./lib/primitives";
import { GlowOrb } from "./lib/decorations";
import { ZigZag } from "./lib/ZigZag";

export function ProgramRhythm3D() {
  return (
    <section id="rhythm" className="relative w-full overflow-hidden py-24 md:py-32">
      <GlowOrb className="left-[-6%] top-24" size={340} color="rgba(216,236,128,0.4)" />

      <ZigZag side="left" className="relative z-10" aside={<AsidePhoto photo="labPractice" />}>
        <SectionHeading
          label="Πώς λειτουργεί"
          title="Θεωρία και εργαστήριο"
          description="Διά ζώσης μαθήματα και πρακτική άσκηση στα εργαστήρια του Τμήματος."
        />

        {/* learning formats */}
        <div className="mt-12 grid gap-x-12 gap-y-10 md:mt-14 md:grid-cols-2">
          {learningFormats.map((format, i) => (
            <Reveal key={format.title} delay={i * 0.08} direction="up" className="h-full">
              <div className="rule-card h-full">
                <h3 className="font-display text-title font-normal text-text-primary">{format.title}</h3>
                <p className="mt-2 text-body text-text-secondary">{format.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </ZigZag>
    </section>
  );
}

export default ProgramRhythm3D;
