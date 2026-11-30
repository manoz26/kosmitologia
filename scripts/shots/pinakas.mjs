// Choice board: 2–3 screenshots side by side with big numbers 1, 2, 3 above
// them and an optional one-line caption under each number. Usage:
//   node scripts/shots/pinakas.mjs <out.jpg> "<title>" <img1> [caption1] -- <img2> [caption2] -- ...
// Each image is scaled to the same width (default 900px; WIDTH=… to change).
import sharp from "sharp";

const [out, title, ...rest] = process.argv.slice(2);
const groups = [[]];
for (const a of rest) { if (a === "--") groups.push([]); else groups[groups.length - 1].push(a); }
const items = groups.filter((g) => g.length).map(([file, caption = ""]) => ({ file, caption }));

const W = Number(process.env.WIDTH || 900);
const gap = 48, pad = 48, titleH = title ? 90 : 0, numH = 150;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const imgs = await Promise.all(items.map(async (it) => {
  const buf = await sharp(it.file).resize({ width: W }).png().toBuffer();
  const { height } = await sharp(buf).metadata();
  return { ...it, buf, height };
}));
const H = Math.max(...imgs.map((i) => i.height));
const width = pad * 2 + imgs.length * W + (imgs.length - 1) * gap;
const height = pad + titleH + numH + H + pad;

let svg = title ? `<text x="${pad}" y="${pad + 50}" font-family="Segoe UI, Arial" font-size="46" font-weight="700" fill="#1E293B">${esc(title)}</text>` : "";
const comps = [];
imgs.forEach((im, i) => {
  const x = pad + i * (W + gap);
  const y = pad + titleH;
  svg += `<text x="${x}" y="${y + 110}" font-family="Segoe UI, Arial" font-size="130" font-weight="800" fill="#E0241B">${i + 1}</text>`;
  if (im.caption) svg += `<text x="${x + 110}" y="${y + 92}" font-family="Segoe UI, Arial" font-size="34" font-weight="600" fill="#1E293B">${esc(im.caption)}</text>`;
  comps.push({ input: im.buf, left: x, top: y + numH });
});
comps.unshift({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${svg}</svg>`), left: 0, top: 0 });
await sharp({ create: { width, height, channels: 3, background: "#ffffff" } }).composite(comps).jpeg({ quality: 86 }).toFile(out);
console.log(out, width, height);
