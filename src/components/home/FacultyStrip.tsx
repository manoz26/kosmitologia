"use client";

/* ══════════════════════════════════════════════════════════════════════════
   FacultyStrip — «Διδάσκοντες»
   ──────────────────────────────────────────────────────────────────────────
   A quiet strip of eight teachers: the Συντονιστική Επιτροπή (study guide
   σ.1) plus one teacher from each partner institution, so the breadth of the
   faculty reads at a glance. A portrait where we have one, initials for the
   rest (Μάνος, Βήμα 1); the Director always first. No ranks are shown —
   the study guide and faculty.ts disagree on them (see program.ts).

   Unlike the zig-zag sections around it, the strip is a compact block in the
   middle of the page — four people a row, no cards (client, 07/10/2026: "smaller,
   not stuck to one side"). The full list is on /sxetika#didaskontes.
   ══════════════════════════════════════════════════════════════════════════ */

import { faculty, facultyInstitutionsText, facultyPhoto, initialsOf } from "@/data/faculty";
import { Portrait } from "@/components/ui/Portrait";
import { committee } from "@/data/program";
import { Reveal, SectionHeading } from "./lib/primitives";

interface Person {
  name: string;
  institution: string;
  role?: string;
  photo?: { src: string; size: number };
}

/* faculty.ts stores "Επώνυμο Όνομα"; the strip reads "Όνομα Επώνυμο". */
function displayName(surnameFirst: string) {
  const [surname, ...rest] = surnameFirst.split(" ");
  return [...rest, surname].join(" ");
}

const committeePeople: Person[] = committee.map((m) => ({
  name: m.name,
  role: m.role === "Μέλος" ? "Συντονιστική Επιτροπή" : `${m.role} ΠΜΣ`,
  institution: faculty.find((f) => f.email === m.email)?.institution ?? "ΔιΠΑΕ",
  photo: facultyPhoto(m.email),
}));

/* One teacher from each partner institution (first in alphabetical order). */
const partnerPeople: Person[] = ["ΑΠΘ", "ΠΑΔΑ", "UNIC"].flatMap((inst) => {
  const f = faculty.find((p) => p.institution === inst);
  return f ? [{ name: displayName(f.name), institution: f.institution, photo: f.photo }] : [];
});

const people = [...committeePeople, ...partnerPeople];
const othersCount = faculty.length - people.length;

export function FacultyStrip() {
  return (
    <section id="didaskontes" className="relative w-full overflow-hidden py-16 md:py-24 lg:py-28">
      {/* Centred, narrower than the page row */}
      <div className="section-container relative z-10">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            align="left"
            label="Ακαδημαϊκό προσωπικό"
            title="Διδάσκοντες"
            description={`${faculty.length} διδάσκοντες από ${facultyInstitutionsText()}.`}
            action={{ href: "/sxetika#didaskontes", label: `Όλοι οι διδάσκοντες (+${othersCount})` }}
          />

          {/* No cards (Βήμα 3): portrait, name in the title face, one quiet line */}
          <ul className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 md:mt-12 lg:grid-cols-4">
            {people.map((p, i) => (
              <Reveal key={p.name} as="li" delay={(i % 4) * 0.06} direction="up">
                <div className="flex items-center gap-4">
                  <Portrait photo={p.photo} name={p.name} initials={initialsOf(p.name)} size={64} />
                  <div className="min-w-0">
                    <p className="font-display text-[1.125rem] font-normal leading-snug text-text-primary">{p.name}</p>
                    <p className="mt-1 text-small leading-snug text-text-secondary">
                      {p.role ? `${p.role} · ${p.institution}` : p.institution}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default FacultyStrip;
