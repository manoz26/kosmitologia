/* ══════════════════════════════════════════════════════════════════════════
   announcements.ts — οι ανακοινώσεις του ΠΜΣ
   ──────────────────────────────────────────────────────────────────────────
   Πηγή (Βήμα 10, 01/12/2026): το κοινό Sanity της Γραμματείας για τα τρία
   ΠΜΣ (Studio https://grammateia-pms.sanity.studio, programme "msc-cos").
   Ο Διευθυντής γράφει εκεί· το scripts/sanity-snapshot.mjs τις φέρνει πριν
   από κάθε build στο announcements.sanity.json και το site μένει στατικό.
   Αν το Sanity δεν απαντά, μένει το τελευταίο αντίγραφο του git.

   Οι ημερομηνίες αιτήσεων ΔΕΝ γράφονται πουθενά στο site με το χέρι. Τις
   φέρνει μια ανακοίνωση με συμπληρωμένες «Ημερομηνίες αιτήσεων», και η
   αρχική, το /eggrafes και το /nea διαβάζουν την πιο πρόσφατη τέτοια.
   Χωρίς ανακοίνωση, το site γράφει μόνο ότι τις ημερομηνίες τις ανακοινώνει
   η Γραμματεία.
   ══════════════════════════════════════════════════════════════════════════ */

import fromSanity from "./announcements.sanity.json";

export interface AdmissionsWindow {
  /** π.χ. "2026–2027" */
  cycle: string;
  /** π.χ. "β΄ κύκλος", όταν η χρονιά έχει δεύτερη πρόσκληση. */
  round?: string;
  /** ISO ημερομηνίες (ώρα Ελλάδας). Η λήξη μετρά ως το τέλος της ημέρας. */
  opens: string;
  closes: string;
}

/** Κείμενο Sanity: παράγραφοι και λίστες, με έντονα, πλάγια και συνδέσμους. */
export interface TextBlock {
  _key: string;
  listItem?: "bullet" | "number";
  children: { _key: string; text: string; marks: string[] }[];
  markDefs: { _key: string; href: string }[];
}

export interface Announcement {
  /** Μοναδικό, με λατινικούς χαρακτήρες: γίνεται anchor στο /nea#id. */
  id: string;
  /** "YYYY-MM-DD", ή "YYYY-MM" όταν δεν ξέρουμε τη μέρα. */
  published: string;
  tag: string;
  title: string;
  /** Όλο το κείμενο σε μία γραμμή (περιλήψεις, αναζήτηση). */
  text: string;
  /** Το κείμενο όπως γράφτηκε στο Studio (παράγραφοι, λίστες, σύνδεσμοι). */
  body?: TextBlock[];
  /** Μόνο στις προσκλήσεις: το διάστημα υποβολής αιτήσεων. */
  admissions?: AdmissionsWindow;
  /** Συνημμένο PDF, πάντα από το cdn.sanity.io. */
  attachment?: { url: string; size: number; name: string };
  /** «Να μένει πρώτη» στο Studio. */
  pinned?: boolean;
  source: string;
}

/** Καρφιτσωμένες πρώτα, μετά οι νεότερες (η σειρά έρχεται έτοιμη από το Sanity). */
export const announcements: Announcement[] = fromSanity as Announcement[];

export type AdmissionsAnnouncement = Announcement & { admissions: AdmissionsWindow };

/** Η πιο πρόσφατη πρόσκληση (αυτή που ανοίγει τελευταία), ή null αν η Γραμματεία δεν έχει βγάλει καμία. */
export const latestAdmissions: AdmissionsAnnouncement | null =
  announcements
    .filter((a): a is AdmissionsAnnouncement => !!a.admissions)
    .sort((a, b) => b.admissions.opens.localeCompare(a.admissions.opens))[0] ?? null;

/** Για την κάρτα της αρχικής: ως ~170 χαρακτήρες, κομμένο σε ολόκληρη λέξη. */
export function summary(text: string, max = 170) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:·.s]+$/, "")}…`;
}

/** "PDF, 240 KB" */
export function formatFileSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toLocaleString("el-GR", { maximumFractionDigits: 1 })} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export type AdmissionsStatus = "upcoming" | "open" | "closed";

export function admissionsStatus(w: AdmissionsWindow, now: Date): AdmissionsStatus {
  const opens = new Date(`${w.opens}T00:00:00+03:00`);
  const closes = new Date(`${w.closes}T23:59:59+03:00`);
  if (now < opens) return "upcoming";
  if (now <= closes) return "open";
  return "closed";
}

/** Πόσο από το διάστημα υποβολής έχει περάσει: 0 πριν ανοίξει, 1 μετά τη λήξη. */
export function admissionsProgress(w: AdmissionsWindow, now: Date): number {
  const opens = new Date(`${w.opens}T00:00:00+03:00`).getTime();
  const closes = new Date(`${w.closes}T23:59:59+03:00`).getTime();
  return Math.min(1, Math.max(0, (now.getTime() - opens) / (closes - opens)));
}

/** "2026–2027" ή "2026–2027 · β΄ κύκλος" */
export function cycleLabel(w: AdmissionsWindow) {
  return w.round ? `${w.cycle} · ${w.round}` : w.cycle;
}

const MONTHS_NOM = [
  "Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος",
  "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος",
];

/** "2026-08-21" → "21/08/2026" · "2025-09" → "Σεπτέμβριος 2025" */
export function formatPublished(p: string) {
  const [y, m, d] = p.split("-");
  return d ? `${d}/${m}/${y}` : `${MONTHS_NOM[Number(m) - 1]} ${y}`;
}

const MONTHS_SHORT = ["ΙΑΝ", "ΦΕΒ", "ΜΑΡ", "ΑΠΡ", "ΜΑΪ", "ΙΟΥΝ", "ΙΟΥΛ", "ΑΥΓ", "ΣΕΠ", "ΟΚΤ", "ΝΟΕ", "ΔΕΚ"];

/** Για το «ημερολόγιο» δίπλα σε κάθε ανακοίνωση: "2025-11" → { month: "ΝΟΕ", year: "2025" }. */
export function publishedParts(p: string): { day?: string; month: string; year: string } {
  const [y, m, d] = p.split("-");
  return { day: d ? String(Number(d)) : undefined, month: MONTHS_SHORT[Number(m) - 1], year: y };
}
