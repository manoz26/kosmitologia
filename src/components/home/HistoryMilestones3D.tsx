"use client";

/* ══════════════════════════════════════════════════════════════════════════
   HistoryMilestones3D — "Ορόσημα"
   ──────────────────────────────────────────────────────────────────────────
   The Department's real milestones (study guide σ.4–6) as a connected
   four-node horizontal timeline: a plain line, a small square on it for each
   milestone, and the year as the column's figure (Βήμα 3: no icon tiles, no
   gradient connector).
   The teachers follow right under it (FacultyDirectory, which now carries
   the «διδάσκοντες · φορείς» numbers this section used to close with).
   ══════════════════════════════════════════════════════════════════════════ */

import { milestones } from "./lib/data";
import { Reveal, SectionHeading } from "./lib/primitives";
import { GlowOrb } from "./lib/decorations";

export function HistoryMilestones3D() {
  return (
    <section id="milestones" className="relative w-full overflow-hidden pb-16 pt-24 md:pb-20 md:pt-32">
      <GlowOrb className="left-[-4%] top-10" size={420} color="rgba(216,236,128,0.4)" />

      <div className="section-container relative z-10 px-4">
        <SectionHeading
          label="Η ιστορία μας"
          title="Ορόσημα διαδρομής"
          description="Από το πρώτο τμήμα Διατροφής του 1985 μέχρι το ΠΜΣ «Κοσμητολογία»."
        />

        <div className="relative mt-16">
          {/* connector */}
          <div aria-hidden className="absolute left-0 right-0 top-[5px] hidden h-px bg-ihu-green-dark/30 md:block" />
          <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((m, i) => (
              <Reveal as="li" key={m.period} delay={i * 0.1} direction="up" className="relative flex flex-col items-start pr-4 text-left">
                <span aria-hidden className="relative z-10 h-[11px] w-[11px] bg-ihu-green-dark" />
                {/* the year carries the column, like a dateline */}
                <span className="mt-6 font-display text-[2.75rem] font-light leading-none tabular-nums text-ihu-green-dark">
                  {m.period}
                </span>
                <h3 className="mt-3 text-body font-semibold text-text-primary">{m.title}</h3>
                <p className="mt-2 max-w-xs text-small text-text-secondary">{m.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default HistoryMilestones3D;
