// Ανακοινώσεις από το κοινό Sanity της Γραμματείας (Βήμα 10, 01/12/2026).
// Τρέχει πριν από κάθε build (npm run build) και γράφει το src/data/announcements.sanity.json,
// που το src/data/announcements.ts διαβάζει. Έτσι όλο το site μένει στατικό, όπως πριν.
//
// Νέα ανακοίνωση στο Studio → webhook του Sanity → νέο build στο Vercel → φαίνεται σε 1–2 λεπτά.
// Αν το Sanity δεν απαντά, ΔΕΝ σταματά το build: μένει το αντίγραφο που είναι ήδη στο git.
//
// Project «Γραμματεία ΠΜΣ» 5i0or8fy, dataset production (δημόσιο, μόνο ανάγνωση, χωρίς token).
// Studio: https://grammateia-pms.sanity.studio (κώδικας στο D:\nasos\grammateia-studio).
// Το ΠΜΣ αυτό είναι το programme "msc-cos" (programmes.ts του Studio).
//
// Χρήση: node scripts/sanity-snapshot.mjs
import { readFileSync, writeFileSync } from "node:fs";

const PROJECT_ID = "5i0or8fy";
const DATASET = "production";
const API_VERSION = "2025-02-19";
const PROGRAMME = "msc-cos";

const QUERY = `*[_type == "announcement" && programme == $programme && !(_id in path("drafts.**"))] | order(pinned desc, date desc, _createdAt desc)[0...100]{
  _id, date, pinned, title, body, category, admissions,
  "attachment": attachment.asset->{url, size, originalFilename}
}`;

const out = new URL("../src/data/announcements.sanity.json", import.meta.url);
const isString = (v) => typeof v === "string";
const isDate = (v) => isString(v) && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Μόνο όσα επιτρέπει το Studio: παράγραφοι, λίστες, έντονα, πλάγια, σύνδεσμοι http(s)/mailto. */
function cleanBlocks(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((b) => {
    if (b?._type !== "block" || !Array.isArray(b.children)) return [];
    const markDefs = (Array.isArray(b.markDefs) ? b.markDefs : []).flatMap((m) =>
      m?._type === "link" && isString(m._key) && isString(m.href) && /^(https?:|mailto:)/.test(m.href)
        ? [{ _key: m._key, href: m.href }]
        : [],
    );
    const children = b.children.flatMap((c) =>
      c?._type === "span" && isString(c.text)
        ? [{ _key: String(c._key ?? ""), text: c.text, marks: Array.isArray(c.marks) ? c.marks.filter(isString) : [] }]
        : [],
    );
    if (children.every((c) => c.text.trim() === "")) return [];
    const listItem = b.listItem === "bullet" || b.listItem === "number" ? b.listItem : undefined;
    return [{ _key: String(b._key ?? ""), listItem, children, markDefs }];
  });
}

// Κάθε παράγραφος/σημείο λίστας κλείνει με τελεία, ώστε η περίληψη να μη «κολλά» τα σημεία.
const plainText = (blocks) =>
  blocks
    .map((b) => b.children.map((c) => c.text).join("").trim())
    .filter(Boolean)
    .map((t) => (/[.!;:…»)]$/.test(t) ? t : `${t}.`))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

/** Η άγκυρα στο /nea#…: για όσες μεταφέρθηκαν από το παλιό αρχείο κρατά το παλιό id (_id «msc-cos-<id>»). */
const anchorOf = (id) => (id.startsWith(`${PROGRAMME}-`) ? id.slice(PROGRAMME.length + 1) : `a-${id.replace(/[^a-zA-Z0-9]/g, "")}`);

function toAnnouncement(a) {
  if (!isString(a?._id) || !isString(a.title) || !a.title.trim() || !isDate(a.date)) return [];
  const body = cleanBlocks(a.body);
  const w = a.admissions;
  const admissions =
    w && isString(w.cycle) && w.cycle.trim() && isDate(w.opens) && isDate(w.closes) && w.closes >= w.opens
      ? { cycle: w.cycle.trim(), ...(isString(w.round) && w.round.trim() ? { round: w.round.trim() } : {}), opens: w.opens, closes: w.closes }
      : undefined;
  const att = a.attachment;
  const attachment =
    att && isString(att.url) && att.url.startsWith("https://cdn.sanity.io/") && typeof att.size === "number"
      ? { url: att.url, size: att.size, name: isString(att.originalFilename) ? att.originalFilename : "" }
      : undefined;
  return [
    {
      id: anchorOf(a._id),
      published: a.date,
      tag: isString(a.category) && a.category ? a.category : admissions ? "Αιτήσεις" : "Ανακοίνωση",
      title: a.title.trim(),
      text: plainText(body),
      body,
      ...(admissions ? { admissions } : {}),
      ...(attachment ? { attachment } : {}),
      ...(a.pinned === true ? { pinned: true } : {}),
      source: "Sanity, Γραμματεία ΠΜΣ",
    },
  ];
}

function write(items) {
  const text = `${JSON.stringify(items, null, 2)}\n`;
  let previous = "";
  try {
    previous = readFileSync(out, "utf8");
  } catch {}
  if (previous !== text) writeFileSync(out, text);
}

try {
  const params = new URLSearchParams({ query: QUERY, $programme: JSON.stringify(PROGRAMME), perspective: "published" });
  // Χωρίς CDN: στο build θέλουμε την πιο πρόσφατη εκδοχή.
  const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/query/${DATASET}?${params}`;
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { result } = await response.json();
  if (!Array.isArray(result)) throw new Error("μη αναμενόμενη απάντηση");
  const items = result.flatMap(toAnnouncement);
  // Κάθε άγκυρα μία φορά (αλλιώς η δεύτερη ανακοίνωση «χάνεται» πίσω από την πρώτη).
  const seen = new Set();
  for (const item of items) {
    let id = item.id;
    for (let n = 2; seen.has(id); n++) id = `${item.id}-${n}`;
    seen.add((item.id = id));
  }
  write(items);
  console.log(`sanity: ${items.length} ανακοινώσεις (${PROGRAMME}).`);
} catch (error) {
  console.warn(`sanity: ΠΡΟΣΟΧΗ, το Sanity δεν απάντησε (${error.message}). Μένει το αντίγραφο του git.`);
}
