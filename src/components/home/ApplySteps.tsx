"use client";

/* ══════════════════════════════════════════════════════════════════════════
   ApplySteps — «Διαδικασία αίτησης»
   ──────────────────────────────────────────────────────────────────────────
   The home page's closing section: the admission process in three steps
   (study guide σ.7–8), the two numbers a candidate weighs (tuition, places)
   and the way in. A <ZigZag/> section: the steps take two thirds on the
   left, the numbers and the buttons stand in the right third. Everything
   comes from src/data/program.ts — no hand-typed facts here. The dates live
   only in the Secretariat's announcement, shown once at the top of the page
   (LatestAnnouncements), so they aren't repeated.
   ══════════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";

import { formatEuro, officialDocuments, program, requiredDocuments } from "@/data/program";
import { Reveal, SectionHeading, buttonClass } from "./lib/primitives";
import { ZigZag } from "./lib/ZigZag";

const supportingDocs = requiredDocuments.filter((d) => !d.optional && d.id !== "aitisi").length;
const form = officialDocuments.find((d) => d.format === "DOCX")!;

const steps = [
  {
    title: "Προετοιμασία φακέλου",
    text: `Το έντυπο αίτησης και ${supportingDocs} δικαιολογητικά: πτυχίο, αναλυτική βαθμολογία, βιογραφικό, πιστοποιητικό Αγγλικών, ταυτότητα και δύο συστατικές επιστολές.`,
  },
  {
    title: "Υποβολή αίτησης",
    text: "Στη Γραμματεία του ΠΜΣ, μέσα στις ημερομηνίες που ανακοινώνει η Γραμματεία για κάθε κύκλο.",
  },
  {
    title: "Αξιολόγηση & συνέντευξη",
    text: "Μοριοδότηση του φακέλου και προσωπική συνέντευξη το πρώτο δεκαπενθήμερο του Σεπτεμβρίου. Χωρίς γραπτές εξετάσεις.",
  },
];

/* The numbers + the way in — the right third, level with the last step */
function ApplyPanel() {
  return (
    <div className="rule-card flex flex-col">
      <dl className="grid grid-cols-2 gap-6">
        <div>
          <dt className="text-small text-text-secondary">Δίδακτρα (συνολικά)</dt>
          <dd className="mt-1 font-display text-[2.75rem] font-light leading-none text-ihu-green-dark">
            {formatEuro(program.tuition.value)}
          </dd>
        </div>
        <div>
          <dt className="text-small text-text-secondary">Θέσεις</dt>
          <dd className="mt-1 font-display text-[2.75rem] font-light leading-none text-ihu-green-dark">{program.intake.value}</dd>
        </div>
      </dl>
      <div className="mt-8 flex flex-col gap-3">
        <Link href="/eggrafes" className={buttonClass({ className: "w-full justify-center" })}>
          Υποβολή αίτησης
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <a href={form.href} download className={buttonClass({ kind: "secondary", className: "w-full justify-center" })}>
          <Download size={16} />
          Έντυπο αίτησης ({form.format})
        </a>
      </div>
    </div>
  );
}

export function ApplySteps() {
  return (
    <section id="aitisi" className="relative w-full overflow-hidden py-24 md:py-28">
      <ZigZag
        side="left"
        className="relative z-10"
        asideClassName="lg:self-end"
        aside={
          <Reveal delay={0.12} direction="up">
            <ApplyPanel />
          </Reveal>
        }
      >
        <SectionHeading
          label="Εισαγωγή"
          title="Διαδικασία αίτησης"
          description="Δεκτοί γίνονται πτυχιούχοι ΑΕΙ όλων των επιστημονικών κλάδων, και όσοι εκκρεμεί μόνο η ορκωμοσία τους."
        />

        {/* The three steps */}
        <ol className="mt-12 space-y-10 md:mt-14">
          {steps.map((s, i) => (
            <Reveal key={s.title} as="li" delay={i * 0.08} direction="up">
              {/* A real sequence, so the number stays — as a figure, not a circle */}
              <div className="rule-card flex gap-6">
                <span aria-hidden className="w-8 shrink-0 font-display text-[2.75rem] font-light leading-none text-ihu-green-dark">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-title font-normal text-text-primary">{s.title}</h3>
                  <p className="mt-2 max-w-xl text-body text-text-secondary">{s.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </ZigZag>
    </section>
  );
}

export default ApplySteps;
