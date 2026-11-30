import type { Metadata, Viewport } from "next";
import { Open_Sans, Literata } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PerfLite } from "@/components/PerfLite";
import { SITE_URL } from "@/lib/site";
import { contact, telHref } from "@/data/program";
import "./globals.css";

// One face for the whole site — Open Sans (variable, 300–800) ships full Greek
// glyphs (proper ω/ώ). `--font-heading` is aliased to it in globals.css.
const openSans = Open_Sans({
  subsets: ["latin", "greek"],
  variable: "--font-sans",
  display: "swap",
});

// Titles: Literata, a calm text serif with full Greek (ω/ώ checked, Βήμα 3,
// 27/11/2026 — chosen by eye from Noto Serif Display / GFS Didot / Literata).
// Exposed as the `font-display` utility (globals.css).
const literata = Literata({
  subsets: ["latin", "greek"],
  variable: "--font-literata",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ΠΜΣ Κοσμητολογία | Διεθνές Πανεπιστήμιο της Ελλάδος",
    template: "%s | ΠΜΣ Κοσμητολογία",
  },
  description:
    "Μεταπτυχιακό Πρόγραμμα Σπουδών στην Κοσμητολογία — MSc in Cosmetology. Σχεδιασμός, ανάπτυξη και αξιολόγηση καινοτόμων καλλυντικών προϊόντων. Τμήμα Επιστημών Διατροφής & Διαιτολογίας, ΔιΠΑΕ.",
  keywords: [
    "κοσμητολογία",
    "μεταπτυχιακό",
    "ΠΜΣ",
    "ΔιΠΑΕ",
    "IHU",
    "καλλυντικά",
    "cosmetology",
    "MSc",
    "Θεσσαλονίκη",
  ],
  authors: [{ name: "ΠΜΣ Κοσμητολογία — ΔιΠΑΕ" }],
  openGraph: {
    title: "ΠΜΣ Κοσμητολογία | Διεθνές Πανεπιστήμιο της Ελλάδος",
    description:
      "Μεταπτυχιακό Πρόγραμμα Σπουδών στην Κοσμητολογία. Σχεδιασμός, ανάπτυξη και αξιολόγηση καινοτόμων καλλυντικών. 90 ECTS, 3 εξάμηνα, €2.400.",
    url: SITE_URL,
    siteName: "ΠΜΣ Κοσμητολογία",
    locale: "el_GR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ΠΜΣ Κοσμητολογία | Διεθνές Πανεπιστήμιο της Ελλάδος",
    description:
      "Μεταπτυχιακό Πρόγραμμα Σπουδών στην Κοσμητολογία — MSc in Cosmetology, ΔιΠΑΕ.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#DCE8AF",
};

/* Verified facts only — from src/data/program.ts (Οδηγός Σπουδών σ.2). */
const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "ΠΜΣ Κοσμητολογία — Διεθνές Πανεπιστήμιο της Ελλάδος",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  email: contact.email.value,
  telephone: telHref(contact.phone.value).slice(4),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Αλεξάνδρεια Πανεπιστημιούπολη",
    postalCode: "57400",
    addressLocality: "Σίνδος, Θεσσαλονίκη",
    addressCountry: "GR",
  },
  parentOrganization: {
    "@type": "CollegeOrUniversity",
    name: "Διεθνές Πανεπιστήμιο της Ελλάδος",
    url: "https://www.ihu.gr",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="el" className={`${openSans.variable} ${literata.variable}`}>
      <body className="min-h-dvh flex flex-col antialiased bg-[#F2F6E6]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <a
          href="#periexomeno"
          className="sr-only z-[100] bg-night px-4 py-3 text-sm font-semibold text-night-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Μετάβαση στο περιεχόμενο
        </a>
        <PerfLite />
        <Navbar />
        <main id="periexomeno" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
