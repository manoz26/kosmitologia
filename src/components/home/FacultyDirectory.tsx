/* ══════════════════════════════════════════════════════════════════════════
   FacultyDirectory — «Διδάσκοντες» on /sxetika (#didaskontes)
   ──────────────────────────────────────────────────────────────────────────
   Every teacher of the programme, the Director first (Μάνος, Βήμα 1: «ο
   Νάσος να φαίνεται πάντα πρώτος»), then alphabetical. Βήμα 7 (30/11/2026,
   option «1 όπως στην αρχική»): no cards and no numbers panel — a portrait
   (or initials), the name in Literata, one quiet line with the committee
   role where there is one (study guide σ.1), rank and institution, and the
   email (university addresses only, see publicEmail). ORCID / Google Scholar links show once faculty.ts has them.
   Ranks are faculty.ts as is: they differ from the study guide σ.1 and are
   not changed without a source (see program.ts). Server-safe.
   ══════════════════════════════════════════════════════════════════════════ */

import { faculty, facultyAnchor, facultyInstitutionsText, publicEmail } from "@/data/faculty";
import { Portrait } from "@/components/ui/Portrait";
import { committee } from "@/data/program";
import { SectionHeading } from "./lib/primitives";

const institutions = new Set(faculty.map((f) => f.institution)).size;

const DIRECTOR = committee.find((m) => m.role === "Διευθυντής")?.email;
const ordered = [...faculty].sort((a, b) => Number(b.email === DIRECTOR) - Number(a.email === DIRECTOR));

/* «Διευθυντής ΠΜΣ», «Αν. Διευθυντής ΠΜΣ», «Μέλος Συντονιστικής Επιτροπής» */
function committeeRole(email: string) {
  const role = committee.find((m) => m.email === email)?.role;
  if (!role) return null;
  return role === "Μέλος" ? "Μέλος Συντονιστικής Επιτροπής" : `${role} ΠΜΣ`;
}

const linkClass = "text-small text-ihu-green-dark underline decoration-1 underline-offset-4 hover:text-text-primary";

export function FacultyDirectory() {
  return (
    <section id="didaskontes" className="relative w-full py-16 md:py-24 lg:py-28">
      <div className="section-container px-4">
        <SectionHeading
          label="Ακαδημαϊκό προσωπικό"
          title="Διδάσκοντες"
          description={`${faculty.length} διδάσκοντες από ${institutions} φορείς: ${facultyInstitutionsText()}. Πρώτη η Συντονιστική Επιτροπή.`}
        />

        <ul className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {ordered.map((f) => {
            const role = committeeRole(f.email);
            const email = publicEmail(f);
            return (
              /* The id is where the site search lands for this teacher. */
              <li key={f.email} id={facultyAnchor(f)} className="flex scroll-mt-28 items-start gap-4">
                <Portrait photo={f.photo} name={f.name} initials={f.initials} size={64} />
                <div className="min-w-0">
                  <h3 className="font-display text-[1.2rem] font-normal leading-snug text-text-primary">{f.name}</h3>
                  <p className="mt-0.5 text-small text-text-secondary">
                    {role && <span className="font-semibold text-ihu-green-dark">{role} · </span>}
                    {f.role}, {f.institution}
                  </p>
                  {email && (
                    <a href={`mailto:${email}`} className={`mt-1 block truncate ${linkClass}`}>
                      {email}
                    </a>
                  )}
                  {(f.orcid || f.scholar) && (
                    <p className="mt-1 flex gap-4">
                      {f.orcid && (
                        <a href={`https://orcid.org/${f.orcid}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          ORCID
                        </a>
                      )}
                      {f.scholar && (
                        <a href={f.scholar} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          Google Scholar
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default FacultyDirectory;
