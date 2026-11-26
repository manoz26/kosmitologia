// Φωτογραφίες του site: από τα πρωτότυπα του _source/fotografies/ στις έτοιμες του public/photos/.
// Τρέχει με: npm run photos
//
// Το _source/ δεν μπαίνει στο git (εκεί μένουν τα πρωτότυπα). Μπαίνουν μόνο τα αποτελέσματα του
// public/photos/. Για κάθε πρωτότυπο:
//   • περιστροφή κατά EXIF (ώστε να μη «γυρίζουν» οι φωτογραφίες κινητού),
//   • αφαίρεση ΟΛΩΝ των metadata (τοποθεσία, μηχανή, ημερομηνία): το sharp δεν τα γράφει
//     στην έξοδο αν δεν του ζητηθεί withMetadata(),
//   • μεγάλη πλευρά έως 2560px (πορτρέτα έως 800px), ποτέ μεγέθυνση, JPEG ποιότητα 80.
// Τα μικρότερα μεγέθη και τα AVIF/WebP τα βγάζει το next/image.
//
// Όνομα πρωτοτύπου: NN-onoma.jpg, όπου NN το νούμερο του πίνακα (docs/fotografies-arithmoi.md).
// Όνομα εξόδου: onoma.jpg (χωρίς το νούμερο). Αυτό το όνομα χρησιμοποιεί το src/data/photos.ts.
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";

const SRC = "_source/fotografies";
const OUT = "public/photos";

const jobs = [
  { dir: SRC, out: OUT, max: 2560 },
  { dir: `${SRC}/didaskontes`, out: `${OUT}/didaskontes`, max: 800 },
];

if (!existsSync(SRC)) {
  console.error(`Λείπει το ${SRC}/. Τα πρωτότυπα δεν είναι στο git: βλ. docs/fotografies-arithmoi.md.`);
  process.exit(1);
}

let total = 0;
for (const { dir, out, max } of jobs) {
  if (!existsSync(dir)) continue;
  mkdirSync(out, { recursive: true });
  const files = readdirSync(dir).filter((f) => /^\d+-.+\.(jpe?g|png|webp)$/i.test(f));
  for (const file of files) {
    const key = file.replace(/^\d+-/, "").replace(/\.[^.]+$/, "");
    const dest = `${out}/${key}.jpg`;
    const { width, height } = await sharp(`${dir}/${file}`)
      .rotate()
      .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(dest);
    const kb = Math.round(statSync(dest).size / 1024);
    total += kb;
    console.log(`✓ ${dest.padEnd(42)} ${String(width).padStart(4)}×${String(height).padEnd(4)} ${kb} KB`);
  }
}
console.log(`Σύνολο: ${total} KB`);
