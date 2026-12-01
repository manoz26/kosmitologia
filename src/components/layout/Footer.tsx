/* ══════════════════════════════════════════════════════════════════════════
   Footer — every page
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 8 (30/11/2026, Μάνος «3 Πάνω στη φωτογραφία»): the whole footer sits
   on the Θέρμη campus at dusk (Θ24, photo 45), darkened with night green so
   the cream type passes AA. Logo (on its white plate), the Secretariat's
   verified details, the pages, and one line crediting the University's
   photos (Βήμα 1). No 8px green top border, no icons. The photo is named in
   the bottom line, so Θέρμη is never taken for Σίνδος.
   ══════════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import Image from "next/image";

import { contact, program, telHref } from "@/data/program";
import { photoOf } from "@/data/photos";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

const LINKS = [
  { href: "/", label: "Αρχική" },
  { href: "/programma", label: "Σπουδές" },
  { href: "/eggrafes", label: "Εισαγωγή" },
  { href: "/sxetika", label: "Το Τμήμα" },
  { href: "/nea", label: "Νέα & Ανακοινώσεις" },
  { href: "/epikoinonia", label: "Επικοινωνία" },
];

const link = "transition-colors hover:text-white focus-visible:text-white";

export function Footer() {
  const caption = photoOf("footer")?.caption;
  return (
    <footer className="relative isolate overflow-hidden bg-night pb-8 pt-20 text-night-ink md:pt-28">
      <PhotoSlot photo="footer" drift={false} sizes="100vw" className="absolute inset-0 -z-10 h-full w-full" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-night/80" />

      <div className="section-container relative grid grid-cols-1 gap-12 px-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="relative h-14 w-56 bg-white px-3 py-2">
            <Image src="/logo.png" alt="ΔΙΠΑΕ Κοσμητολογία" fill sizes="224px" className="object-contain object-left" />
          </div>
          <p className="mt-6 max-w-sm text-small text-night-ink/80">
            Πρόγραμμα Μεταπτυχιακών Σπουδών «Κοσμητολογία» του Τμήματος Επιστημών Διατροφής και Διαιτολογίας.
          </p>
        </div>

        <div className="md:col-span-4">
          <p className="text-label font-semibold text-hero-lime">Γραμματεία</p>
          <address className="mt-4 space-y-3 text-small not-italic text-night-ink/80">
            <span className="block">
              {program.university.value}
              <br />
              {contact.campus.value}, {contact.poBox.value}
              <br />
              {contact.postalCode.value}
            </span>
            <a href={telHref(contact.phone.value)} className={`block ${link}`}>{contact.phone.value}</a>
            <a href={`mailto:${contact.email.value}`} className={`block ${link}`}>{contact.email.value}</a>
          </address>
        </div>

        <nav aria-label="Σελίδες" className="md:col-span-3">
          <p className="text-label font-semibold text-hero-lime">Σελίδες</p>
          <ul className="mt-4 space-y-2.5 text-small text-night-ink/80">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="section-container relative mt-14 flex flex-col gap-3 px-4 pt-7 text-small text-night-ink/70 md:flex-row md:items-center md:justify-between">
        <p>&copy; {new Date().getFullYear()} ΠΜΣ Κοσμητολογία, ΔΙΠΑΕ.</p>
        {/* Credit for the University's campus photos (Μάνος, Βήμα 1: one line here) */}
        <p>
          {caption && <>Στη φωτογραφία: {caption}. </>}
          Φωτογραφίες:{" "}
          <a href="https://www.ihu.gr/" className="underline-offset-2 hover:text-white hover:underline">
            Διεθνές Πανεπιστήμιο της Ελλάδος
          </a>
        </p>
        {/* Μάνος, 01/12/2026: «στο κάτω-κάτω του site» */}
        <p translate="no">Designed by Emmanouil Chronakis</p>
      </div>
    </footer>
  );
}
