"use client";

/* ══════════════════════════════════════════════════════════════════════════
   NotFoundView — the 404 page (src/app/not-found.tsx)
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 8: a large photo of the Σίνδος campus (Θ25, photo 16), one sentence
   addressed to the visitor (β΄ πληθυντικός, allowed on the 404), and the way
   back: Αρχική, Σπουδές, Εισαγωγή. Μάνος (board 6): «1 Όλη η οθόνη». The
   navbar treats unknown paths as dark-topped (Navbar.tsx → KNOWN).
   ══════════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { buttonClass } from "@/components/home/lib/primitives";
import { cn } from "@/lib/utils";

const WAYS = [
  { href: "/", label: "Αρχική" },
  { href: "/programma", label: "Σπουδές" },
  { href: "/eggrafes", label: "Εισαγωγή" },
];

function Words({ onDark }: { onDark?: boolean }) {
  return (
    <>
      <p className={cn("text-label font-semibold", onDark ? "text-hero-lime" : "text-ihu-green-dark")}>Σφάλμα 404</p>
      <h1
        className={cn(
          "mt-5 max-w-3xl font-display text-[2.5rem] font-light leading-[1.05] tracking-[-0.01em] sm:text-6xl lg:text-display",
          onDark ? "text-white" : "text-text-primary",
        )}
      >
        Η σελίδα που ζητήσατε δεν υπάρχει.
      </h1>
      <nav aria-label="Χρήσιμες σελίδες" className="mt-10 flex flex-wrap gap-3">
        {WAYS.map((w, i) => (
          <Link
            key={w.href}
            href={w.href}
            className={buttonClass({ kind: i === 0 ? "primary" : "secondary", onNight: onDark })}
          >
            {w.label}
            {i === 0 && <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden />}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function NotFoundView() {
  return (
    <section className="night relative isolate flex min-h-[100svh] items-end overflow-hidden bg-night pb-20 pt-40 md:pb-28">
      <PhotoSlot photo="notFound" drift={false} priority sizes="100vw" className="absolute inset-0 -z-10 h-full w-full" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-night/60" />
      <div className="section-container w-full px-4">
        <Words onDark />
      </div>
    </section>
  );
}
