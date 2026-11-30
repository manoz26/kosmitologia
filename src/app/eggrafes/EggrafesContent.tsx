"use client";

/* ══════════════════════════════════════════════════════════════════════════
   /eggrafes — «Εισαγωγή» (Βήμα 6, 30/11/2026)
   ──────────────────────────────────────────────────────────────────────────
   The page a candidate opens on the phone to know, in a minute: when, what
   is needed, how to get it, where it goes.
     • a short header photo (Θ12),
     • «3»: when (big), the form and the Secretariat — first phone screen,
     • «3»: the document checklist, required / if any (the signature),
     • «1»: the five steps with the scroll-filled rail and the criteria table,
     • the FAQ right under the steps, then the official files.
   The ids are site-search anchors (#imerominies, #dikaiologitika, #faq-n).
   ══════════════════════════════════════════════════════════════════════════ */

import { LachaniSurface } from "@/components/home/LachaniSurface";
import { LachaniPageHeader } from "@/components/home/LachaniPageHeader";
import { AdmissionTimeline3D } from "@/components/home/AdmissionTimeline3D";
import { ScrollBackdrop } from "@/components/home/ScrollBackdrop";
import { DownloadsSection } from "@/components/home/DownloadsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { KeyFactsLight } from "@/components/eggrafes/AdmissionsKeyFacts";
import type { AdmissionsStatus } from "@/data/announcements";
import { DocumentChecklist } from "@/components/eggrafes/DocumentChecklist";

export function EggrafesContent({ buildStatus }: { buildStatus: AdmissionsStatus | null }) {
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Same still λαχανί canvas as the home page */}
      <ScrollBackdrop />

      <LachaniPageHeader
        title="Εισαγωγή"
        intro="Ημερομηνίες, έντυπο αίτησης, δικαιολογητικά και κριτήρια επιλογής."
        photo="eggrafesHeader"
        compact
      />

      {/* Βήμα 6, «3»: when, the form and the Secretariat, on the first phone screen */}
      <KeyFactsLight buildStatus={buildStatus} />

      {/* Βήμα 6, «3»: the checklist — the page's signature */}
      <DocumentChecklist />

      {/* ── The steps, the FAQ right under them, the official files ── */}
      <LachaniSurface>
        <AdmissionTimeline3D />
        <FaqSection />
        <DownloadsSection />
      </LachaniSurface>
    </div>
  );
}
