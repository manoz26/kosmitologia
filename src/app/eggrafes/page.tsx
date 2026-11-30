import { Metadata } from "next";

import { admissionsStatus, latestAdmissions } from "@/data/announcements";
import { EggrafesContent } from "./EggrafesContent";

export const metadata: Metadata = {
  title: "Εισαγωγή",
  description:
    "Αιτήσεις εισαγωγής στο ΠΜΣ Κοσμητολογία — ημερομηνίες υποβολής, δικαιολογητικά, κριτήρια, δίδακτρα, επίσημα έγγραφα και συχνές ερωτήσεις.",
  alternates: { canonical: "/eggrafes" },
};

export default function EggrafesPage() {
  /* The state when the page was built: the server renders it, and the browser
     swaps only if it changed since (no layout shift, Βήμα 9). */
  const buildStatus = latestAdmissions ? admissionsStatus(latestAdmissions.admissions, new Date()) : null;
  return <EggrafesContent buildStatus={buildStatus} />;
}
