"use client";

/* ══════════════════════════════════════════════════════════════════════════
   CampusMap3D — «Η Σίνδος» (/sxetika#campus)
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 7 (30/11/2026, the Μάνος chose «2 Μαζί»): the map and the campus
   photos are one gallery. The real satellite map (home/lib/CampusFlyMap)
   is its large tile and flies in from all of Greece to the Department's
   building when it scrolls into view; four photos of the Σίνδος campus sit
   beside it (Θ15). Under them the verified facts as plain text (study
   guide σ.3) and a link with directions in Google Maps.

   The map engine is heavy, so it's only loaded when the tile comes within
   ~600px of the viewport; until then the tile shows the night-sky backdrop.
   ══════════════════════════════════════════════════════════════════════════ */

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { formatNumber, program } from "@/data/program";
import { galleries, library } from "@/data/photos";
import { Reveal, SectionHeading, buttonClass } from "./lib/primitives";
import { useInViewOnce } from "./lib/hooks";

const CampusFlyMap = dynamic(() => import("./lib/CampusFlyMap"), {
  ssr: false,
  loading: () => <div className="campus-map h-full w-full" />,
});

/* Directions in Google Maps to the Department's building. */
const { lat, lng } = program.location.value;
const MAPS_URL = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

const FACTS: { label: string; value: string }[] = [
  { label: "Διεύθυνση", value: "Αλεξάνδρεια Πανεπιστημιούπολη, 57400 Σίνδος" },
  { label: "Απόσταση", value: program.campusDistance.value },
  { label: "Έκταση", value: `${formatNumber(program.campusArea.value)} στρέμματα` },
  { label: "Τμήμα", value: "Επιστημών Διατροφής & Διαιτολογίας" },
];

export function CampusMap3D() {
  const [frameRef, near] = useInViewOnce<HTMLDivElement>("600px 0px");

  return (
    <section id="campus" className="relative w-full py-16 md:py-24 lg:py-28">
      <div className="section-container px-4">
        <SectionHeading
          label="Τοποθεσία"
          title="Η Σίνδος"
          description="Τα μαθήματα γίνονται στην Αλεξάνδρεια Πανεπιστημιούπολη του ΔΙΠΑΕ, στη Σίνδο Θεσσαλονίκης."
        />

        {/* the map is the gallery's large tile; four campus photos beside it */}
        <div className="mt-12 grid grid-cols-2 gap-2 md:grid-cols-4 md:grid-rows-2 md:gap-3">
          <div
            ref={frameRef}
            className="relative col-span-2 aspect-[4/5] overflow-hidden bg-[#050b14] sm:aspect-[4/3] md:row-span-2 md:aspect-auto md:min-h-[30rem]"
          >
            {near ? <CampusFlyMap /> : <div className="campus-map h-full w-full" />}
          </div>
          {galleries.sindos.map((k) => {
            const p = library[k];
            return (
              <div key={k} className="relative aspect-square overflow-hidden bg-lachani-soft">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 23vw, 46vw" className="object-cover" style={{ objectPosition: p.focus ?? "50% 50%" }} />
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-small text-text-secondary">Πανεπιστημιούπολη Σίνδου</p>

        <Reveal direction="up">
          <dl className="mt-12 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.label}>
                <dt className="text-label font-semibold text-ihu-green-dark">{f.label}</dt>
                <dd className="mt-1 font-display text-[1.25rem] font-normal leading-snug text-text-primary">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={buttonClass({ className: "justify-center" })}>
            Οδηγίες πρόσβασης
            <ExternalLink size={14} className="opacity-70" aria-hidden />
            <span className="sr-only">(ανοίγει τους Χάρτες Google σε νέα καρτέλα)</span>
          </Link>
          <Link href="/epikoinonia" className={buttonClass({ kind: "secondary", className: "justify-center" })}>
            Στοιχεία επικοινωνίας
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CampusMap3D;
