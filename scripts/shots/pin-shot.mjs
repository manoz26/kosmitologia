// Screenshots of a pinned (sticky) scroll section at chosen points of its
// scroll, as a visitor sees the screen there. Usage:
//   node scripts/shots/pin-shot.mjs <width> <path> <selector> <out-prefix> <frac> [frac...]
// frac 0…1 = how far through the section's pinned scroll. Saves
// <out-prefix>-<frac>.jpg. BASE=http://localhost:3000 for the dev server
// (default 3010). REDUCED=0 turns reduced motion off (default on).
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";

const [widthArg, p, sel, prefix, ...fracs] = process.argv.slice(2);
const width = Number(widthArg);
const mobile = width < 600;
const height = Number(process.env.HEIGHT || (mobile ? 844 : 900));
const BASE = process.env.BASE || "http://localhost:3010";
const PORT = 9700 + Math.floor(Math.random() * 400);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.resolve("scratch/.chrome-profile-" + PORT)}`, "--no-first-run", "about:blank"],
  { stdio: "ignore" });
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
  if (!wsUrl) await sleep(200);
}
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const pending = new Map(); const listeners = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } else if (m.method) listeners.forEach((l) => l(m)); });
const send = (method, params = {}) => new Promise((r) => { const n = ++id; pending.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
if (mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
if (process.env.REDUCED !== "0") await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
await send("Page.navigate", { url: BASE + p });
await loaded; await sleep(2500);
await evaluate(`document.documentElement.style.scrollBehavior='auto'; document.querySelectorAll('nextjs-portal').forEach(e=>e.remove());`);

for (const f of fracs) {
  const ok = await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; const top = e.getBoundingClientRect().top + scrollY; const span = Math.max(0, e.offsetHeight - innerHeight); scrollTo(0, top - 400); return true; })()`);
  if (!ok) { console.log("missing", sel); break; }
  await sleep(500);
  // step in so scroll-linked values update along the way
  for (let s = 0; s <= 6; s++) {
    await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); const top = e.getBoundingClientRect().top + scrollY; const span = Math.max(0, e.offsetHeight - innerHeight); scrollTo(0, top + span * ${Number(f)} * ${s} / 6); })()`);
    await sleep(250);
  }
  await sleep(1800);
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 88 });
  const out = `${prefix}-${f}.jpg`;
  writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log("saved", out);
}
ws.close(); chrome.kill();
process.exit(0);
