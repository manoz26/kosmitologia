/* ══════════════════════════════════════════════════════════════════════════
   LachaniSurface
   ──────────────────────────────────────────────────────────────────────────
   Used to paint a stronger λαχανί band (gradient, halftone dots, edge fades)
   behind 3D home sections placed on a subpage. Since Βήμα 3 (27/11/2026,
   Μάνος: φόντο «ανάμεσα στο 2 και στο 3, πιο κοντά στο 2») every page has one
   calm, still colour, so the band is gone and this is a plain wrapper — kept
   so its callers don't change.

   Purely presentational — no hooks — so it can be rendered from server or
   client components alike.
   ══════════════════════════════════════════════════════════════════════════ */

import { cn } from "@/lib/utils";

export function LachaniSurface({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("relative isolate w-full", className)}>{children}</div>;
}

export default LachaniSurface;
