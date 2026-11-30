/* ══════════════════════════════════════════════════════════════════════════
   MilestoneTimeline — the Department's four dates, side by side
   ──────────────────────────────────────────────────────────────────────────
   The real milestones (study guide σ.4–6) on one plain line: a small square
   for each, the year as the column's figure, a title and one sentence.
   Since Βήμα 7 (30/11/2026) it has no section or heading of its own: it sits
   under «Το Τμήμα και το Ίδρυμα» (IdentitySection). The Μάνος liked the
   years side by side, not the title «Ορόσημα διαδρομής».
   ══════════════════════════════════════════════════════════════════════════ */

import { milestones } from "./lib/data";
import { Reveal } from "./lib/primitives";

export function MilestoneTimeline({ className }: { className?: string }) {
  return (
    <div className={className}>
      <h3 className="sr-only">Η ιστορία του Τμήματος</h3>
      <div className="relative">
        {/* connector */}
        <div aria-hidden className="absolute left-0 right-0 top-[5px] hidden h-px bg-ihu-green-dark/30 lg:block" />
        <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {milestones.map((m, i) => (
            <Reveal as="li" key={m.period} delay={i * 0.1} direction="up" className="relative flex flex-col items-start pr-4 text-left">
              <span aria-hidden className="relative z-10 h-[11px] w-[11px] bg-ihu-green-dark" />
              {/* the year carries the column, like a dateline */}
              <span className="mt-6 font-display text-[2.75rem] font-light leading-none tabular-nums text-ihu-green-dark">
                {m.period}
              </span>
              <h4 className="mt-3 text-body font-semibold text-text-primary">{m.title}</h4>
              <p className="mt-2 max-w-xs text-small text-text-secondary">{m.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default MilestoneTimeline;
