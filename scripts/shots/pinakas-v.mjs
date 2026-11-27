// Like pinakas.mjs, but stacks the options vertically (for wide, short
// crops): a big red number and caption on the left of each image. Usage:
//   node scripts/shots/pinakas-v.mjs <out.jpg> "<title>" <img1> [caption1] -- <img2> [caption2] -- ...
// Each image is scaled to the same width (default 1440px; WIDTH=… to change).
import sharp from "sharp";

const [out, title, ...rest] = process.argv.slice(2);
const groups = [[]];
for (const a of rest) {
  if (a === "--") groups.push([]);
  else groups[groups.length - 1].push(a);
}
const items = groups.filter((g) => g.length).map(([file, caption = ""]) => ({ file, caption }));

const W = Number(process.env.WIDTH || 1440);
const gap = 40, pad = 48, titleH = title ? 100 : 0, side = 300;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const imgs = await Promise.all(items.map(async (it) => {
  const buf = await sharp(it.file).resize({ width: W }).png().toBuffer();
  const { height } = await sharp(buf).metadata();
  return { ...it, buf, height };
}));
const width = pad * 2 + side + W;
const height = pad + titleH + imgs.reduce((h, i) => h + i.height, 0) + gap * (imgs.length - 1) + pad;

let svg = title ? `<text x="${pad}" y="${pad + 56}" font-family="Segoe UI, Arial" font-size="52" font-weight="700" fill="#1E293B">${esc(title)}</text>` : "";
const comps = [];
let y = pad + titleH;
imgs.forEach((im, i) => {
  svg += `<text x="${pad}" y="${y + 130}" font-family="Segoe UI, Arial" font-size="150" font-weight="800" fill="#E0241B">${i + 1}</text>`;
  const words = im.caption.split(" "); const lines = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > 12) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }
  if (cur.trim()) lines.push(cur.trim());
  lines.forEach((l, j) => { svg += `<text x="${pad}" y="${y + 200 + j * 44}" font-family="Segoe UI, Arial" font-size="38" font-weight="600" fill="#1E293B">${esc(l)}</text>`; });
  comps.push({ input: im.buf, left: pad + side, top: y });
  y += im.height + gap;
});
comps.unshift({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${svg}</svg>`), left: 0, top: 0 });
await sharp({ create: { width, height, channels: 3, background: "#ffffff" } }).composite(comps).jpeg({ quality: 86 }).toFile(out);
console.log(out, width, height);
