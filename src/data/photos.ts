/* ══════════════════════════════════════════════════════════════════════════
   photos — every photo on the site, in one place
   ──────────────────────────────────────────────────────────────────────────
   Two lists:

   • `library` — the photos themselves (public/photos/<key>.jpg, made by
     `npm run photos` from the originals in _source/fotografies/, which are
     not in git). Each one carries where it came from, whether faces show
     and whether we may publish them.
   • `photos` — the frames (<PhotoSlot/>, <PhotoBand/>) on the pages. A frame
     points at a library photo, or at nothing (`src: null`). An empty frame
     shows a hatched placeholder with its slot number (Θ1–Θ25 in
     docs/OLIKI-LISTA.md) on the dev server and on Vercel previews, and
     NOTHING in production (see `showEmptySlots`).

   Photos 1–43 are the Σίνδος campus — never captioned «το κτίριο του
   Τμήματος», always «Πανεπιστημιούπολη Σίνδου». 44–45 are Θέρμη.
   ══════════════════════════════════════════════════════════════════════════ */

export type Consent = "δημοσιευμένη από το ΔΙΠΑΕ" | "αρχείο πελάτη" | "εκκρεμεί";

export interface LibraryPhoto {
  /** Path under public/. */
  src: string;
  /** Number on the selection board (docs/fotografies-arithmoi.md). */
  n: number;
  /** What the photo shows, for screen readers and search engines. */
  alt: string;
  /** Page it was taken from (PIGES.txt), or «αρχείο πελάτη». */
  source: string;
  /** Recognisable faces in it. */
  faces: boolean;
  consent: Consent;
  /** CSS object-position of the crop. */
  focus?: string;
  /** A short caption, where one is needed. */
  caption?: string;
  /** Native size, so the frames never show it larger than it holds. */
  width: number;
  height: number;
}

const SINDOS = "Πανεπιστημιούπολη Σίνδου";
const DIPAE = "δημοσιευμένη από το ΔΙΠΑΕ" as const;

export const library = {
  /* ── Σίνδος (ihu.gr) ─────────────────────────────────────────────── */
  amfitheatro: {
    src: "/photos/amfitheatro.jpg", n: 3, width: 1920, height: 596,
    alt: "Το Κεντρικό Αμφιθέατρο «Αλέξανδρος», άδειο, με τις μπλε σειρές καθισμάτων",
    source: "https://www.ihu.gr/monades/dty", faces: false, consent: DIPAE,
    caption: `Κεντρικό Αμφιθέατρο «Αλέξανδρος», ${SINDOS}`,
  },
  "ktirio-gkazon": {
    src: "/photos/ktirio-gkazon.jpg", n: 13, width: 1600, height: 1200,
    alt: "Ισόγειο κτίριο της Πανεπιστημιούπολης με γκαζόν μπροστά και συννεφιασμένο ουρανό",
    source: "https://www.ihu.gr/monades/dty", faces: false, consent: DIPAE, caption: SINDOS,
  },
  eisodos: {
    src: "/photos/eisodos.jpg", n: 14, width: 1600, height: 1200,
    alt: "Η είσοδος ισόγειου κτιρίου της Πανεπιστημιούπολης, με ράμπα και γκαζόν",
    source: "https://www.ihu.gr/monades/dty", faces: false, consent: DIPAE, caption: SINDOS,
  },
  dromos: {
    src: "/photos/dromos.jpg", n: 15, width: 1600, height: 1200,
    alt: "Δρόμος μέσα στην Πανεπιστημιούπολη, με δέντρα και χαμηλά κτίρια",
    source: "https://www.ihu.gr/monades/dty", faces: false, consent: DIPAE, caption: SINDOS,
  },
  peyka: {
    src: "/photos/peyka.jpg", n: 16, width: 1600, height: 1200,
    alt: "Πλάγια όψη κτιρίου με πεύκα και γαλάζιο ουρανό",
    source: "https://www.ihu.gr/monades/dty", faces: false, consent: DIPAE, caption: SINDOS,
  },
  esties: {
    src: "/photos/esties.jpg", n: 21, width: 1200, height: 694,
    alt: "Το κτίριο των φοιτητικών εστιών κάτω από γαλάζιο ουρανό",
    source: "https://www.ihu.gr/posts/post-34704", faces: false, consent: DIPAE,
    caption: `Φοιτητικές εστίες, ${SINDOS}`, focus: "50% 40%",
  },
  gonia: {
    src: "/photos/gonia.jpg", n: 27, width: 1280, height: 1920,
    alt: "Η γωνία ενός λευκού κτιρίου της Πανεπιστημιούπολης, με το έμβλημα του Πανεπιστημίου",
    source: "https://www.ihu.gr/monades/athlitismos-gymnastirio", faces: false, consent: DIPAE,
    caption: SINDOS,
  },
  ypodochi: {
    src: "/photos/ypodochi.jpg", n: 38, width: 1600, height: 1200,
    alt: "Γεμάτο αμφιθέατρο στην υποδοχή των πρωτοετών φοιτητών",
    source: "https://www.ihu.gr/posts/post-27160", faces: true, consent: DIPAE,
    caption: `Υποδοχή πρωτοετών, Αμφιθέατρο «Αλέξανδρος», ${SINDOS}`, focus: "50% 60%",
  },
  seminario: {
    src: "/photos/seminario.jpg", n: 39, width: 1992, height: 920,
    alt: "Ακροατήριο σε σεμινάριο στην Πανεπιστημιούπολη",
    source: "https://www.ihu.gr/posts/post-25259", faces: true, consent: DIPAE,
    caption: `Σεμινάριο, ${SINDOS}`,
  },
  paroysiasi: {
    src: "/photos/paroysiasi.jpg", n: 42, width: 1600, height: 1200,
    alt: "Ομιλητής παρουσιάζει σε αίθουσα, μπροστά σε ακροατές",
    source: "https://www.ihu.gr/posts/post-29976", faces: true, consent: DIPAE,
    caption: `Παρουσίαση σε αίθουσα, ${SINDOS}`,
  },

  /* ── Θέρμη (έδρα του Πανεπιστημίου) ─────────────────────────────── */
  "thermi-epigrafi": {
    src: "/photos/thermi-epigrafi.jpg", n: 44, width: 1920, height: 1499,
    alt: "Κτίριο με την επιγραφή του Διεθνούς Πανεπιστημίου της Ελλάδος, πίσω από κίτρινα λουλούδια",
    source: "https://www.ihu.gr/posts/post-40605", faces: false, consent: DIPAE,
    caption: "Διεθνές Πανεπιστήμιο της Ελλάδος, Πανεπιστημιούπολη Θέρμης", focus: "50% 45%",
  },
  "thermi-soyroypo": {
    src: "/photos/thermi-soyroypo.jpg", n: 45, width: 1200, height: 720,
    alt: "Η Πανεπιστημιούπολη Θέρμης το σούρουπο",
    source: "https://www.ihu.gr/", faces: false, consent: DIPAE,
    caption: "Πανεπιστημιούπολη Θέρμης",
  },

  /* ── Το εργαστήριο της Κοσμητολογίας (αρχείο πελάτη) ─────────────── */
  organo: {
    src: "/photos/organo.jpg", n: 49, width: 1440, height: 1920,
    alt: "Ψηφιακό όργανο μέτρησης σε πάγκο του εργαστηρίου",
    source: "αρχείο πελάτη", faces: false, consent: "αρχείο πελάτη", focus: "50% 45%",
  },
  pagkos: {
    src: "/photos/pagkos.jpg", n: 50, width: 1440, height: 1920,
    alt: "Φοιτήτριες με λευκές ποδιές δουλεύουν στους πάγκους του εργαστηρίου",
    source: "αρχείο πελάτη", faces: false, consent: "αρχείο πελάτη", focus: "50% 55%",
  },
  foititria: {
    src: "/photos/foititria.jpg", n: 52, width: 1440, height: 1920,
    alt: "Φοιτήτρια με λευκή ποδιά στον πάγκο του εργαστηρίου",
    source: "αρχείο πελάτη", faces: true, consent: "εκκρεμεί", focus: "50% 40%",
  },
  omada: {
    src: "/photos/omada.jpg", n: 54, width: 1920, height: 1440,
    alt: "Ομάδα φοιτητριών με λευκές ποδιές στο εργαστήριο",
    source: "αρχείο πελάτη", faces: true, consent: "εκκρεμεί", focus: "50% 50%",
  },
  "foititria-portreto": {
    src: "/photos/foititria-portreto.jpg", n: 56, width: 1440, height: 1920,
    alt: "Φοιτήτρια με λευκή ποδιά, όρθια ανάμεσα στους πάγκους του εργαστηρίου",
    source: "αρχείο πελάτη", faces: true, consent: "εκκρεμεί", focus: "50% 35%",
  },
  "dyo-foitites": {
    src: "/photos/dyo-foitites.jpg", n: 58, width: 1440, height: 1920,
    alt: "Δύο φοιτήτριες με λευκές ποδιές στο εργαστήριο",
    source: "αρχείο πελάτη", faces: true, consent: "εκκρεμεί", focus: "50% 45%",
  },

  /* ── Πορτρέτα (nutr.ihu.gr/el/staff/) ───────────────────────────── */
  "papadopoulos-a": {
    src: "/photos/didaskontes/papadopoulos-a.jpg", n: 59, width: 212, height: 232,
    alt: "Αθανάσιος Παπαδόπουλος, Διευθυντής του ΠΜΣ",
    source: "https://nutr.ihu.gr/el/staff/", faces: true, consent: DIPAE, focus: "50% 30%",
  },
} satisfies Record<string, LibraryPhoto>;

export type LibraryKey = keyof typeof library;

/* ── The frames ────────────────────────────────────────────────────────── */

export interface PhotoSpec {
  /** Slot number in docs/OLIKI-LISTA.md («Θέσεις για φωτογραφίες»). */
  slot: number;
  /** The library photo in this frame, or null → placeholder. */
  photo: LibraryKey | null;
  /** What belongs in the frame — printed on the placeholder. */
  label: string;
  /** The size/orientation the frame needs — printed on the placeholder. */
  hint: string;
  /** Override the library photo's crop for this frame. */
  focus?: string;
}

export const photos = {
  /* Home — beside «Ανακοινώσεις» (right third) */
  homeEvents: {
    slot: 7, photo: "seminario", focus: "60% 50%",
    label: "Φωτογραφία εκδήλωσης", hint: "Κάθετη ή τετράγωνη, τουλάχιστον 1200 × 1500 px",
  },
  /* Home — beside «Με μια ματιά» (left third) */
  homeLab: {
    slot: 2, photo: "omada",
    label: "Φωτογραφία εργαστηρίου", hint: "Κάθετη ή τετράγωνη, τουλάχιστον 1200 × 1500 px",
  },
  /* Home — the director's letter */
  director: {
    slot: 6, photo: "papadopoulos-a",
    label: "Πορτρέτο Διευθυντή", hint: "Κάθετη 4:5, τουλάχιστον 800 × 1000 px",
  },
  /* /sxetika — under the page title */
  building: {
    slot: 14, photo: "thermi-epigrafi",
    label: "Φωτογραφία του Πανεπιστημίου", hint: "Οριζόντια, τουλάχιστον 2400 × 1000 px",
  },
  /* /programma — under the page title */
  classroom: {
    slot: 8, photo: "organo",
    label: "Φωτογραφία εργαστηρίου", hint: "Οριζόντια, τουλάχιστον 2400 × 1000 px",
  },
  /* /programma — «Ο ρυθμός των σπουδών» (right third) */
  labPractice: {
    slot: 11, photo: "paroysiasi",
    label: "Φωτογραφία αίθουσας ή αμφιθεάτρου", hint: "Κάθετη ή τετράγωνη, τουλάχιστον 1200 × 1500 px",
  },
} satisfies Record<string, PhotoSpec>;

export type PhotoKey = keyof typeof photos;

/** The library photo of a frame, or null. */
export function photoOf(key: PhotoKey): LibraryPhoto | null {
  const spec: PhotoSpec = photos[key];
  return spec.photo ? library[spec.photo] : null;
}

/** Empty frames show on the dev server and Vercel previews, never in
    production. next.config.ts bakes VERCEL_ENV into this at build time. */
export const showEmptySlots = process.env.NEXT_PUBLIC_SHOW_EMPTY_SLOTS !== "0";
