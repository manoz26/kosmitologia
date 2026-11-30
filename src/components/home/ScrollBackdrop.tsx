/* ══════════════════════════════════════════════════════════════════════════
   ScrollBackdrop
   ──────────────────────────────────────────────────────────────────────────
   One still page colour behind every section (a fixed, full-viewport layer
   at -z-10). Βήμα 3 (27/11/2026): Μάνος chose «ανάμεσα στο 2 και στο 3, αλλά
   πιο κοντά στο 2» between a quiet λαχανί (#EEF3DD) and near-white
   (#FAFAF6). No glows, no dots, no veil, nothing that moves.

   It used to be a scroll-linked λαχανί canvas (glows, a veil that washed out
   with the scroll); only the /light drafts kept it, and they were removed in
   Βήμα 9 (the old version is in git).
   ══════════════════════════════════════════════════════════════════════════ */

export const PAGE_BACKGROUND = "#F2F6E6"; // = --color-page in globals.css

export function ScrollBackdrop() {
  return <div aria-hidden className="pointer-events-none fixed inset-0 -z-10" style={{ background: PAGE_BACKGROUND }} />;
}
