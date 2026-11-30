"use client";

/* ══════════════════════════════════════════════════════════════════════════
   ContactSection — /epikoinonia
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 8 (30/11/2026, choices of the Μάνος):
   • «Γραμματεία» (board 3, «1 Φωτεινό»): the phone and the email large, a
     button that opens the visitor's mail program with a ready subject (the
     old form sent nothing: «κουμπί που ανοίγει το email»), the postal
     address and where the application goes; the campus entrance (Θ23) in
     the right third. Only what the study guide states: Fax, building and
     floor, hours and the gmail address stay hidden until the client
     confirms them («κρύβονται ως τον πελάτη»; they stay in program.ts).
   • «Πώς θα έρθετε στη Σίνδο» (board 2, «3»): a still map — no third-party
     embed, no cookies — with a button to directions in Google Maps; bus 52,
     the suburban railway and the motorway as plain text beside it.

   A client component only because the shared primitives are.
   ══════════════════════════════════════════════════════════════════════════ */

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail } from "lucide-react";

import { AsidePhoto } from "@/components/ui/PhotoSlot";
import { contact, program, submission, telHref } from "@/data/program";
import { Reveal, SectionHeading, SectionLabel, buttonClass } from "@/components/home/lib/primitives";
import { ZigZag } from "@/components/home/lib/ZigZag";

const { lat, lng } = program.location.value;
const MAPS_URL = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
const MAIL_SUBJECT = "Ερώτηση για το ΠΜΣ «Κοσμητολογία»";
const MAILTO = `mailto:${contact.email.value}?subject=${encodeURIComponent(MAIL_SUBJECT)}`;

const ROUTES = [
  {
    title: "Λεωφορείο 52",
    text: "Η γραμμή 52 του ΟΑΣΘ (Ν.Σ. Σταθμός – ΑΤΕΙ) συνδέει το κέντρο της Θεσσαλονίκης απευθείας με την Πανεπιστημιούπολη.",
  },
  {
    title: "Προαστιακός",
    text: "Τακτικά δρομολόγια από τον Νέο Σιδηροδρομικό Σταθμό προς τον σταθμό Σίνδου, σε μικρή απόσταση από την Πανεπιστημιούπολη.",
  },
  {
    title: "Αυτοκίνητο",
    text: "Στο 15ο χλμ. της Εθνικής Οδού Θεσσαλονίκης – Αθηνών, από την έξοδο για Σίνδο.",
  },
];

const bigLink = "font-display font-light text-text-primary decoration-1 underline-offset-8 hover:underline";

export function ContactSection() {
  return (
    <div id="contact" className="scroll-mt-24">
      {/* ── Γραμματεία ── */}
      <section aria-labelledby="grammateia" className="py-16 md:py-24">
        <ZigZag side="left" aside={<AsidePhoto photo="epikoinoniaMap" />}>
          <Reveal direction="up">
            <SectionLabel>Γραμματεία ΠΜΣ «Κοσμητολογία»</SectionLabel>
            <h2 id="grammateia" className="sr-only">Στοιχεία της Γραμματείας</h2>
            <dl className="mt-8 space-y-7">
              <div>
                <dt className="text-label text-text-secondary">Τηλέφωνο</dt>
                <dd className="mt-1">
                  <a href={telHref(contact.phone.value)} className={`${bigLink} text-[clamp(2rem,4vw,3.4rem)] leading-none tabular-nums`}>
                    {contact.phone.value}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-label text-text-secondary">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${contact.email.value}`} className={`${bigLink} break-all text-[clamp(1.6rem,3.4vw,3rem)] leading-tight`}>
                    {contact.email.value}
                  </a>
                </dd>
              </div>
            </dl>

            <a href={MAILTO} className={buttonClass({ className: "mt-9" })}>
              <Mail size={16} aria-hidden />
              Αποστολή email
            </a>

            <div className="mt-12 grid gap-8 border-t-2 border-ihu-green-dark pt-7 sm:grid-cols-2">
              <div>
                <p className="text-label font-semibold text-ihu-green-dark">Ταχυδρομική διεύθυνση</p>
                <address className="mt-2 text-body not-italic text-text-secondary">
                  {contact.office.value}
                  <br />
                  {program.university.value}
                  <br />
                  {contact.campus.value}, {contact.poBox.value}
                  <br />
                  {contact.postalCode.value}
                </address>
              </div>
              <div>
                <p className="text-label font-semibold text-ihu-green-dark">Αποστολή αίτησης</p>
                <p className="mt-2 text-body text-text-secondary">{submission.full.value}</p>
                <Link
                  href="/eggrafes"
                  className="group mt-3 inline-flex items-center gap-1.5 text-small font-semibold text-ihu-green-dark underline decoration-1 underline-offset-[6px]"
                >
                  Δικαιολογητικά και αίτηση
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
            </div>
          </Reveal>
        </ZigZag>
      </section>

      {/* ── Πώς θα έρθετε ── */}
      <section id="map" aria-labelledby="prosvasi" className="scroll-mt-24 py-16 md:py-24">
        <div className="section-container px-4">
          <SectionHeading
            label="Πρόσβαση"
            title={<span id="prosvasi">Πώς θα έρθετε στη Σίνδο</span>}
            description={`Τα μαθήματα γίνονται στην Αλεξάνδρεια Πανεπιστημιούπολη, ${program.campusDistance.value}.`}
          />
        </div>
        <ZigZag
          side="right"
          className="mt-12"
          aside={
            <ul className="space-y-8">
              {ROUTES.map((r) => (
                <li key={r.title} className="border-t-2 border-ihu-green-dark pt-5">
                  <h3 className="font-display text-title font-normal text-text-primary">{r.title}</h3>
                  <p className="mt-2 text-body text-text-secondary">{r.text}</p>
                </li>
              ))}
            </ul>
          }
        >
          {/* A still map: OpenFreeMap «positron» tiles rendered once
              (OpenStreetMap data, attribution on the image). */}
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-lachani-soft sm:aspect-[16/10]">
            <Image
              src="/photos/xartis-sindos.jpg"
              alt="Χάρτης: η Πανεπιστημιούπολη Σίνδου, νότια της Σίνδου, δίπλα στην Εθνική Οδό"
              fill
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="object-cover"
            />
            <span className="absolute bottom-2 right-2 bg-white/85 px-1.5 py-0.5 text-[11px] text-text-secondary">
              © OpenStreetMap
            </span>
          </div>
          <Link href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={buttonClass({ className: "mt-6" })}>
            Οδηγίες πρόσβασης
            <ExternalLink size={14} className="opacity-70" aria-hidden />
            <span className="sr-only">(ανοίγει τους Χάρτες Google σε νέα καρτέλα)</span>
          </Link>
        </ZigZag>
      </section>
    </div>
  );
}
