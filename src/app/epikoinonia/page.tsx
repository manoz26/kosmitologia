import { Metadata } from "next";

import { ScrollBackdrop } from "@/components/home/ScrollBackdrop";
import { LachaniPageHeader } from "@/components/home/LachaniPageHeader";
import { pageShare } from "@/lib/site";
import { ContactSection } from "@/components/sections/ContactSection";

const DESCRIPTION =
  "Στοιχεία επικοινωνίας Γραμματείας ΠΜΣ Κοσμητολογία — τηλέφωνο, email, διεύθυνση και οδηγίες πρόσβασης.";

export const metadata: Metadata = {
  title: "Επικοινωνία",
  description: DESCRIPTION,
  alternates: { canonical: "/epikoinonia" },
  ...pageShare("Επικοινωνία", DESCRIPTION, "/epikoinonia"),
};

export default function EpikoinoniaPage() {
  return (
    <div className="relative">
      <ScrollBackdrop />

      <div className="relative z-0">
        <LachaniPageHeader
          eyebrow="Γραμματεία ΠΜΣ"
          title="Επικοινωνία"
          intro="Τηλέφωνο, email και διεύθυνση της Γραμματείας, με οδηγίες πρόσβασης στην Πανεπιστημιούπολη Σίνδου."
          photo="epikoinoniaHeader"
        />

        <ContactSection />
      </div>
    </div>
  );
}
