"use client";

/* ══════════════════════════════════════════════════════════════════════════
   StudyAtAGlance — «Πρόγραμμα σπουδών»
   ──────────────────────────────────────────────────────────────────────────
   The programme in one glance, as a <ZigZag/> section hugging the RIGHT of
   the screen (the announcements above hug the left): the two
   specialisations and, under them, the key numbers as one square-cut strip.
   A lab photo fills the left third (src/data/photos.ts → homeLab;
   placeholder until it is set). The semester-by-semester course lists are
   deliberately not repeated here — they live on /programma
   (SpecializationTracks3D). Data: src/data/courses.ts, src/data/program.ts.
   ══════════════════════════════════════════════════════════════════════════ */

import { specializations } from "@/data/courses";
import { program } from "@/data/program";
import { AsidePhoto } from "@/components/ui/PhotoSlot";
import { ArrowLink, Reveal, SectionHeading } from "./lib/primitives";
import { ZigZag } from "./lib/ZigZag";

const facts = [
  { value: `${program.ects.value}`, label: "ECTS" },
  { value: `${program.semesters.value.min}`, label: `εξάμηνα (έως ${program.semesters.value.max})` },
  { value: `${program.specializations.value}`, label: "ειδικεύσεις" },
  { value: `${program.courses.value}`, label: "μαθήματα" },
];

export function StudyAtAGlance() {
  return (
    <section id="spoudes" className="relative w-full overflow-hidden py-16 md:py-24 lg:py-28">
      <ZigZag side="right" aside={<AsidePhoto photo="homeLab" />}>
        <SectionHeading
          label="Σπουδές"
          title="Πρόγραμμα σπουδών"
          description="Κοινός κορμός και δύο ειδικεύσεις: οι φοιτητές επιλέγουν ειδίκευση και παρακολουθούν ένα μάθημά της σε κάθε διδακτικό εξάμηνο."
          action={{ href: "/programma", label: "Αναλυτικό πρόγραμμα σπουδών" }}
        />

        {/* The two specialisations: two columns under a 2px rule, no boxes */}
        <div className="mt-12 grid gap-x-12 gap-y-12 md:mt-14 md:grid-cols-2">
          {specializations.map((s, i) => (
            <Reveal key={s.id} delay={0.06 + i * 0.08} direction="up" className="h-full">
              <article className="rule-card flex h-full flex-col">
                <p className="text-label font-semibold text-ihu-green-dark">Ειδίκευση {s.numeral}</p>
                <h3 className="mt-2 font-display text-title font-normal text-text-primary">{s.nameGr}</h3>
                <p className="mt-1 text-small italic text-text-secondary">{s.nameEn}</p>
                <p className="mt-4 text-body text-text-secondary">{s.tagline}</p>
                <div className="mt-auto pt-6">
                  <ArrowLink href="/programma#specializations">Τα μαθήματα της ειδίκευσης</ArrowLink>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* The key numbers, once, as plain figures */}
        <Reveal direction="up" delay={0.16}>
          <dl className="mt-14 grid grid-cols-2 gap-y-8 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label}>
                <dd className="font-display text-[3rem] font-light leading-none tabular-nums text-ihu-green-dark">{f.value}</dd>
                <dt className="mt-2 text-small text-text-secondary">{f.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </ZigZag>
    </section>
  );
}

export default StudyAtAGlance;
