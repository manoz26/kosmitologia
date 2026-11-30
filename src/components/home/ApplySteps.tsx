"use client";

/* ══════════════════════════════════════════════════════════════════════════
   ApplySteps — «Διαδικασία αίτησης»
   ──────────────────────────────────────────────────────────────────────────
   The home page's closing section: the admission process in three steps
   (study guide σ.7–8), the two numbers a candidate weighs (tuition, places)
   and the way in. A <ZigZag/> section: the steps, then the numbers and the
   buttons in one row, take two thirds on the left; the photo of an entrance
   at the Σίνδος campus (Θ5) fills the right third. Everything
   comes from src/data/program.ts — no hand-typed facts here. The dates live
   only in the Secretariat's announcement, shown once at the top of the page
   (LatestAnnouncements), so they aren't repeated.
   ══════════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";

import { formatEuro, officialDocuments, program, requiredDocuments, submission } from "@/data/program";
import { Reveal, SectionHeading, buttonClass } from "./lib/primitives";
import { ZigZag } from "./lib/ZigZag";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

const supportingDocs = requiredDocuments.filter((d) => !d.optional && d.id !== "aitisi").length;
const form = officialDocuments.find((d) => d.format === "DOCX")!;

const steps = [
  {
    title: "Προετοιμασία φακέλου",
    text: `Το έντυπο αίτησης και ${supportingDocs} δικαιολογητικά: πτυχίο, αναλυτική βαθμολογία, βιογραφικό, πιστοποιητικό Αγγλικών, ταυτότητα και δύο συστατικές επιστολές.`,
  },
  {
    title: "Υποβολή αίτησης",
    text: `${submission.short.value}, μέσα στις ημερομηνίες που ανακοινώνει η Γραμματεία για κάθε κύκλο.`,
  },
  {
    title: "Αξιολόγηση & συνέντευξη",
    text: "Μοριοδότηση του φακέλου και προσωπική συνέντευξη το πρώτο δεκαπενθήμερο του Σεπτεμβρίου. Χωρίς γραπτές εξετάσεις.",
  },
];

/* The two numbers a candidate weighs and the way in: one row under the steps
   (Βήμα 4, «2»), so the right third is left to the photo */
function ApplyRow() {
  return (
    <div className="rule-card mt-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between lg:flex-col lg:items-start min-[1360px]:flex-row min-[1360px]:items-end">
      <dl className="flex gap-12">
        <div>
          <dt className="whitespace-nowrap text-small text-text-secondary">Δίδακτρα (συνολικά)</dt>
          <dd className="mt-1 font-display text-[2.75rem] font-light leading-none text-ihu-green-dark">{formatEuro(program.tuition.value)}</dd>
        </div>
        <div>
          <dt className="whitespace-nowrap text-small text-text-secondary">Θέσεις</dt>
          <dd className="mt-1 font-display text-[2.75rem] font-light leading-none text-ihu-green-dark">{program.intake.value}</dd>
        </div>
      </dl>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/eggrafes" className={buttonClass({ className: "justify-center whitespace-nowrap" })}>
          Υποβολή αίτησης
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <a href={form.href} download className={buttonClass({ kind: "secondary", className: "justify-center whitespace-nowrap" })}>
          <Download size={16} />
          Έντυπο αίτησης ({form.format})
        </a>
      </div>
    </div>
  );
}

export function ApplySteps() {
  return (
    <section id="aitisi" className="relative w-full overflow-hidden py-16 md:py-24 lg:py-28">
      <ZigZag
        side="left"
        className="relative z-10"
        asideClassName="lg:self-stretch"
        aside={
          /* The entrance (Θ5), as tall as the steps */
          <PhotoSlot
            photo="homeApply"
            sizes="(min-width: 1024px) 30vw, 100vw"
            className="aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-[26rem]"
          />
        }
      >
        <SectionHeading
          label="Εισαγωγή"
          title="Διαδικασία αίτησης"
          description="Δεκτοί γίνονται πτυχιούχοι ΑΕΙ όλων των επιστημονικών κλάδων, και όσοι εκκρεμεί μόνο η ορκωμοσία τους."
        />

        {/* The three steps: a big figure, a title, one sentence (no cards) */}
        <ol className="mt-12 space-y-10 md:mt-14">
          {steps.map((s, i) => (
            <Reveal key={s.title} as="li" delay={i * 0.08} direction="up">
              <div className="flex gap-6">
                <span aria-hidden className="w-12 shrink-0 font-display text-[3.5rem] font-light leading-[0.85] text-ihu-green-dark">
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

        <Reveal direction="up" delay={0.12}>
          <ApplyRow />
        </Reveal>
      </ZigZag>
    </section>
  );
}

export default ApplySteps;
