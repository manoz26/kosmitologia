/* ══════════════════════════════════════════════════════════════════════════
   /sxetika — «Το Τμήμα»
   ──────────────────────────────────────────────────────────────────────────
   One of the five pages of the redesign (docs/protasi-anadiamorfosis.md,
   Αλλαγή 1). It absorbs the old /ergastiria page, which now redirects to
   #ergastiria, and — since 07/10/2026 — the teachers (#didaskontes, moved
   from /programma; /didaskotes redirects here too, see next.config.ts).
   Each section says something the others don't (order chosen in Βήμα 7):

     • IdentitySection ...... the Department & the University, and its four
                              dates 1985 → 2021–22 (study guide; Βήμα 7)
     • JourneyRing3D ........ ingredient → product, the 5 stages — the page's one
                              big 3D (Βήμα 7; the molecule section left the page)
     • LabsSection .......... the labs and life in the programme, one big photo
                              + the four lab spaces (#ergastiria; Βήμα 7)
     • FacultyDirectory ..... who teaches (#didaskontes)
     • CampusMap3D .......... «Η Σίνδος»: the satellite map that flies in from
                              Greece, four campus photos and the facts (#campus)
   ══════════════════════════════════════════════════════════════════════════ */

import { Metadata } from "next";

import { ScrollBackdrop } from "@/components/home/ScrollBackdrop";
import { LachaniPageHeader } from "@/components/home/LachaniPageHeader";
import { IdentitySection } from "@/components/home/IdentitySection";
import { FacultyDirectory } from "@/components/home/FacultyDirectory";
import { JourneyRing3D } from "@/components/home/JourneyRing3D";
import { LabsSection } from "@/components/sections/LabsSection";
import { pageShare } from "@/lib/site";
import { CampusMap3D } from "@/components/home/CampusMap3D";

const DESCRIPTION =
  "Το Τμήμα Επιστημών Διατροφής & Διαιτολογίας του Διεθνούς Πανεπιστημίου της Ελλάδος: ιστορία, διδάσκοντες, εργαστήρια και η Αλεξάνδρεια Πανεπιστημιούπολη στη Σίνδο.";

export const metadata: Metadata = {
  title: "Το Τμήμα",
  description: DESCRIPTION,
  alternates: { canonical: "/sxetika" },
  ...pageShare("Το Τμήμα", DESCRIPTION, "/sxetika"),
};

export default function SxetikaPage() {
  return (
    <div className="relative">
      <ScrollBackdrop />

      <div className="relative z-0">
        <LachaniPageHeader
          eyebrow="ΔΙΠΑΕ · Σίνδος"
          title="Το"
          highlight="Τμήμα"
          intro="Το Τμήμα Επιστημών Διατροφής & Διαιτολογίας, η ιστορία του, οι διδάσκοντες, τα εργαστήρια και η Πανεπιστημιούπολη όπου γίνονται τα μαθήματα."
          photo="building"
        />

        <IdentitySection />
        <JourneyRing3D />
        <LabsSection />
        <FacultyDirectory />
        <CampusMap3D />
      </div>
    </div>
  );
}
