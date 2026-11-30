// «Πριν / μετά» board for one page: before and after, phone and desktop,
// with big labels. Usage:
//   node scripts/shots/prin-meta.mjs <out.jpg> "<title>" <prin-390> <meta-390> <prin-1440> <meta-1440>
import sharp from "sharp";

const [out, title, p390, m390, p1440, m1440] = process.argv.slice(2);
const PHONE = 390, DESK = 720, gap = 36, pad = 40, head = 150;
const load = async (f, w) => {
  const buf = await sharp(f).resize({ width: w }).jpeg({ quality: 80 }).toBuffer();
  return { buf, h: (await sharp(buf).metadata()).height, w };
};
const cols = [await load(p390, PHONE), await load(m390, PHONE), await load(p1440, DESK), await load(m1440, DESK)];
const labels = ["ΠΡΙΝ · κινητό", "ΜΕΤΑ · κινητό", "ΠΡΙΝ · υπολογιστής", "ΜΕΤΑ · υπολογιστής"];
const width = pad * 2 + cols.reduce((s, c) => s + c.w, 0) + gap * 3;
const height = pad + head + Math.max(...cols.map((c) => c.h)) + pad;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let svg = `<text x="${pad}" y="${pad + 50}" font-family="Segoe UI, Arial" font-size="52" font-weight="700" fill="#1E293B">${esc(title)}</text>`;
const comps = [];
let x = pad;
cols.forEach((c, i) => {
  const after = i % 2 === 1;
  svg += `<text x="${x}" y="${pad + 122}" font-family="Segoe UI, Arial" font-size="34" font-weight="700" fill="${after ? "#3E7A1E" : "#B42318"}">${labels[i]}</text>`;
  comps.push({ input: c.buf, left: x, top: pad + head });
  x += c.w + gap;
});
comps.unshift({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${pad + head}">${svg}</svg>`), left: 0, top: 0 });
await sharp({ create: { width, height, channels: 3, background: "#ffffff" } }).composite(comps).jpeg({ quality: 80 }).toFile(out);
console.log(out, width, height);
