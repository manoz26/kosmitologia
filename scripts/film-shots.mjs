#!/usr/bin/env node
/* ══════════════════════════════════════════════════════════════════════════
   film-shots.mjs: screenshots of the home hero at given scroll positions
   ──────────────────────────────────────────────────────────────────────────
   Headless Chrome over CDP (the preview pane is often hidden and freezes
   rAF, so its screenshots of the scroll film are unreliable). Positions are
   fractions of the hero's pinned scroll (0 = top, 1 = pin released); values
   above 1 keep scrolling past it (1.4 = 0.4 of a viewport further).

   Usage:
     node scripts/film-shots.mjs <outDir> <width> <height> <pos> [pos...]
   Env: BASE (default http://localhost:3000), DPR (default 1), TOUCH=1.
   ══════════════════════════════════════════════════════════════════════════ */

import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const [outDir, wArg, hArg, ...posArgs] = process.argv.slice(2);
const width = Number(wArg);
const height = Number(hArg);
const BASE = process.env.BASE || "http://localhost:3000";
const DPR = Number(process.env.DPR || 1);
const touch = process.env.TOUCH === "1";
const PORT = 9333 + Math.floor(Math.random() * 500);
mkdirSync(outDir, { recursive: true });

const chrome = spawn(
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  [
    "--headless=new",
    "--hide-scrollbars",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${path.resolve("scratch/.chrome-profile-" + PORT)}`,
    "--no-first-run",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    wsUrl = list.find((t) => t.type === "page")?.webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await sleep(200);
}
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
const listeners = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  } else if (msg.method) listeners.forEach((l) => l(msg));
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result
    .value;

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width,
  height,
  deviceScaleFactor: DPR,
  mobile: touch,
});
if (touch) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });

const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
await send("Page.navigate", { url: BASE + "/" });
await loaded;
await sleep(5000);
await evaluate(`document.documentElement.style.scrollBehavior='auto'`);

for (const a of posArgs) {
  const p = Number(a);
  const y = await evaluate(`(() => { const s = document.querySelector('main section, section');
    const end = s.offsetTop + s.offsetHeight - innerHeight;
    return Math.round(${p} <= 1 ? s.offsetTop + ${p} * (end - s.offsetTop) : end + (${p} - 1) * innerHeight); })()`);
  await evaluate(`window.scrollTo(0, ${y})`);
  await sleep(1400);
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 85 });
  const name = `p${a.replace(".", "_")}-${width}.jpg`;
  writeFileSync(path.join(outDir, name), Buffer.from(shot.data, "base64"));
  console.log("saved", name, "y", y);
}
ws.close();
chrome.kill();
