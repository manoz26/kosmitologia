import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";

import { contact, program, telHref } from "@/data/program";
import { photoOf } from "@/data/photos";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

export function Footer() {
  const strip = photoOf("footer");
  return (
    <>
    {/* A thin photo strip above the footer, on every page (Θ24) */}
    <PhotoSlot photo="footer" drift={false} sizes="100vw" contained className="h-[clamp(150px,16vw,280px)] w-full">
      {strip?.caption && (
        <span className="section-container absolute inset-x-0 bottom-3 block px-4 text-xs text-white/85">{strip.caption}</span>
      )}
    </PhotoSlot>
    <footer className="bg-[#F4F7ED] pt-16 pb-8 relative overflow-hidden border-t-[8px] border-secondary">
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-96 h-96 blob-blue opacity-50 pointer-events-none rounded-md hidden"></div>
      
      <div className="section-container px-4 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
        <div className="md:col-span-2">
          <div className="relative w-56 h-14 mb-6">
            <Image
              src="/logo.png"
              alt="ΔΙΠΑΕ Κοσμητολογία"
              fill
              sizes="224px"
              className="object-contain object-left"
            />
          </div>
          <p className="text-text-secondary text-sm max-w-sm">
            Πρόγραμμα Μεταπτυχιακών Σπουδών «Κοσμητολογία» του Τμήματος Επιστημών Διατροφής και Διαιτολογίας. Υψηλού επιπέδου κατάρτιση στην επιστήμη της κοσμητολογίας.
          </p>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-text-primary mb-6 text-lg">Επικοινωνία</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3 text-text-secondary text-sm">
              <MapPin className="text-secondary shrink-0 mt-0.5" size={18} />
              <span>{program.university.value}<br />{contact.campus.value}<br />{contact.poBox.value}, {contact.postalCode.value}</span>
            </li>
            <li className="flex items-center gap-3 text-text-secondary text-sm">
              <Phone className="text-secondary shrink-0" size={18} />
              <a href={telHref(contact.phone.value)} className="hover:text-primary transition-colors">{contact.phone.value}</a>
            </li>
            <li className="flex items-center gap-3 text-text-secondary text-sm">
              <Mail className="text-secondary shrink-0" size={18} />
              <a href={`mailto:${contact.email.value}`} className="hover:text-primary transition-colors">
                {contact.email.value}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-text-primary mb-6 text-lg">Γρήγοροι Σύνδεσμοι</h3>
          <ul className="space-y-3">
            <li><Link href="/" className="text-text-secondary text-sm hover:text-primary transition-colors">Αρχική</Link></li>
            <li><Link href="/programma" className="text-text-secondary text-sm hover:text-primary transition-colors">Σπουδές</Link></li>
            <li><Link href="/eggrafes" className="text-text-secondary text-sm hover:text-primary transition-colors">Εισαγωγή</Link></li>
            <li><Link href="/sxetika" className="text-text-secondary text-sm hover:text-primary transition-colors">Το Τμήμα</Link></li>
            <li><Link href="/epikoinonia" className="text-text-secondary text-sm hover:text-primary transition-colors">Επικοινωνία</Link></li>
            <li><Link href="/nea" className="text-text-secondary text-sm hover:text-primary transition-colors">Νέα & Ανακοινώσεις</Link></li>
          </ul>
        </div>
      </div>

      <div className="section-container px-4 mt-16 pt-8 border-t border-border-soft flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-text-muted text-sm text-center md:text-left">
          &copy; {new Date().getFullYear()} ΠΜΣ Κοσμητολογία, ΔΙΠΑΕ. Με την επιφύλαξη παντός δικαιώματος.
        </p>
        {/* Credit for the University's campus photos (Μάνος, Βήμα 1: one line here) */}
        <p className="text-sm text-text-secondary text-center md:text-right">
            Φωτογραφίες Πανεπιστημιούπολης:{" "}
            <a href="https://www.ihu.gr/" className="underline-offset-2 hover:text-ihu-green-dark hover:underline">
              Διεθνές Πανεπιστήμιο της Ελλάδος
            </a>
        </p>
      </div>
    </footer>
    </>
  );
}
