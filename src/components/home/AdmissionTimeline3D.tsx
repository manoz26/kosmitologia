"use client";

/* ══════════════════════════════════════════════════════════════════════════
   AdmissionTimeline3D — /eggrafes
   ──────────────────────────────────────────────────────────────────────────
   The path to admission as a scroll-linked vertical timeline (the rail fills
   as the steps pass) beside the selection criteria as a plain table.
   Βήμα 6: no glass cards and no weight bars; «Χωρίς γραπτές εξετάσεις»
   instead of «0 Εξετάσεις». Every sentence comes from the Οδηγός Σπουδών.
   ══════════════════════════════════════════════════════════════════════════ */

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

import { formatEuro, program } from "@/data/program";
import { admissionSteps, evaluationCriteria, otherCriteria } from "./lib/data";
import { Reveal, SectionHeading } from "./lib/primitives";

function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  /* Reduced motion: the rail is simply full (Βήμα 9). */
  const reduced = useReducedMotion();

  return (
    <div ref={ref} className="relative">
      {/* rail */}
      <div className="absolute bottom-2 left-[27px] top-2 w-0.5 bg-ihu-green-dark/15 md:left-[31px]" aria-hidden />
      <motion.div
        className="absolute left-[27px] top-2 w-0.5 origin-top bg-ihu-green-dark md:left-[31px]"
        style={{ scaleY: reduced ? 1 : fill, height: "calc(100% - 1rem)" }}
        aria-hidden
      />

      <ol className="space-y-8 md:space-y-10">
        {admissionSteps.map((step, i) => (
          <Reveal as="li" key={step.index} delay={i * 0.05} direction="right" className="relative flex gap-5 md:gap-7">
            <span
              aria-hidden
              className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center bg-ihu-green-dark font-display text-title font-light text-white md:h-16 md:w-16"
            >
              {Number(step.index)}
            </span>
            <div className="pt-1 md:pt-2">
              <h3 className="font-display text-title text-text-primary">
                <span className="sr-only">Βήμα {Number(step.index)}: </span>
                {step.title}
              </h3>
              <p className="mt-1.5 max-w-xl text-small text-text-secondary">{step.description}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}

/** The selection criteria as a plain table (Οδηγός σ.8; 10/20/10 confirmed). */
function CriteriaTable() {
  return (
    <div className="rule-card pt-5">
      <h3 className="font-display text-title text-text-primary">Κριτήρια επιλογής</h3>
      <p className="mt-1.5 text-small text-text-secondary">
        Χωρίς γραπτές εξετάσεις: ο φάκελος μοριοδοτείται με αλγόριθμο της Συντονιστικής Επιτροπής.
      </p>

      <table className="mt-5 w-full border-collapse text-small">
        <caption className="sr-only">Κριτήρια επιλογής και βάρος τους</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Κριτήριο</th>
            <th scope="col">Βάρος</th>
          </tr>
        </thead>
        <tbody>
          {evaluationCriteria.map((c) => (
            <tr key={c.label} className="border-b border-ihu-green-dark/12">
              <th scope="row" className="py-3 pr-4 text-left font-normal text-text-primary">
                {c.label}
              </th>
              <td className="py-3 text-right font-display text-title font-light tabular-nums text-text-primary">
                {c.weight}%
              </td>
            </tr>
          ))}
          {otherCriteria.map((label) => (
            <tr key={label} className="border-b border-ihu-green-dark/12 last:border-0">
              <th scope="row" className="py-3 pr-4 text-left font-normal text-text-primary">
                {label}
              </th>
              <td className="py-3 text-right text-label text-text-secondary">συνεκτιμάται</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <dt className="text-label text-text-secondary">Δίδακτρα</dt>
          <dd className="mt-1 font-display text-title font-light text-text-primary">{formatEuro(program.tuition.value)}</dd>
        </div>
        <div>
          <dt className="text-label text-text-secondary">Εισακτέοι</dt>
          <dd className="mt-1 font-display text-title font-light text-text-primary">{program.intake.value}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-label text-text-secondary">Εξετάσεις</dt>
          <dd className="mt-1 font-display text-title font-light text-text-primary">Χωρίς γραπτές</dd>
        </div>
      </dl>
    </div>
  );
}

export function AdmissionTimeline3D() {
  return (
    <section id="admission" className="relative w-full overflow-hidden py-16 md:py-24">
      <div className="section-container relative z-10 px-4">
        <SectionHeading
          label="Η διαδικασία"
          title="Από την πρόσκληση στην εγγραφή"
          description="Πέντε βήματα, χωρίς γραπτές εξετάσεις."
        />

        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Timeline />
          </div>
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <CriteriaTable />
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdmissionTimeline3D;
