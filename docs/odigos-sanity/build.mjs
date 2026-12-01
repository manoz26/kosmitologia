// Οδηγός Sanity για τη Γραμματεία (PDF). Τρέχει από τη ρίζα του repo:
//   node docs/odigos-sanity/build.mjs
// 1. Κόβει τα screenshots του raw/ στο img/ (χωρίς την πάνω μπάρα του Sanity με τη φωτογραφία λογαριασμού).
// 2. Γράφει το odigos.html (σημάδια πάνω στις εικόνες ως SVG, άρα καθαρά στο PDF).
// 3. Τυπώνει με headless Chrome στο Odigos-anakoinoseon-Sanity.pdf.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";

const DIR = path.resolve("docs/odigos-sanity");
const RAW = path.join(DIR, "raw");
const IMG = path.join(DIR, "img");
rmSync(IMG, { recursive: true, force: true });
mkdirSync(IMG, { recursive: true });

// name: [πηγή, left, top, width, height]
const CROPS = {
  arxikiBox: ["01-arxiki.png", 53, 396, 334, 147],
  forma: ["03-forma-titlos.png", 0, 100, 800, 750],
  keimeno: ["04-keimeno.png", 157, 445, 643, 225],
  pdf: ["04-keimeno.png", 157, 840, 643, 110],
  publish: ["06-katigoria.png", 300, 950, 500, 50],
  lista: ["10-lista.png", 53, 100, 702, 300],
  menouDiagrafi: ["08-menou.png", 420, 760, 380, 240],
};

const size = {};
for (const [name, [file, left, top, width, height]] of Object.entries(CROPS)) {
  await sharp(path.join(RAW, file)).extract({ left, top, width, height }).png().toFile(path.join(IMG, `${name}.png`));
  size[name] = [width, height];
}
// Το ζωντανό site τη στιγμή της δοκιμής (scratch/v10/live-publish.jpg, 01/12/2026).
await sharp(path.resolve("scratch/v10/live-publish.jpg")).extract({ left: 40, top: 90, width: 1200, height: 660 }).jpeg({ quality: 90 }).toFile(path.join(IMG, "site.jpg"));
size.site = [1200, 660];
await sharp(path.resolve("public/photos/stagonometro.jpg")).resize(1800).jpeg({ quality: 82 }).toFile(path.join(IMG, "exofyllo.jpg"));

/** Εικόνα με σημάδια. marks: [αριθμός ή "", x, y, w, h] στα pixel της κομμένης εικόνας. */
function shot(name, widthMm, marks = [], ext = "png") {
  const [w, h] = size[name];
  const svg = marks
    .map(([n, x, y, mw, mh, at]) => {
      const r = 15;
      const cx = at === "up" ? x + mw / 2 : at === "right" ? x + mw + r + 4 : Math.max(r + 2, x - r - 4);
      const cy = at === "right" ? y + mh / 2 : at === "up" ? Math.max(r + 2, y - r - 4) : Math.min(h - r - 2, Math.max(r + 2, y + mh / 2));
      const circle = n === "" ? "" : `<circle cx="${cx}" cy="${cy}" r="${r}" class="dot"/><text x="${cx}" y="${cy + 6}" class="num">${n}</text>`;
      return `<rect x="${x}" y="${y}" width="${mw}" height="${mh}" rx="3" class="box"/>${circle}`;
    })
    .join("");
  return `<figure class="shot" style="width:${widthMm}mm"><img src="img/${name}.${ext}" alt=""><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${svg}</svg></figure>`;
}

const legend = (items) => `<ol class="legend">${items.map((t, i) => `<li><span>${i + 1}</span><p>${t}</p></li>`).join("")}</ol>`;

const page = (label, title, body, cls = "") =>
  `<section class="page ${cls}">${label ? `<p class="label">${label}</p>` : ""}<h2>${title}</h2>${body}<footer>Οδηγός ανακοινώσεων · ΠΜΣ Κοσμητολογία</footer></section>`;

const html = `<!doctype html>
<html lang="el"><head><meta charset="utf-8">
<title>Πώς ανεβάζω ανακοινώσεις στο site · ΠΜΣ Κοσμητολογία</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,300;7..72,400;7..72,500&family=Open+Sans:wght@400;600;700&display=block" rel="stylesheet">
<style>
@page { size: A4; margin: 0; }
:root { --night:#232A17; --ink:#1d2214; --muted:#5b6250; --green:#5F712A; --lime:#CFE38A; --tint:#F2F6E6; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "Open Sans", sans-serif; color: var(--ink); font-size: 11pt; line-height: 1.55; background: #fff; }
.page { width: 210mm; height: 297mm; padding: 20mm 20mm 18mm; position: relative; page-break-after: always; overflow: hidden; }
.page:last-child { page-break-after: auto; }
.label { font-size: 9.5pt; font-weight: 700; color: var(--green); margin-bottom: 3mm; }
h2 { font-family: "Literata", serif; font-weight: 400; font-size: 26pt; line-height: 1.12; margin-bottom: 6mm; color: var(--night); }
h3 { font-family: "Literata", serif; font-weight: 500; font-size: 14pt; margin: 7mm 0 2.5mm; color: var(--night); }
p { max-width: 150mm; }
p + p { margin-top: 2.5mm; }
.lead { font-size: 12.5pt; color: var(--ink); margin-bottom: 6mm; }
.muted { color: var(--muted); }
b, strong { font-weight: 700; }
.ui { font-weight: 700; white-space: nowrap; }
footer { position: absolute; left: 20mm; right: 20mm; bottom: 10mm; font-size: 8pt; color: var(--muted); display: flex; justify-content: space-between; }
footer::after { content: counter(page); }
body { counter-reset: page; } .page { counter-increment: page; }
.shot { position: relative; margin: 5mm 0 4mm; background: var(--tint); padding: 4mm; }
.shot img { display: block; width: 100%; box-shadow: 0 0.4mm 2mm rgba(35,42,23,.18); }
.shot svg { position: absolute; left: 4mm; top: 4mm; width: calc(100% - 8mm); height: calc(100% - 8mm); overflow: visible; }
.box { fill: none; stroke: #C2410C; stroke-width: 3; vector-effect: non-scaling-stroke; }
.dot { fill: #C2410C; }
.num { fill: #fff; font: 700 17px "Open Sans", sans-serif; text-anchor: middle; }
.legend { list-style: none; margin-top: 2mm; display: grid; gap: 2.5mm; }
.legend li { display: grid; grid-template-columns: 8mm 1fr; align-items: start; }
.legend li > span { width: 6.2mm; height: 6.2mm; border-radius: 50%; background: #C2410C; color: #fff; font-weight: 700; font-size: 9pt; display: grid; place-items: center; margin-top: .4mm; }
.row { display: grid; grid-template-columns: auto 1fr; gap: 8mm; align-items: start; }
.note { border-left: 1.2mm solid var(--lime); padding: 1mm 0 1mm 4mm; margin-top: 5mm; max-width: 150mm; }
/* Εξώφυλλο */
.cover { padding: 0; color: #fff; background: var(--night) url(img/exofyllo.jpg) center/cover; }
.cover .shade { position: absolute; inset: 0; background: rgba(20,24,12,.55); }
.cover .in { position: absolute; left: 20mm; right: 20mm; bottom: 26mm; }
.cover .kicker { font-weight: 600; color: var(--lime); font-size: 11pt; margin-bottom: 6mm; }
.cover h1 { font-family: "Literata", serif; font-weight: 300; font-size: 44pt; line-height: 1.05; max-width: 160mm; }
.cover .sub { margin-top: 8mm; font-size: 12.5pt; max-width: 130mm; color: rgba(255,255,255,.9); }
.cover footer { color: rgba(255,255,255,.75); }
.cover footer::after { content: ""; }
/* Με μια ματιά */
.steps { list-style: none; display: grid; gap: 5mm; margin-top: 9mm; }
.steps li { display: grid; grid-template-columns: 22mm 1fr; align-items: baseline; }
.steps .n { font-family: "Literata", serif; font-weight: 300; font-size: 40pt; line-height: 1; color: var(--green); }
.steps h3 { margin: 0 0 1mm; }
.address { margin-top: 2mm; background: var(--night); color: #fff; padding: 7mm 8mm; }
.address p { max-width: none; }
.address .big { font-family: "Literata", serif; font-size: 19pt; color: var(--lime); margin-top: 1.5mm; }
table { border-collapse: collapse; width: 100%; margin-top: 3mm; font-size: 10.5pt; }
td { padding: 2.2mm 3mm 2.2mm 0; vertical-align: top; border-bottom: 0.3mm solid #dfe4cf; }
td:first-child { font-weight: 700; white-space: nowrap; width: 46mm; }
.faq h3 { font-size: 12.5pt; margin-top: 5.5mm; }
</style></head><body>

<section class="page cover"><div class="shade"></div><div class="in">
  <p class="kicker">ΠΜΣ Κοσμητολογία · Οδηγός για τη Γραμματεία</p>
  <h1>Πώς ανεβάζω μια ανακοίνωση στο site</h1>
  <p class="sub">Τρία βήματα, με εικόνες.</p>
</div><footer>Δεκέμβριος 2026</footer></section>

${page("Πριν ξεκινήσετε", "Με μια ματιά", `
<p class="lead">Οι ανακοινώσεις γράφονται σε μια σελίδα που λέγεται <b>Studio</b>. Ό,τι δημοσιεύετε εκεί φαίνεται μόνο του στο site σε 1–2 λεπτά.</p>
<div class="address"><p>Η διεύθυνση του Studio (κρατήστε τη στα αγαπημένα)</p><p class="big">grammateia-pms.sanity.studio</p></div>
<h3>Την πρώτη φορά</h3>
<p>Θα σας έρθει <b>email πρόσκλησης από το Sanity</b> (κοιτάξτε και στα Ανεπιθύμητα). Πατήστε τον σύνδεσμο και μετά <span class="ui">Continue with Google</span>, ή <span class="ui">Continue with email</span> αν το email σας δεν είναι Google. Από εκεί και πέρα μένετε συνδεδεμένοι.</p>
<ol class="steps">
  <li><span class="n">1</span><div><h3>Νέα ανακοίνωση</h3><p>Στο κουτί <b>Κοσμητολογία</b>. Γράφω τίτλο.</p></div></li>
  <li><span class="n">2</span><div><h3>Κείμενο</h3><p>Και, αν χρειάζεται, PDF ή ημερομηνίες αιτήσεων.</p></div></li>
  <li><span class="n">3</span><div><h3>Publish</h3><p>Το μαύρο κουμπί κάτω δεξιά. Χωρίς αυτό δεν φαίνεται τίποτα στο site.</p></div></li>
</ol>
`)}

${page("Βήμα 1", "Νέα ανακοίνωση", `
${shot("arxikiBox", 78, [[1, 21, 52, 292, 33]])}
<p><b>(1)</b> Στην αρχική του Studio, στο κουτί <b>Κοσμητολογία</b>, πατήστε <span class="ui">Νέα ανακοίνωση</span>. Τα κουτιά των άλλων ΠΜΣ πηγαίνουν σε άλλα site· μην τα πατάτε.</p>
${shot("forma", 104, [[2, 177, 513, 590, 34], [3, 177, 663, 590, 34]])}
${legend(["", "<b>Τίτλος</b>: σύντομος, π.χ. «Αιτήσεις για το 2027–2028».", "<b>Ημερομηνία</b>: μπαίνει μόνη της η σημερινή."]).replace("<li><span>1</span><p></p></li>", "")}
<p class="note">Δεν υπάρχει «Αποθήκευση»: ό,τι γράφετε κρατιέται μόνο του ως πρόχειρο (<span class="ui">Draft</span>) μέχρι να πατήσετε Publish.</p>
`)}

${page("Βήμα 2", "Κείμενο, PDF, αιτήσεις", `
${shot("keimeno", 128, [[1, 26, 40, 75, 33], [2, 193, 40, 90, 33], [3, 391, 40, 95, 33]])}
${legend([
  "<span class='ui'>Έντονα</span> / <span class='ui'>Πλάγια</span>: επιλέξτε πρώτα τη λέξη με το ποντίκι.",
  "<span class='ui'>Κουκκίδες</span> / <span class='ui'>Αρίθμηση</span>: για λίστες, π.χ. δικαιολογητικά.",
  "<span class='ui'>Σύνδεσμος</span>: επιλέξτε τη λέξη, πατήστε το κουμπί και επικολλήστε ολόκληρη τη διεύθυνση (με https://).",
])}
${shot("pdf", 110, [[4, 446, 65, 70, 28]])}
<p><b>(4)</b> <b>PDF</b>: πατήστε <span class="ui">Upload</span> και διαλέξτε το αρχείο.</p>
<h3>Όταν ανοίγουν αιτήσεις</h3>
<p>Πιο κάτω στη φόρμα, πατήστε <b>▸ Ημερομηνίες αιτήσεων</b> και γράψτε <b>ακαδημαϊκό έτος</b> (π.χ. 2027–2028), <b>Από</b> και <b>Έως</b>. Η αρχική και η «Εισαγωγή» δείχνουν τότε μόνες τους τις ημερομηνίες και αν οι αιτήσεις είναι ανοιχτές.</p>
<p class="muted">Προαιρετικά υπάρχουν ακόμη η <b>Κατηγορία</b> (Ανακοίνωση, Αιτήσεις, Εκδήλωση, Έρευνα) και το <b>Να μένει πρώτη</b>, για ανακοίνωση που πρέπει να φαίνεται πάνω από τις άλλες.</p>
`)}

${page("Βήμα 3", "Publish", `
${shot("publish", 110, [[1, 368, 13, 78, 24]])}
<p><b>(1)</b> Πατήστε <span class="ui">Publish</span>. Το κίτρινο <span class="ui">Draft</span> πάνω αριστερά γίνεται πράσινο <span class="ui">Published</span>. Αν το κουμπί είναι γκρίζο, κάτι λείπει: κοιτάξτε για κόκκινο μήνυμα στη φόρμα.</p>
${shot("site", 140, [["", 476, 224, 299, 128]], "jpg")}
<p>Σε 1–2 λεπτά η ανακοίνωση φαίνεται στην αρχική (οι τρεις πιο πρόσφατες) και στη σελίδα <b>«Νέα &amp; Ανακοινώσεις»</b>. Αν δεν τη βλέπετε, ανανεώστε τη σελίδα με <b>F5</b>.</p>
`)}

${page("Αλλαγές", "Διόρθωση και διαγραφή", `
<p>Πατήστε <span class="ui">Περιεχόμενο</span> πάνω αριστερά (σε μικρή οθόνη πρώτα το ☰), μετά <b>Κοσμητολογία → Ανακοινώσεις</b>, και διαλέξτε την ανακοίνωση.</p>
${shot("lista", 120, [["", 12, 49, 325, 32], ["", 371, 90, 311, 200]])}
<div class="row">${shot("menouDiagrafi", 70, [[1, 192, 89, 168, 26], [2, 192, 165, 168, 25]])}
<div style="padding-top:5mm">
<p><b>Διόρθωση:</b> αλλάξτε ό,τι θέλετε και πατήστε ξανά <span class="ui">Publish</span>.</p>
${legend([
  "<span class='ui'>Discard changes</span>: ακυρώνει αλλαγές που δεν δημοσιεύτηκαν.",
  "<span class='ui'>Delete</span>: διαγραφή, μετά <span class='ui'>Delete document</span>. Δεν αναιρείται.",
])}
<p class="muted" style="margin-top:3mm">Τα δύο βρίσκονται στις τρεις τελείες δίπλα στο Publish.</p>
</div></div>
<table>
<tr><td>Publish / Published</td><td>Δημοσίευση / Δημοσιευμένο στο site</td></tr>
<tr><td>Draft</td><td>Πρόχειρο, δεν φαίνεται στο site</td></tr>
<tr><td>Saving… / Saved</td><td>Αποθηκεύεται / Αποθηκεύτηκε (μόνο του)</td></tr>
<tr><td>Upload</td><td>Ανέβασμα αρχείου</td></tr>
</table>
`)}

</body></html>`;

writeFileSync(path.join(DIR, "odigos.html"), html);

const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const out = path.join(DIR, "Odigos-anakoinoseon-Sanity.pdf");
execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--virtual-time-budget=15000",
  `--user-data-dir=${path.resolve("scratch/.chrome-pdf")}`,
  `--print-to-pdf=${out}`,
  "file:///" + path.join(DIR, "odigos.html").replace(/\\/g, "/"),
], { stdio: "inherit" });
console.log("PDF:", out);
