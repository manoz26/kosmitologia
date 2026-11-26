#!/usr/bin/env node
/* ══════════════════════════════════════════════════════════════════════════
   film-retime.mjs: same footage, equal motion per frame
   ──────────────────────────────────────────────────────────────────────────
   Takes a DENSE frame sequence (the source video interpolated to many more
   frames than the film needs, e.g. with ffmpeg minterpolate=fps=96) and
   picks N output frames so that every step between two output frames holds
   the same amount of motion. Still and frozen stretches lose frames, fast
   "whip" stretches gain the interpolated in-betweens. A position that falls
   between two dense frames is a crossfade of the two.

   Usage:
     node scripts/film-retime.mjs <dense-folder> <out-folder> [N=120] [width=1280]
   Then measure the result:
     node scripts/film-motion.mjs <out-folder> scratch/film/meta "Μετά"
   ══════════════════════════════════════════════════════════════════════════ */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { framesIn, motionOf } from "./film-motion.mjs";

const [dense, out, nArg = "120", wArg = "1280"] = process.argv.slice(2);
if (!dense || !out) {
  console.error("Usage: node scripts/film-retime.mjs <dense-folder> <out-folder> [N] [width]");
  process.exit(1);
}
const N = Number(nArg);
const width = Number(wArg);

const { files, motion } = await motionOf(dense);
/* Cumulative motion: cum[i] = motion travelled from frame 0 to frame i. */
const cum = [0];
for (let i = 1; i < motion.length; i++) cum.push(cum[i - 1] + motion[i]);
const total = cum[cum.length - 1];

/* For each output frame, the fractional dense position at k/(N-1) of the
   total motion. */
const positions = [];
let j = 0;
for (let k = 0; k < N; k++) {
  const t = (k / (N - 1)) * total;
  while (j < cum.length - 2 && cum[j + 1] < t) j++;
  const span = cum[j + 1] - cum[j];
  positions.push(j + (span > 0 ? Math.min(1, Math.max(0, (t - cum[j]) / span)) : 0));
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (let k = 0; k < N; k++) {
  const p = positions[k];
  const lo = Math.floor(p);
  const a = p - lo;
  const name = path.join(out, `f_${String(k).padStart(3, "0")}.webp`);
  let img;
  if (a < 0.04 || lo + 1 >= files.length) {
    img = sharp(files[Math.min(files.length - 1, Math.round(p))]);
  } else if (a > 0.96) {
    img = sharp(files[lo + 1]);
  } else {
    /* Crossfade lo → lo+1 by `a`. */
    const [A, B] = await Promise.all([
      sharp(files[lo]).raw().toBuffer({ resolveWithObject: true }),
      sharp(files[lo + 1]).raw().toBuffer(),
    ]);
    const mix = Buffer.alloc(A.data.length);
    for (let i = 0; i < mix.length; i++) mix[i] = Math.round(A.data[i] * (1 - a) + B[i] * a);
    img = sharp(mix, { raw: A.info });
  }
  await img.resize({ width }).webp({ quality: 75, effort: 6 }).toFile(name);
}

fs.writeFileSync(
  path.join(out, "positions.json"),
  JSON.stringify({ source: dense, total, positions: positions.map((p) => +p.toFixed(3)) }, null, 1),
);
console.log(`${N} frames → ${out} (dense ${files.length}, total motion ${total.toFixed(0)})`);
console.log(
  "source frame (of 240) at every 10th output:",
  positions.filter((_, k) => k % 10 === 0).map((p) => ((p * 240) / files.length).toFixed(0)).join(" "),
);
