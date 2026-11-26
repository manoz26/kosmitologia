import sharp from "sharp";
const [out, ...files] = process.argv.slice(2);
const metas = await Promise.all(files.map((f) => sharp(f).metadata()));
const H = Math.max(...metas.map((m) => m.height));
const gap = 20; let x = 0; const comps = [];
for (let i = 0; i < files.length; i++) { comps.push({ input: files[i], left: x, top: 0 }); x += metas[i].width + gap; }
await sharp({ create: { width: x - gap, height: H, channels: 3, background: "#888" } }).composite(comps).jpeg({ quality: 78 }).toFile(out);
console.log(out);
