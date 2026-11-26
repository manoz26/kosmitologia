import sharp from "sharp";
const [file, step = "1800"] = process.argv.slice(2);
const m = await sharp(file).metadata();
const s = Number(step);
for (let i = 0, y = 0; y < m.height; i++, y += s) {
  const h = Math.min(s, m.height - y);
  await sharp(file).extract({ left: 0, top: y, width: m.width, height: h }).jpeg({ quality: 75 }).toFile(file.replace(/\.jpg$/, `.part${i}.jpg`));
  console.log(file.replace(/\.jpg$/, `.part${i}.jpg`), y);
}
