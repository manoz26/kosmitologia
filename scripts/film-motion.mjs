#!/usr/bin/env node
/* ══════════════════════════════════════════════════════════════════════════
   film-motion.mjs: how much does each frame move?
   ──────────────────────────────────────────────────────────────────────────
   Reads a frame sequence (a folder of .webp/.png/.jpg, or an .mp4 whose
   frames are pulled out with ffmpeg), shrinks every frame to 64×36 grey and
   measures the mean absolute difference from the previous frame. A scroll
   film feels smooth only when that number is roughly the same everywhere:
   the same scroll distance then gives the same amount of motion.

   Writes <out>.csv (frame, motion) and <out>.svg/.png (a chart with the
   median and red bands where a frame moves more than 2× the median).

   Usage:
     node scripts/film-motion.mjs <folder|video.mp4> <out-basename> ["Title"]
   Example:
     node scripts/film-motion.mjs public/hero-film scratch/film/prin "Σήμερα"

   Also importable: motionOf(input) → { files, motion: number[] }.
   ══════════════════════════════════════════════════════════════════════════ */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const W = 64;
const H = 36;

/** Sorted frame files of a folder (poster.* is not a frame). */
export function framesIn(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(webp|png|jpe?g)$/i.test(f) && !/^poster\./i.test(f))
    .sort()
    .map((f) => path.join(dir, f));
}

/** Extract every frame of a video to a temp folder (png). */
export function extractVideo(video, fps) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "film-"));
  const vf = fps ? ["-vf", `fps=${fps}`] : [];
  execFileSync("ffmpeg", ["-v", "error", "-i", video, ...vf, path.join(dir, "f_%04d.png")]);
  return dir;
}

export async function greyOf(file) {
  return sharp(file).resize(W, H, { fit: "fill" }).greyscale().raw().toBuffer();
}

export async function motionOf(input) {
  const dir = fs.statSync(input).isDirectory() ? input : extractVideo(input);
  const files = framesIn(dir);
  const motion = [0];
  let prev = await greyOf(files[0]);
  for (let i = 1; i < files.length; i++) {
    const cur = await greyOf(files[i]);
    let sum = 0;
    for (let k = 0; k < cur.length; k++) sum += Math.abs(cur[k] - prev[k]);
    motion.push(sum / cur.length);
    prev = cur;
  }
  return { files, motion };
}

export const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/** Spread of the motion curve: max / median and the coefficient of variation. */
export function stats(motion) {
  const m = motion.slice(1);
  const med = median(m);
  const mean = m.reduce((a, b) => a + b, 0) / m.length;
  const sd = Math.sqrt(m.reduce((a, b) => a + (b - mean) ** 2, 0) / m.length);
  const peaks = m.filter((v) => v > 2 * med).length;
  return { median: med, mean, max: Math.max(...m), cv: sd / mean, peaks };
}

/** Chart as an SVG string (same style as the Step 0 boards). */
export function chartSvg(motion, title, yMax) {
  const m = motion;
  const { median: med, max, cv, peaks } = stats(m);
  const top = yMax ?? Math.max(max, 2.2 * med) * 1.08;
  const PW = 1500;
  const PH = 380;
  const L = 70;
  const T = 120;
  const x = (i) => L + (i / (m.length - 1)) * PW;
  const y = (v) => T + PH - (Math.min(v, top) / top) * PH;
  const bands = [];
  for (let i = 1; i < m.length; i++) {
    if (m[i] > 2 * med) {
      let j = i;
      while (j + 1 < m.length && m[j + 1] > 2 * med) j++;
      bands.push(
        `<rect x="${x(i - 0.5)}" y="${T}" width="${x(j + 0.5) - x(i - 0.5)}" height="${PH}" fill="#c0392b" opacity="0.16"/>`,
      );
      i = j;
    }
  }
  const pts = m.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ticks = [];
  for (let i = 0; i < m.length; i += m.length > 80 ? 10 : 5)
    ticks.push(
      `<text x="${x(i)}" y="${T + PH + 30}" font-size="18" fill="#555" text-anchor="middle">${i}</text>`,
    );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="600" viewBox="0 0 1640 600">
<rect width="1640" height="600" fill="#fbfaf7"/>
<text x="${L}" y="60" font-family="Georgia, serif" font-size="40" fill="#1a1a1a">${title}</text>
<text x="${L}" y="96" font-family="Segoe UI, sans-serif" font-size="20" fill="#555">Κίνηση ανά καρέ (64×36, γκρι). Διάμεσος ${med.toFixed(2)} · μέγιστο ${max.toFixed(1)} (${(max / med).toFixed(1)}× ο διάμεσος) · καρέ πάνω από 2×: ${peaks} · ανομοιομορφία ${(cv * 100).toFixed(0)}%</text>
${bands.join("\n")}
<line x1="${L}" x2="${L + PW}" y1="${y(med)}" y2="${y(med)}" stroke="#6b7d3a" stroke-width="2" stroke-dasharray="8 6"/>
<line x1="${L}" x2="${L + PW}" y1="${y(2 * med)}" y2="${y(2 * med)}" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="3 5" opacity="0.7"/>
<text x="${L + PW}" y="${y(med) - 8}" font-family="Segoe UI, sans-serif" font-size="17" fill="#6b7d3a" text-anchor="end">διάμεσος</text>
<text x="${L + PW}" y="${y(2 * med) - 8}" font-family="Segoe UI, sans-serif" font-size="17" fill="#c0392b" text-anchor="end">2× διάμεσος</text>
<polyline points="${pts}" fill="none" stroke="#1a1a1a" stroke-width="3" stroke-linejoin="round"/>
<line x1="${L}" x2="${L + PW}" y1="${T + PH}" y2="${T + PH}" stroke="#999"/>
<g font-family="Segoe UI, sans-serif">${ticks.join("")}</g>
<text x="${L + PW / 2}" y="${T + PH + 62}" font-family="Segoe UI, sans-serif" font-size="18" fill="#555" text-anchor="middle">καρέ</text>
</svg>`;
}

export async function writeReport(motion, out, title, yMax) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(
    `${out}.csv`,
    "frame,motion\n" + motion.map((v, i) => `${i},${v.toFixed(3)}`).join("\n") + "\n",
  );
  const svg = chartSvg(motion, title, yMax);
  fs.writeFileSync(`${out}.svg`, svg);
  await sharp(Buffer.from(svg)).png().toFile(`${out}.png`);
}

/* ── CLI ── */
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, out, title = path.basename(input)] = process.argv.slice(2);
  if (!input || !out) {
    console.error("Usage: node scripts/film-motion.mjs <folder|video> <out-basename> [title]");
    process.exit(1);
  }
  const { motion } = await motionOf(input);
  await writeReport(motion, out, title);
  const s = stats(motion);
  console.log(
    `${motion.length} frames · median ${s.median.toFixed(2)} · max ${s.max.toFixed(1)} (${(s.max / s.median).toFixed(1)}×) · >2× median: ${s.peaks} · cv ${(s.cv * 100).toFixed(0)}%`,
  );
  console.log(motion.map((v, i) => `${i}:${v.toFixed(1)}`).join(" "));
}
