"use client";

/* ══════════════════════════════════════════════════════════════════════════
   DownloadsSection — "Επίσημα έγγραφα"
   ──────────────────────────────────────────────────────────────────────────
   The programme's official files (application form, study guide) as a plain
   list (Βήμα 6): title and what it is on the left, format, size and the
   download link on the right; no icon tiles, no panel. The list lives in
   src/data/program.ts (officialDocuments) — only files that really exist in
   public/ are listed.
   ══════════════════════════════════════════════════════════════════════════ */

import { Download } from "lucide-react";

import { officialDocuments } from "@/data/program";
import { SectionHeading } from "./lib/primitives";
import { ZigZag } from "./lib/ZigZag";

export function DownloadsSection() {
  return (
    <section id="downloads" className="relative w-full py-16 md:py-24">
      <ZigZag side="right" className="relative z-10">
        <SectionHeading
          label="Έγγραφα"
          title="Επίσημα έγγραφα"
          description="Το έντυπο της αίτησης και ο Οδηγός Σπουδών του ΠΜΣ, όπως τα εκδίδει η Γραμματεία."
        />

        <ul className="mt-10 border-t border-ihu-green-dark/15 md:mt-12">
          {officialDocuments.map((doc) => (
            <li key={doc.href} className="border-b border-ihu-green-dark/15">
              <a
                href={doc.href}
                download
                className="group grid gap-2 py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8"
              >
                <span>
                  <span className="block font-display text-title text-text-primary">{doc.title}</span>
                  <span className="mt-1 block text-small text-text-secondary">{doc.description}</span>
                </span>
                <span className="inline-flex items-center gap-2 text-small font-semibold text-ihu-green-dark underline decoration-ihu-green-dark/35 underline-offset-4 group-hover:decoration-ihu-green-dark">
                  <Download size={16} aria-hidden />
                  Λήψη {doc.format}, {doc.size}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </ZigZag>
    </section>
  );
}

export default DownloadsSection;
