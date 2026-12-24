// Screenshots single elements (by CSS selector) of a page, after scrolling the
// whole page once so every scroll reveal has fired. Usage:
//   node scripts/shots/el-shot.mjs <width> <path> <out1.jpg> <selector1> [<out2.jpg> <selector2> ...]
// BASE=http://localhost:3000 for the dev server (default 3010). PAD=24 adds
// page colour around the element. Reduced motion is on.
import { spawn } from "node:child_process";
import path from "node:path";

const [widthArg, p, ...pairs] = process.argv.slice(2);
const width = Number(widthArg);
const mobile = width < 600;
const BASE = process.env.BASE || "http://localhost:3010";
const PAD = Number(process.env.PAD || 0);
const PORT = 9100 + Math.floor(Math.random() * 600);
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
await send("Emulation.setDeviceMetricsOverride", { width, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile });
if (mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
await send("Page.navigate", { url: BASE + p });
await loaded; await sleep(2500);
await evaluate(`document.documentElement.style.scrollBehavior='auto'; document.querySelectorAll('nextjs-portal').forEach(e=>e.remove()); if (!${process.env.KEEP_NAV ? "true" : "false"}) { const st=document.createElement('style'); st.textContent='body > header, header.fixed, nav.fixed{visibility:hidden!important}'; document.head.appendChild(st); document.querySelectorAll('body *').forEach(e=>{ if(getComputedStyle(e).position==='fixed' && e.getBoundingClientRect().height<120) e.style.visibility='hidden'; }); }`);
const H = await evaluate(`document.documentElement.scrollHeight`);
for (let y = 0; y < H; y += 400) { await evaluate(`scrollTo(0, ${y})`); await sleep(120); }
await sleep(1200);

for (let i = 0; i < pairs.length; i += 2) {
  const [out, sel] = [pairs[i], pairs[i + 1]];
  const box = await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({block:'center'}); const b = e.getBoundingClientRect(); return { x: Math.max(0, b.left - ${PAD}), y: b.top + scrollY - ${PAD}, w: Math.min(innerWidth, b.width + 2 * ${PAD}), h: b.height + 2 * ${PAD} }; })()`);
  if (!box) { console.log("missing", sel); continue; }
  await sleep(Number(process.env.WAIT || 900));
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 88, captureBeyondViewport: true, clip: { x: box.x, y: Math.max(0, box.y), width: box.w, height: box.h, scale: 1 } });
  const { writeFileSync } = await import("node:fs");
  writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log("saved", out, Math.round(box.w) + "x" + Math.round(box.h));
}
ws.close(); chrome.kill();
process.exit(0);
