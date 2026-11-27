/* ══════════════════════════════════════════════════════════════════════════
   BeforeAfterSkin — «Η επιστήμη» (on /sxetika)
   ──────────────────────────────────────────────────────────────────────────
   On the left, an interactive 3D model of hyaluronic acid (drawn on canvas —
   no stock photos, no invented "metrics") that the visitor can rotate,
   straight on the page with no frame. On the right, the science behind it,
   each row tied to a real course of the programme (src/data/courses.ts, study
   guide): Literata titles and air, no boxes (Βήμα 3). On desktop the model is
   sticky so it stays in view. Transparent — floats over <ScrollBackdrop/>.
   ══════════════════════════════════════════════════════════════════════════ */

import { courses } from "@/data/courses";
import { SectionHeading, Reveal } from "./lib/primitives";
import { MoleculeViewer } from "./lib/MoleculeViewer";

const courseName = (code: string) => courses.find((c) => c.code === code)?.nameGr ?? "";

/* The science, row by row — every row names the course that teaches it. */
const scienceRows: { title: string; text: string; course: string }[] = [
  {
    title: "Από το μόριο",
    text: "Η χημεία των δραστικών συστατικών και πώς δρουν στο δέρμα.",
    course: courseName("COSM1004"),
  },
  {
    title: "Στο δέρμα",
    text: "Η φυσιολογία του δέρματος, το μικροβίωμα και οι παθήσεις του.",
    course: courseName("COSM1002"),
  },
  {
    title: "Στο προϊόν",
    text: "Σχεδιασμός και παρασκευή καλλυντικών, μέσα στο ευρωπαϊκό νομοθετικό πλαίσιο.",
    course: courseName("COSM1008"),
  },
  {
    title: "Με μετρήσεις",
    text: "Ποιοτικός έλεγχος με φασματοσκοπία και χρωματογραφία (HPLC, GC).",
    course: courseName("COSM1009"),
  },
];

export function BeforeAfterSkin() {
  return (
    <section id="epistimi" className="relative w-full overflow-hidden py-24 md:py-32">
      <div className="section-container px-4">
        <SectionHeading
          label="Η επιστήμη"
          title="Η διαφορά που κάνει η γνώση"
          description="Από τη μοριακή δομή ενός συστατικού μέχρι τον ποιοτικό έλεγχο του τελικού προϊόντος, όπως τα διδάσκει το πρόγραμμα."
        />

        <div className="mt-10 grid items-start gap-10 md:mt-12 lg:grid-cols-12 lg:gap-10">
          {/* ── Left: the interactive 3D molecule, straight on the page (sticky on desktop) ── */}
          <div className="lg:sticky lg:top-24 lg:col-span-6">
            <MoleculeViewer framed={false} />
            <p className="mt-3 text-small text-text-secondary">
              Υαλουρονικό οξύ, το μόριο-κλειδί της ενυδάτωσης. Τρισδιάστατο μοντέλο, περιστρέφεται με σύρσιμο.
            </p>
          </div>

          {/* ── Right: the science, tied to the courses that teach it — type and air, no boxes ── */}
          <div className="space-y-10 pt-2 lg:col-span-6 lg:pt-6">
            {scienceRows.map((f, i) => (
              <Reveal key={f.title} direction="up" delay={i * 0.05}>
                <h3 className="font-display text-title font-normal text-text-primary">{f.title}</h3>
                <p className="mt-2 max-w-lg text-body text-text-secondary">
                  {f.text} Μάθημα «{f.course}».
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default BeforeAfterSkin;
