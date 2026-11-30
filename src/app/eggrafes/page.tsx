import { Metadata } from "next";

import { admissionsStatus, latestAdmissions } from "@/data/announcements";
import { pageShare } from "@/lib/site";
import { EggrafesContent } from "./EggrafesContent";

const DESCRIPTION =
  "Αιτήσεις εισαγωγής στο ΠΜΣ Κοσμητολογία — ημερομηνίες υποβολής, δικαιολογητικά, κριτήρια, δίδακτρα, επίσημα έγγραφα και συχνές ερωτήσεις.";

export const metadata: Metadata = {
  title: "Εισαγωγή",
  description: DESCRIPTION,
  alternates: { canonical: "/eggrafes" },
  ...pageShare("Εισαγωγή", DESCRIPTION, "/eggrafes"),
};

export default function EggrafesPage() {
  /* The state when the page was built: the server renders it, and the browser
     swaps only if it changed since (no layout shift, Βήμα 9). */
  const buildStatus = latestAdmissions ? admissionsStatus(latestAdmissions.admissions, new Date()) : null;
  return <EggrafesContent buildStatus={buildStatus} />;
}
