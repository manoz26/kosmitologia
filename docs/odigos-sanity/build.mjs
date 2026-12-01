// Οδηγός Sanity για τη Γραμματεία (PDF). Τρέχει από τη ρίζα του repo:
//   node docs/odigos-sanity/build.mjs
// 1. Κόβει τα screenshots του raw/ στο img/ (χωρίς την πάνω μπάρα του Sanity με τη φωτογραφία λογαριασμού).
// 2. Γράφει το odigos.html (σημάδια πάνω στις εικόνες ως SVG, άρα καθαρά στο PDF).
// 3. Τυπώνει με headless Chrome στο Odigos-anakoinoseon-Sanity.pdf.
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";

const DIR = path.resolve("docs/odigos-sanity");
const RAW = path.join(DIR, "raw");
const IMG = path.join(DIR, "img");
mkdirSync(IMG, { recursive: true });

// name: [πηγή, left, top, width, height]
const CROPS = {
  login: ["00-login.png", 0, 0, 288, 500],
  arxiki: ["01-arxiki.png", 0, 50, 800, 550],
  forma: ["03-forma-titlos.png", 0, 100, 800, 750],
  keimeno: ["04-keimeno.png", 157, 445, 643, 225],
  pdf: ["04-keimeno.png", 157, 840, 643, 110],
  syndesmos: ["05-syndesmos.png", 157, 590, 643, 220],
  katigoria: ["06-katigoria.png", 157, 250, 643, 410],
  aitiseis: ["07-aitiseis.png", 157, 200, 643, 568],
  publish: ["06-katigoria.png", 300, 950, 500, 50],
  menou: ["12-menou-perixomeno.png", 0, 115, 282, 100],
  lista: ["10-lista.png", 53, 100, 702, 300],
  chips: ["11-dimosieumeni.png", 157, 100, 643, 100],
  menouDiagrafi: ["08-menou.png", 420, 760, 380, 240],
  diagrafi: ["09-diagrafi.png", 0, 20, 640, 240],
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
.steps { list-style: none; display: grid; gap: 9mm; margin-top: 4mm; }
.steps li { display: grid; grid-template-columns: 22mm 1fr; align-items: baseline; }
.steps .n { font-family: "Literata", serif; font-weight: 300; font-size: 40pt; line-height: 1; color: var(--green); }
.steps h3 { margin: 0 0 1mm; }
.address { margin-top: 12mm; background: var(--night); color: #fff; padding: 7mm 8mm; }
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
  <p class="sub">Βήμα-βήμα, με εικόνες. Για όποιον δεν το έχει ξανακάνει.</p>
</div><footer>Δεκέμβριος 2026</footer></section>

${page("Με μια ματιά", "Τρία βήματα, πάντα τα ίδια", `
<p class="lead">Οι ανακοινώσεις του site γράφονται σε μια σελίδα που λέγεται <b>Studio</b>. Ό,τι δημοσιεύετε εκεί εμφανίζεται μόνο του στο site σε 1–2 λεπτά. Δεν χρειάζεται να ειδοποιήσετε κανέναν.</p>
<ol class="steps">
  <li><span class="n">1</span><div><h3>Πατάω «Νέα ανακοίνωση»</h3><p>Στο κουτί <b>Κοσμητολογία</b>, στην αρχική σελίδα του Studio.</p></div></li>
  <li><span class="n">2</span><div><h3>Γράφω τίτλο και κείμενο</h3><p>Η ημερομηνία μπαίνει μόνη της. Αν υπάρχει PDF, το ανεβάζω.</p></div></li>
  <li><span class="n">3</span><div><h3>Πατάω «Publish»</h3><p>Το μαύρο κουμπί κάτω δεξιά. Χωρίς αυτό, η ανακοίνωση δεν φαίνεται στο site.</p></div></li>
</ol>
<div class="address"><p>Η διεύθυνση του Studio</p><p class="big">grammateia-pms.sanity.studio</p><p class="muted" style="color:rgba(255,255,255,.75);margin-top:2mm">Αποθηκεύστε τη στα αγαπημένα του browser.</p></div>
`)}

${page("Βήμα 1 · Μόνο την πρώτη φορά", "Σύνδεση", `
<div class="row">${shot("login", 62, [[1, 54, 190, 179, 26], [2, 54, 259, 179, 26]])}
<div style="padding-top:6mm">
<p>Θα σας έρθει ένα <b>email πρόσκλησης από το Sanity</b> (sanity.io). Πατήστε τον σύνδεσμο που έχει μέσα.</p>
<p>Θα ανοίξει η σελίδα σύνδεσης της εικόνας. Διαλέξτε <b>έναν</b> τρόπο:</p>
${legend([
  "<span class='ui'>Continue with Google</span>: αν το email σας είναι Gmail ή λογαριασμός Google. Ο πιο εύκολος τρόπος.",
  "<span class='ui'>Continue with email</span>: για κάθε άλλο email. Θα σας ζητηθεί να φτιάξετε κωδικό.",
])}
<p class="note">Από εκεί και πέρα ανοίγετε απλώς τη διεύθυνση <b>grammateia-pms.sanity.studio</b>. Συνήθως μένετε συνδεδεμένοι και δεν σας ξαναζητά τίποτα.</p>
</div></div>
<p class="muted" style="margin-top:6mm">Αν δεν βρίσκετε το email της πρόσκλησης, κοιτάξτε και στα «Ανεπιθύμητα» (Spam).</p>
`)}

${page("Βήμα 2", "Η αρχική του Studio", `
<p>Κάθε φορά που ανοίγετε το Studio, βλέπετε αυτή τη σελίδα. Έχει ένα κουτί για κάθε ΠΜΣ, γιατί το Studio το μοιράζονται τρία μεταπτυχιακά.</p>
${shot("arxiki", 150, [["", 53, 346, 334, 147], [1, 74, 398, 292, 33]])}
${legend([
  "Στο κουτί <b>Κοσμητολογία</b> πατήστε <span class='ui'>Νέα ανακοίνωση</span>. Ανοίγει μια κενή ανακοίνωση, έτοιμη για Κοσμητολογία.",
])}
<p class="note">Μην πατάτε τα κουμπιά των άλλων δύο κουτιών: εκείνες οι ανακοινώσεις πηγαίνουν σε άλλα site. Το <span class="ui">Νέο έγγραφο</span> δεν χρειάζεται: τα έγγραφα δεν φαίνονται στο site της Κοσμητολογίας.</p>
<p class="muted" style="margin-top:4mm">Σε μεγάλη οθόνη τα τρία κουτιά φαίνονται το ένα δίπλα στο άλλο. Είναι τα ίδια.</p>
`)}

${page("Βήμα 3", "Τίτλος και ημερομηνία", `
${shot("forma", 128, [[1, 178, 388, 589, 32], [2, 177, 513, 590, 34], [3, 177, 663, 590, 34], [4, 271, 12, 68, 24, "right"]])}
<div>
${legend([
  "<b>ΠΜΣ</b>: είναι ήδη επιλεγμένη η <b>Κοσμητολογία</b>. Αφήστε την έτσι.",
  "<b>Τίτλος</b>: σύντομος και καθαρός, π.χ. «Αιτήσεις για το 2027–2028».",
  "<b>Ημερομηνία</b>: μπαίνει μόνη της η σημερινή. Αλλάξτε την μόνο αν χρειάζεται. Πατώντας το ημερολόγιο δεξιά διαλέγετε μέρα.",
  "Το κίτρινο <span class='ui'>Draft</span> σημαίνει <b>πρόχειρο</b>: ό,τι γράφετε αποθηκεύεται μόνο του, αλλά δεν φαίνεται ακόμη στο site.",
])}
<p class="note">Δεν υπάρχει κουμπί «Αποθήκευση». Το Studio αποθηκεύει μόνο του καθώς γράφετε (κάτω αριστερά γράφει <span class="ui">Saving…</span> και μετά <span class="ui">Saved</span>).</p>
</div>
`)}

${page("Βήμα 4", "Το κείμενο", `
<p>Γράψτε το κείμενο όπως σε ένα email. Για να κάνετε μια λέξη έντονη ή σύνδεσμο, <b>επιλέξτε την πρώτα με το ποντίκι</b> και μετά πατήστε το κουμπί.</p>
${shot("keimeno", 140, [[1, 26, 40, 75, 33], [2, 193, 40, 90, 33], [3, 391, 40, 95, 33]])}
${legend([
  "<span class='ui'>Έντονα</span> και <span class='ui'>Πλάγια</span>: για λέξεις που πρέπει να ξεχωρίζουν.",
  "<span class='ui'>Κουκκίδες</span> και <span class='ui'>Αρίθμηση</span>: για λίστες (π.χ. δικαιολογητικά). Πατήστε το κουμπί και γράψτε· με Enter πάτε στο επόμενο σημείο, με δύο Enter βγαίνετε από τη λίστα.",
  "<span class='ui'>Σύνδεσμος</span>: για παραπομπή σε άλλη σελίδα ή σε email (δείτε από κάτω).",
])}
${shot("syndesmos", 125, [["", 142, 30, 58, 25], [1, 16, 166, 598, 33]])}
<p>Μετά το <span class="ui">Σύνδεσμος</span> ανοίγει αυτό το κουτί. <span class="legend-inline"><b>(1)</b></span> Επικολλήστε <b>ολόκληρη</b> τη διεύθυνση, μαζί με το <b>https://</b> (ή γράψτε <b>mailto:</b> και το email). Κλείστε το κουτί με το × πάνω δεξιά.</p>
`)}

${page("Βήμα 5 · Προαιρετικά", "Συνημμένο PDF, κατηγορία, «πρώτη»", `
<h3>Συνημμένο PDF</h3>
${shot("pdf", 130, [[1, 446, 65, 70, 28]])}
<p><b>(1)</b> Πατήστε <span class="ui">Upload</span> και διαλέξτε το αρχείο από τον υπολογιστή. Μπορείτε και να το σύρετε μέσα στο κουτί. Μόνο αρχεία PDF. Στο site θα φαίνεται ως «Συνημμένο αρχείο».</p>
${shot("katigoria", 130, [[1, 20, 15, 590, 91], [2, 20, 242, 590, 43]])}
${legend([
  "<b>Να μένει πρώτη</b>: ανάψτε το διακοπτάκι αν η ανακοίνωση πρέπει να φαίνεται πάνω από τις άλλες (π.χ. η προκήρυξη). Σβήστε το όταν δεν χρειάζεται πια.",
  "<b>Κατηγορία</b>: Ανακοίνωση, Αιτήσεις, Εκδήλωση ή Έρευνα. Γράφεται μικρή πάνω από τον τίτλο. Αν δεν διαλέξετε, γράφεται «Ανακοίνωση».",
])}
`)}

${page("Βήμα 6 · Μόνο όταν ανοίγουν αιτήσεις", "Ημερομηνίες αιτήσεων", `
<p>Στην ανακοίνωση της πρόσκλησης, πατήστε το <b>▸ Ημερομηνίες αιτήσεων</b> για να ανοίξει, και συμπληρώστε:</p>
${shot("aitiseis", 112, [[1, 33, 124, 577, 34], [2, 33, 403, 577, 34], [3, 33, 531, 577, 34]])}
<div>
${legend([
  "<b>Ακαδημαϊκό έτος</b>, π.χ. 2027–2028. Το «Κύκλος» από κάτω μόνο αν είναι δεύτερη πρόσκληση (π.χ. β΄ κύκλος).",
  "<b>Από</b>: η πρώτη μέρα των αιτήσεων.",
  "<b>Έως</b>: η τελευταία μέρα. Μετράει ολόκληρη.",
])}
<p class="note">Με αυτά, η αρχική σελίδα και η σελίδα «Εισαγωγή» δείχνουν <b>μόνες τους</b> τις ημερομηνίες και γράφουν αν οι αιτήσεις είναι <b>ανοιχτές</b> ή <b>έκλεισαν</b>. Δεν αλλάζετε τίποτε άλλο στο site.</p>
<p class="muted" style="margin-top:4mm">Αν λείπει κάτι από τα τρία, το Studio δείχνει κόκκινο μήνυμα και δεν αφήνει το Publish μέχρι να το συμπληρώσετε.</p>
</div>
`)}

${page("Βήμα 7", "Publish: η ανακοίνωση βγαίνει στο site", `
${shot("publish", 120, [[1, 368, 13, 78, 24]])}
<p><b>(1)</b> Όταν όλα είναι έτοιμα, πατήστε το μαύρο κουμπί <span class="ui">Publish</span> κάτω δεξιά. Το κίτρινο <span class="ui">Draft</span> πάνω αριστερά γίνεται πράσινο <span class="ui">Published</span>.</p>
<h3>Σε 1–2 λεπτά, στο site</h3>
${shot("site", 150, [["", 476, 224, 299, 128]], "jpg")}
<p>Η ανακοίνωση εμφανίζεται στην αρχική σελίδα (οι τρεις πιο πρόσφατες) και στη σελίδα <b>«Νέα &amp; Ανακοινώσεις»</b> (όλες). Αν δεν τη βλέπετε, περιμένετε λίγο και ανανεώστε τη σελίδα (πλήκτρο <b>F5</b>).</p>
`)}

${page("Αλλαγή", "Διόρθωση μιας ανακοίνωσης", `
<p>Για να βρείτε μια ανακοίνωση που έχει ήδη δημοσιευτεί:</p>
<div class="row">${shot("menou", 70, [[1, 9, 30, 263, 32]])}
<div style="padding-top:4mm">${legend([
  "Πατήστε <span class='ui'>Περιεχόμενο</span> πάνω αριστερά. Σε μικρή οθόνη πατήστε πρώτα το ☰ για να εμφανιστεί.",
])}</div></div>
${shot("lista", 140, [[2, 12, 49, 325, 32], [3, 371, 90, 311, 200]])}
${legend([
  "",
  "Πατήστε <b>Κοσμητολογία</b> και μετά <span class='ui'>Ανακοινώσεις</span>.",
  "Πατήστε την ανακοίνωση που θέλετε. Ανοίγει δεξιά, όπως όταν τη γράψατε.",
]).replace("<li><span>1</span><p></p></li>", "")}
<p style="margin-top:4mm">Κάντε τη διόρθωση και πατήστε ξανά <span class="ui">Publish</span>. Μέχρι να πατήσετε Publish, το site δείχνει την παλιά εκδοχή.</p>
<p class="note">Μετανιώσατε μια αλλαγή πριν το Publish; Στο μενού με τις τρεις τελείες δίπλα στο Publish (επόμενη σελίδα) πατήστε <span class="ui">Discard changes</span>: η ανακοίνωση γυρίζει όπως ήταν.</p>
`)}

${page("Αλλαγή", "Διαγραφή μιας ανακοίνωσης", `
<p>Ανοίξτε την ανακοίνωση (όπως στην προηγούμενη σελίδα) και πατήστε τις <b>τρεις τελείες</b> δίπλα στο Publish.</p>
<div class="row">${shot("menouDiagrafi", 76, [[1, 192, 165, 168, 25], ["", 192, 89, 168, 26]])}
<div style="padding-top:6mm">${legend([
  "Πατήστε <span class='ui'>Delete</span> (κόκκινο, τελευταίο).",
])}<p class="muted" style="margin-top:3mm">Το <span class="ui">Discard changes</span> από πάνω ακυρώνει μόνο τις αλλαγές που δεν έχουν δημοσιευτεί.</p></div></div>
${shot("diagrafi", 120, [[2, 493, 188, 123, 25, "up"]])}
${legend(["", "Το Studio ρωτά αν είστε σίγουροι. Πατήστε <span class='ui'>Delete document</span>. Σε 1–2 λεπτά η ανακοίνωση φεύγει και από το site."]).replace("<li><span>1</span><p></p></li>", "")}
<p class="note">Η διαγραφή δεν αναιρείται. Αν μια ανακοίνωση απλώς έχει παλιώσει, μπορείτε να την αφήσετε: οι νεότερες φαίνονται πάντα πρώτες.</p>
`)}

${page("Χρήσιμα", "Τα αγγλικά του Studio", `
<p>Μερικά κουμπιά του Studio είναι στα αγγλικά. Τι σημαίνουν:</p>
<table>
<tr><td>Publish</td><td>Δημοσίευση στο site.</td></tr>
<tr><td>Draft</td><td>Πρόχειρο. Αποθηκεύεται, αλλά δεν φαίνεται στο site.</td></tr>
<tr><td>Published</td><td>Δημοσιευμένο. Φαίνεται στο site.</td></tr>
<tr><td>Saving… / Saved</td><td>Αποθηκεύεται / Αποθηκεύτηκε (μόνο του).</td></tr>
<tr><td>Discard changes</td><td>Ακύρωση των αλλαγών που δεν δημοσιεύτηκαν.</td></tr>
<tr><td>Delete</td><td>Διαγραφή.</td></tr>
<tr><td>Upload</td><td>Ανέβασμα αρχείου από τον υπολογιστή.</td></tr>
<tr><td>Drag or paste file here</td><td>Σύρετε το αρχείο εδώ.</td></tr>
<tr><td>Search list</td><td>Αναζήτηση στη λίστα.</td></tr>
<tr><td>Empty</td><td>Κενό (δεν έχει γραφτεί τίποτα ακόμα).</td></tr>
</table>
<div class="faq">
<h3>Πάτησα Publish, αλλά δεν τη βλέπω στο site.</h3>
<p>Περιμένετε 2 λεπτά και πατήστε F5. Αν πάλι δεν φαίνεται, ελέγξτε ότι πάνω αριστερά γράφει πράσινο <span class="ui">Published</span> και ότι στο «ΠΜΣ» είναι επιλεγμένη η Κοσμητολογία.</p>
<h3>Το Publish είναι γκρίζο και δεν πατιέται.</h3>
<p>Κάτι λείπει (συνήθως ο τίτλος ή μία από τις ημερομηνίες αιτήσεων). Κοιτάξτε για κόκκινο μήνυμα στη φόρμα.</p>
<h3>Έγραψα κάτι λάθος και το δημοσίευσα.</h3>
<p>Διορθώστε το και πατήστε ξανά Publish. Το site ενημερώνεται σε 1–2 λεπτά.</p>
<h3>Κατά λάθος έγραψα στο κουτί άλλου ΠΜΣ.</h3>
<p>Στο πεδίο «ΠΜΣ» διαλέξτε Κοσμητολογία και πατήστε Publish.</p>
</div>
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
