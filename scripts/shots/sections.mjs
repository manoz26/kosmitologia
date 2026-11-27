// Prints the document offsets (top, height) of CSS selectors on a page, at a
// given width, so full-page shots can be cropped to one section. Usage:
//   node scripts/shots/sections.mjs <width> <path> <selector> [selector...]
import { spawn } from "node:child_process";
import path from "node:path";

const [widthArg, p, ...selectors] = process.argv.slice(2);
const width = Number(widthArg);
const BASE = process.env.BASE || "http://localhost:3010";
const PORT = 9900 + Math.floor(Math.random() * 400);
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
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height: width < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 600 });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
await send("Page.navigate", { url: BASE + p });
await loaded; await sleep(3000);
const res = await send("Runtime.evaluate", { returnByValue: true, expression: `JSON.stringify(${JSON.stringify(selectors)}.map(s => { const e = document.querySelector(s); if (!e) return [s, null]; const b = e.getBoundingClientRect(); return [s, Math.round(b.top + scrollY), Math.round(b.height)]; }))` });
console.log(res.result.value);
ws.close(); chrome.kill();
process.exit(0);
