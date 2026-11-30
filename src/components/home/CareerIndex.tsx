"use client";

/* ══════════════════════════════════════════════════════════════════════════
   CareerIndex — «Επαγγελματική αποκατάσταση»
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 4 (27/11/2026): the career compass and its horseshoe of cards gave
   way to an «index» (Μάνος picked it from three new ideas, kinfolk-like):
   the five directions as five large Literata lines, the example roles in
   small type beside each, and in the right third one photo that changes
   with the line under the pointer, the keyboard focus or a tap.

   The five directions are the same as the «Πέντε μονοπάτια» on /programma
   (careerPaths in src/data/careers.ts), so the home and the programme page
   now tell one story: here the overview, there the details. Only sectors
   and roles, no company names (they wait for the client).

   Photos: four free-licence ones (Unsplash/Pexels) and the Σίνδος
   amphitheatre, all in src/data/photos.ts. They are stacked and crossfade;
   with reduced motion they switch at once. On phones and tablets the photo
   sits above the list.
   ══════════════════════════════════════════════════════════════════════════ */

import { useState } from "react";
import Image from "next/image";

import { careerPaths } from "@/data/careers";
import { library, type LibraryKey } from "@/data/photos";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeading } from "./lib/primitives";

/* One photo per direction; /programma «Πέντε μονοπάτια» uses the same ones. */
export const CAREER_PHOTO: Record<string, LibraryKey> = {
  rnd: "pipeta",
  industry: "mpoukalia",
  health: "therapeia",
  business: "proionta",
  education: "amfitheatro",
};

function Photos({ active, className }: { active: number; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-night", className)}>
      {careerPaths.map((c, i) => {
        const p = library[CAREER_PHOTO[c.id]];
        return (
          <Image
            key={c.id}
            src={p.src}
            alt={i === active ? p.alt : ""}
            aria-hidden={i !== active}
            fill
            sizes="(min-width: 1024px) 30vw, 100vw"
            className={cn(
              "object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none",
              i === active ? "opacity-100" : "opacity-0",
            )}
            style={p.focus ? { objectPosition: p.focus } : undefined}
          />
        );
      })}
    </div>
  );
}

export function CareerIndex() {
  const [active, setActive] = useState(0);

  return (
    <section id="apofoitoi" className="relative w-full py-16 md:py-24 lg:py-28">
      <div className="section-container">
        <SectionHeading
          label="Καριέρα"
          title="Επαγγελματική αποκατάσταση"
          description="Πέντε κατευθύνσεις, από την έρευνα και τη βιομηχανία έως την κλινική πράξη, την επιχειρηματικότητα και την εκπαίδευση."
          action={{ href: "/programma#karieres", label: "Μονοπάτια σταδιοδρομίας" }}
        />

        <div className="mt-12 grid gap-10 md:mt-14 lg:grid-cols-3 lg:gap-x-[clamp(2.5rem,4vw,5rem)]">
          {/* Phones and tablets: the photo above the list */}
          <Photos active={active} className="aspect-[4/3] lg:hidden" />

          <ul className="lg:col-span-2">
            {careerPaths.map((c, i) => (
              <Reveal key={c.id} as="li" delay={i * 0.05} direction="up">
                <button
                  type="button"
                  aria-pressed={i === active}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="grid w-full grid-cols-1 items-baseline gap-x-8 gap-y-2 border-t-2 border-ihu-green-dark py-6 text-left md:grid-cols-12"
                >
                  <span
                    className={cn(
                      "font-display text-[clamp(1.75rem,3vw,3rem)] font-light leading-[1.1] transition-colors duration-300 md:col-span-7",
                      i === active ? "text-text-primary" : "text-text-primary/60",
                    )}
                  >
                    {c.title}
                  </span>
                  <span className="text-small text-text-secondary md:col-span-5">{c.roles.join(", ")}</span>
                </button>
              </Reveal>
            ))}
          </ul>

          {/* Desktop: the photo in the right third, as tall as the list */}
          <Photos active={active} className="hidden min-h-[28rem] lg:block" />
        </div>
      </div>
    </section>
  );
}

export default CareerIndex;
