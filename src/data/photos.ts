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

export type Consent = "δημοσιευμένη από το ΔΙΠΑΕ" | "αρχείο πελάτη" | "εκκρεμεί" | "ελεύθερη άδεια";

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
const FREE = "ελεύθερη άδεια" as const;

const libraryEntries = {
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
  /* 01/12/2026: ο πελάτης ΔΕΝ έχει συγκατάθεση για πρόσωπα φοιτητών → έφυγαν
     οι foititria (52), omada (54), foititria-portreto (56), dyo-foitites (58).
     Ποτέ ξανά στο site, ούτε θολωμένες χωρίς να το ζητήσει. Τα πρωτότυπά
     τους μένουν στο _source/me-prosopa-OXI-sto-site/ (όχι στο fotografies/).
     Βήμα Β (01/12/2026, ο Μάνος διάλεξε «3 συνδυασμός»): κάδρα χωρίς πρόσωπα
     κομμένα από τα πρωτότυπα του πελάτη (67–69) + δωρεάν (70–73, πιο κάτω). */
  "ergastirio-ntoulapi": {
    src: "/photos/ergastirio-ntoulapi.jpg", n: 67, width: 880, height: 1200,
    alt: "Γυάλινο ντουλάπι με αντιδραστήρια και σκουρόχρωμες φιάλες στον πάγκο του εργαστηρίου",
    source: "αρχείο πελάτη (κάδρο από IMG_1832)", faces: false, consent: "αρχείο πελάτη",
  },
  "ergastirio-pagkos": {
    src: "/photos/ergastirio-pagkos.jpg", n: 68, width: 630, height: 570,
    alt: "Χέρι φοιτήτριας πάνω από ποτήρια ζέσεως, φιάλες και ζυγό στον πάγκο του εργαστηρίου",
    source: "αρχείο πελάτη (κάδρο από IMG_1830)", faces: false, consent: "αρχείο πελάτη",
  },
  "ergastirio-loutro": {
    src: "/photos/ergastirio-loutro.jpg", n: 69, width: 640, height: 560,
    alt: "Ανοιχτό υδατόλουτρο σε πάγκο του εργαστηρίου",
    source: "αρχείο πελάτη (κάδρο από IMG_1828)", faces: false, consent: "αρχείο πελάτη",
  },

  /* ── Δωρεάν φωτογραφίες (Βήμα 4, «Επαγγελματική αποκατάσταση») ─────
     Ο Μάνος ζήτησε (27/11/2026) φωτογραφίες ανά κατεύθυνση καριέρας «και
     από το ίντερνετ, δωρεάν». Unsplash/Pexels License: δωρεάν, και για
     εμπορική χρήση, χωρίς υποχρέωση αναφοράς. Καμία μάρκα δεν φαίνεται. */
  pipeta: {
    src: "/photos/pipeta.jpg", n: 63, width: 1600, height: 2315,
    alt: "Σταγονόμετρο αφήνει μια σταγόνα σε σκουρόχρωμο γυάλινο μπουκαλάκι",
    source: "https://www.pexels.com/photo/vitamina-c-27271453/ (Pexels License)",
    faces: false, consent: FREE, focus: "50% 60%",
  },
  mpoukalia: {
    src: "/photos/mpoukalia.jpg", n: 64, width: 1600, height: 1069,
    alt: "Γυάλινα μπουκαλάκια και βάζα καλλυντικών σε ξύλινη επιφάνεια",
    source: "https://unsplash.com/photos/eT_X8q80_3g (Unsplash License)",
    faces: false, consent: FREE,
  },
  therapeia: {
    src: "/photos/therapeia.jpg", n: 65, width: 1600, height: 1067,
    alt: "Θεραπεία προσώπου με συσκευή, από χέρια με γάντια",
    source: "https://unsplash.com/photos/HtXyytr9304 (Unsplash License)",
    faces: true, consent: FREE,
  },
  proionta: {
    src: "/photos/proionta.jpg", n: 66, width: 1600, height: 1956,
    alt: "Μπουκαλάκια και σωληνάρια καλλυντικών σε ροζ φόντο",
    source: "https://unsplash.com/photos/sCFL6R7loQk (Unsplash License)",
    faces: false, consent: FREE,
  },
  /* Βήμα Β: εργαστήριο χωρίς πρόσωπα (Pexels License) */
  stagonometro: {
    src: "/photos/stagonometro.jpg", n: 70, width: 2560, height: 1707,
    alt: "Χέρια με λευκή ποδιά ρίχνουν με σταγονόμετρο υγρό σε γυάλινη φιάλη, ανάμεσα σε μπουκαλάκια",
    source: "https://www.pexels.com/photo/5682661/ (Pexels License)",
    faces: false, consent: FREE, focus: "50% 55%",
  },
  "gel-stagona": {
    src: "/photos/gel-stagona.jpg", n: 71, width: 2560, height: 1707,
    alt: "Γυάλινο σταγονόμετρο αφήνει σταγόνα πάνω σε διάφανο μωβ τζελ",
    source: "https://www.pexels.com/photo/16100838/ (Pexels License)",
    faces: false, consent: FREE, focus: "60% 50%",
  },
  goudi: {
    src: "/photos/goudi.jpg", n: 72, width: 2560, height: 1706,
    alt: "Χέρια με γάντια κρατούν πορσελάνινο γουδί με γουδοχέρι",
    source: "https://www.pexels.com/photo/15831830/ (Pexels License)",
    faces: false, consent: FREE,
  },
  "xeria-fiali": {
    src: "/photos/xeria-fiali.jpg", n: 73, width: 2560, height: 1707,
    alt: "Δύο χέρια σε λευκό πάγκο, δίπλα σε κωνική φιάλη με μπλε υγρό",
    source: "https://www.pexels.com/photo/8917945/ (Pexels License)",
    faces: false, consent: FREE,
  },

  /* ── Πορτρέτα (nutr.ihu.gr/el/staff/) ───────────────────────────── */
  "papadopoulos-a": {
    src: "/photos/didaskontes/papadopoulos-a.jpg", n: 59, width: 212, height: 232,
    alt: "Αθανάσιος Παπαδόπουλος, Διευθυντής του ΠΜΣ",
    source: "https://nutr.ihu.gr/el/staff/", faces: true, consent: DIPAE, focus: "50% 30%",
  },
} satisfies Record<string, LibraryPhoto>;

export type LibraryKey = keyof typeof libraryEntries;
export const library: Record<LibraryKey, LibraryPhoto> = libraryEntries;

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
  /* Home — the wide photo right after the scroll film */
  homeWide: {
    slot: 1, photo: "pagkos",
    label: "Φαρδιά φωτογραφία εργαστηρίου", hint: "Οριζόντια, τουλάχιστον 2400 × 1200 px",
  },
  /* Home — beside «Ανακοινώσεις» (right third) */
  homeEvents: {
    slot: 7, photo: "seminario", focus: "60% 50%",
    label: "Φωτογραφία εκδήλωσης", hint: "Κάθετη ή τετράγωνη, τουλάχιστον 1200 × 1500 px",
  },
  /* Home — beside «Με μια ματιά» (left third) */
  homeLab: {
    slot: 2, photo: "ergastirio-ntoulapi",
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
    slot: 8, photo: "stagonometro",
    label: "Φωτογραφία εργαστηρίου", hint: "Οριζόντια, τουλάχιστον 2400 × 1000 px",
  },
  /* /programma — «Ο ρυθμός των σπουδών» (right third) */
  labPractice: {
    slot: 9, photo: "ergastirio-pagkos",
    label: "Φωτογραφία εργαστηριακής άσκησης", hint: "Κάθετη, τουλάχιστον 1200 × 1500 px",
  },
  /* /programma — Ειδίκευση Ι, at the head of its branch (Βήμα 5) */
  specPrep: {
    slot: 9, photo: "pagkos",
    label: "Φωτογραφία παρασκευής στο εργαστήριο", hint: "Κάθετη ή 4:3, τουλάχιστον 1200 × 1500 px",
  },
  /* /programma — Ειδίκευση ΙΙ, at the head of its branch (Βήμα 5) */
  specDerm: {
    slot: 10, photo: "gel-stagona",
    label: "Φωτογραφία φοιτήτριας στο εργαστήριο", hint: "Κάθετη ή 4:3, τουλάχιστον 1200 × 1500 px",
  },
  /* /programma — wide band before «Πού οδηγεί» */
  programmaWide: {
    slot: 11, photo: "amfitheatro",
    label: "Φαρδιά φωτογραφία αμφιθεάτρου", hint: "Πανοραμική, τουλάχιστον 2400 × 800 px",
  },
  /* /eggrafes — header */
  eggrafesHeader: {
    slot: 12, photo: "ypodochi",
    label: "Φωτογραφία φοιτητών σε εκδήλωση", hint: "Οριζόντια, τουλάχιστον 2400 × 1400 px",
  },
  /* /sxetika — beside «Το Τμήμα και το Ίδρυμα» */
  sxetikaDetail: {
    slot: 16, photo: "gonia",
    label: "Λεπτομέρεια κτιρίου", hint: "Κάθετη 4:5, τουλάχιστον 1000 × 1250 px",
  },
  /* /nea — header */
  neaHeader: {
    slot: 20, photo: "paroysiasi",
    label: "Φωτογραφία εκδήλωσης", hint: "Οριζόντια, τουλάχιστον 2400 × 1400 px",
  },
  /* /epikoinonia — header */
  epikoinoniaHeader: {
    slot: 22, photo: "dromos",
    label: "Φωτογραφία της Πανεπιστημιούπολης", hint: "Οριζόντια, τουλάχιστον 2400 × 1400 px",
  },
  /* /epikoinonia — beside the map */
  epikoinoniaMap: {
    slot: 23, photo: "eisodos",
    label: "Φωτογραφία εισόδου", hint: "Οριζόντια 4:3, τουλάχιστον 1200 × 900 px",
  },
  /* Every page — behind the footer (Βήμα 8) */
  footer: {
    slot: 24, photo: "thermi-soyroypo",
    label: "Φωτογραφία υποσέλιδου", hint: "Πανοραμική, τουλάχιστον 2400 × 900 px",
  },
  /* 404 */
  notFound: {
    slot: 25, photo: "peyka",
    label: "Φωτογραφία της Πανεπιστημιούπολης", hint: "Οριζόντια 16:9, τουλάχιστον 1600 × 900 px",
  },
  /* Home — beside «Επαγγελματική αποκατάσταση» (placed in Βήμα 4) */
  homeCareers: {
    slot: 3, photo: null,
    label: "Φωτογραφία φοιτήτριας στο εργαστήριο", hint: "Κάθετη, τουλάχιστον 1200 × 1500 px",
  },
  /* Home — beside «Αίτηση» (placed in Βήμα 4) */
  homeApply: {
    slot: 5, photo: "eisodos",
    label: "Φωτογραφία εισόδου", hint: "Κάθετη ή τετράγωνη, τουλάχιστον 1200 × 1500 px",
  },
} satisfies Record<string, PhotoSpec>;

/* Photo sets for <PhotoGallery/> (layout «mosaic»: the first one is large). */
export const galleries = {
  /* /sxetika, after the campus map — Θ15 */
  sindos: ["ktirio-gkazon", "dromos", "peyka", "esties"],
} satisfies Record<string, LibraryKey[]>;

export type PhotoKey = keyof typeof photos;

/** The library photo of a frame, or null. */
export function photoOf(key: PhotoKey): LibraryPhoto | null {
  const spec: PhotoSpec = photos[key];
  return spec.photo ? library[spec.photo] : null;
}

/** Empty frames show on the dev server and Vercel previews, never in
    production. next.config.ts bakes VERCEL_ENV into this at build time. */
export const showEmptySlots = process.env.NEXT_PUBLIC_SHOW_EMPTY_SLOTS !== "0";
