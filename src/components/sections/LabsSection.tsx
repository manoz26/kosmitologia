/* ══════════════════════════════════════════════════════════════════════════
   LabsSection — «Στο εργαστήριο» (/sxetika#ergastiria)
   ──────────────────────────────────────────────────────────────────────────
   Βήμα 7 (30/11/2026): the labs and «Η ζωή στο ΠΜΣ» became one section
   (the Μάνος chose «2 Μεγάλη φωτογραφία» from _shots/vima7/pinakas-d2-*):
   the group photo across the page with the title on it, then the four lab
   spaces, each with one photo, its name and one sentence. It replaces
   LabShowcase3D (tilting photo stack, icon cards, chips) and
   CommunityGallery (pills, «δεσμούς που διαρκούν μια ζωή»).
   The photos are the client's own (src/data/photos.ts; faces → consent
   none: the client has no consent for students' faces, 01/12/2026). Server-safe, no motion.
   ══════════════════════════════════════════════════════════════════════════ */

import Image from "next/image";

import { labFeatures } from "@/components/home/lib/data";
import { library, type LibraryKey } from "@/data/photos";

/* One photo per lab space, in the order of labFeatures. */
const SPACE_PHOTO: LibraryKey[] = ["goudi", "organo", "xeria-fiali", "ergastirio-loutro"];

export function LabsSection() {
  const lead = library.pagkos;
  return (
    <section id="ergastiria" aria-labelledby="ergastiria-title" className="w-full py-16 md:py-24 lg:py-28">
      <div className="section-container px-4">
        <div className="relative aspect-[4/5] overflow-hidden bg-night sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image
            src={lead.src}
            alt={lead.alt}
            fill
            sizes="(min-width: 1840px) 1660px, 92vw"
            className="object-cover"
            style={{ objectPosition: lead.focus ?? "50% 50%" }}
          />
          {/* a scrim under the title, so the white type always reads */}
          <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(18,24,8,0.72), rgba(18,24,8,0) 58%)" }} />
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 lg:p-14">
            <p className="text-label font-semibold text-hero-lime">Υποδομές και ζωή στο ΠΜΣ</p>
            <h2 id="ergastiria-title" className="mt-3 font-display text-[2.6rem] font-light leading-none tracking-[-0.01em] text-white md:text-[4.5rem]">
              Στο εργαστήριο
            </h2>
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {labFeatures.map((space, i) => {
            const p = library[SPACE_PHOTO[i]];
            return (
              <li key={space.title}>
                <div className="relative aspect-[4/5] overflow-hidden bg-lachani-soft">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                    className="object-cover"
                    style={{ objectPosition: p.focus ?? "50% 50%" }}
                  />
                </div>
                <h3 className="mt-5 font-display text-title font-normal text-text-primary">{space.title}</h3>
                <p className="mt-2 max-w-sm text-small text-text-secondary">{space.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default LabsSection;
