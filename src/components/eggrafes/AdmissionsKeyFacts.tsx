"use client";

/* ══════════════════════════════════════════════════════════════════════════
   AdmissionsKeyFacts — the top of /eggrafes (Βήμα 6, «3»)
   ──────────────────────────────────────────────────────────────────────────
   What a candidate needs on the first phone screen, on the page colour under
   a short header photo: when (the latest call's dates big, or that the next
   cycle will be announced) in two thirds, the application form and the
   Secretariat's phone and email in the last third. Dates come ONLY from
   announcements.ts.

   The page passes the state at build time (eggrafes/page.tsx), so the
   server already renders it; the browser swaps only if the state changed
   since the build (Βήμα 9: no layout shift). «Προσθήκη στο ημερολόγιο»
   appears only while the deadline is still ahead.
   ══════════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowUpRight, CalendarPlus, Download, Mail, Phone } from "lucide-react";

import { cycleLabel, latestAdmissions as call, type AdmissionsStatus } from "@/data/announcements";
import {
  admissionsRule,
  contact,
  formatDateLong,
  formatDateShort,
  officialDocuments,
  submission,
  telHref,
} from "@/data/program";
import { useAdmissionsStatus } from "@/lib/use-admissions-status";
import { onlineApplication } from "@/data/online-application";
import { buildDeadlineIcs } from "@/lib/ics";
import { StatusTag, buttonClass } from "@/components/home/lib/primitives";

const form = officialDocuments.find((d) => d.format === "DOCX")!;
const STATUS_TAG = { upcoming: "Σύντομα", open: "Ανοιχτές", closed: "Έκλεισαν" } as const;

/** «20 Αυγ – 15 Σεπ 2026» */
function windowLabel() {
  if (!call) return null;
  const { opens, closes } = call.admissions;
  return `${formatDateShort(opens)} – ${formatDateShort(closes)} ${closes.slice(0, 4)}`;
}

/* ── .ics for the deadline, built in the browser ─────────────────────────── */
function downloadDeadlineIcs() {
  if (!call) return;
  const url = `${window.location.origin}/eggrafes`;
  const ics = buildDeadlineIcs({
    uid: `aitiseis-${call.id}@kosmitologia`,
    date: call.admissions.closes,
    summary: "Λήξη αιτήσεων: ΠΜΣ «Κοσμητολογία»",
    description: `Τελευταία ημέρα υποβολής αιτήσεων (${cycleLabel(call.admissions)}). ${submission.full.value} Δικαιολογητικά και έντυπο: ${url}`,
    url,
    alarm: "Σε 3 ημέρες λήγουν οι αιτήσεις του ΠΜΣ «Κοσμητολογία»",
  });
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "lixi-aitiseon-kosmitologia.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const linkClass =
  "inline-block py-1 font-semibold text-text-primary underline decoration-ihu-green-dark/35 underline-offset-4 hover:decoration-ihu-green-dark";

export function KeyFactsLight({ buildStatus = null }: { buildStatus?: AdmissionsStatus | null }) {
  const status = useAdmissionsStatus(buildStatus);
  const range = windowLabel();
  const closed = !call || status === "closed";
  const deadlineAhead = !!call && status !== null && status !== "closed";

  const note = !call
    ? `Κατά τον Οδηγό Σπουδών, οι αιτήσεις υποβάλλονται ${admissionsRule.value}.`
    : closed
      ? `Τελευταίος κύκλος (${cycleLabel(call.admissions)}): ${range}.`
      : `Κύκλος ${cycleLabel(call.admissions)}. Λήξη: ${formatDateLong(call.admissions.closes)}.`;

  return (
    <section id="imerominies" aria-label="Ημερομηνίες και έντυπο αίτησης" className="relative z-10 scroll-mt-28">
      <div className="section-container grid gap-8 px-4 pb-4 pt-8 md:pt-14 lg:grid-cols-3 lg:gap-12">
        {/* When */}
        <div className="lg:col-span-2">
          <div className="flex min-h-6 items-center">
            {status && <StatusTag>{STATUS_TAG[status]}</StatusTag>}
          </div>
          <p
            className={
              closed
                ? "mt-3 max-w-[18ch] font-display text-[2.1rem] font-light leading-[1.08] tracking-[-0.01em] text-text-primary sm:text-5xl lg:text-headline"
                : "mt-3 font-display text-[2.6rem] font-light leading-[1.04] tracking-[-0.01em] text-text-primary sm:text-6xl lg:text-display"
            }
          >
            {closed ? "Οι αιτήσεις για τον επόμενο κύκλο θα ανακοινωθούν" : range}
          </p>
          <p className="mt-2 max-w-xl text-small text-text-secondary">
            {note}{" "}
            <Link
              href={call && !closed ? `/nea#${call.id}` : "/nea"}
              className="font-semibold text-ihu-green-dark underline decoration-ihu-green-dark/35 underline-offset-4"
            >
              Ανακοινώσεις
            </Link>
          </p>
          {deadlineAhead && (
            <button
              type="button"
              onClick={downloadDeadlineIcs}
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-small font-semibold text-ihu-green-dark underline decoration-ihu-green-dark/35 underline-offset-4 hover:decoration-ihu-green-dark print:hidden"
            >
              <CalendarPlus size={16} aria-hidden /> Προσθήκη στο ημερολόγιο
            </button>
          )}
        </div>

        {/* The form and the Secretariat */}
        <div className="rule-card flex flex-col gap-5 pt-6">
          {/* The client's online application (src/data/online-application.ts):
              off until it opens without a Google sign-in. */}
          {onlineApplication.ready && status === "open" && (
            <a
              href={onlineApplication.url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ className: "w-full justify-center sm:w-fit" })}
            >
              Ηλεκτρονική υποβολή
              <ArrowUpRight size={18} aria-hidden />
            </a>
          )}
          <a
            href={form.href}
            download="aitisi.docx"
            className={buttonClass({ className: "w-full justify-center sm:w-fit" })}
          >
            <Download size={18} aria-hidden />
            Κατέβασμα αίτησης (DOCX, {form.size})
          </a>
          {onlineApplication.ready && (
            <a href={onlineApplication.url} target="_blank" rel="noopener noreferrer" className={`${linkClass} text-small`}>
              Έλεγχος ή επανυποβολή αίτησης
            </a>
          )}
          <ul className="flex flex-col gap-2 text-small text-text-secondary">
            <li className="flex items-center gap-2.5">
              <Phone size={16} aria-hidden className="shrink-0 opacity-70" />
              <span className="sr-only">Τηλέφωνο Γραμματείας:</span>
              <a href={telHref(contact.phone.value)} className={`${linkClass} tabular-nums`}>
                {contact.phone.value}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} aria-hidden className="shrink-0 opacity-70" />
              <span className="sr-only">Email Γραμματείας:</span>
              <a href={`mailto:${contact.email.value}`} className={`${linkClass} break-all`}>
                {contact.email.value}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
