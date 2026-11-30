// Page audit through CDP: horizontal overflow, headings, alt text, perf-lite.
// Usage: BASE=http://localhost:3020 node scripts/shots/audit.mjs <width> [reduced 0|1] <path> [path...]
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

const [widthArg, reducedArg, ...paths] = process.argv.slice(2);
const width = Number(widthArg);
const reduced = reducedArg === "1";
const mobile = width < 600;
const height = mobile ? 844 : 900;
const BASE = process.env.BASE || "http://localhost:3010";
const PORT = 9333 + Math.floor(Math.random() * 500);
const profile = path.resolve("scratch/.chrome-profile-" + PORT);
const chrome = spawn(
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getWs() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error("chrome did not start");
}
const ws = new WebSocket(await getWs());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
const listeners = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result);
  } else if (msg.method) listeners.forEach((l) => l(msg));
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
if (mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Emulation.setEmulatedMedia", {
  features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }],
});

const probe = `(() => {
  const vw = document.documentElement.clientWidth;
  const over = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0) continue;
    if (r.right > vw + 1 || r.left < -1) {
      let p = el.parentElement, clipped = false;
      while (p && p !== document.body) {
        const s = getComputedStyle(p);
        if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) { const pr = p.getBoundingClientRect(); if (pr.right <= vw + 1 && pr.left >= -1) { clipped = true; break; } }
        p = p.parentElement;
      }
      if (!clipped && getComputedStyle(el).position !== 'fixed') over.push((el.tagName + '.' + (el.className?.baseVal ?? el.className ?? '')).slice(0, 90) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    }
  }
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h => h.offsetParent !== null || getComputedStyle(h).position === 'fixed');
  const levels = hs.map(h => Number(h.tagName[1]));
  const skips = [];
  for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i-1] + 1) skips.push(hs[i-1].tagName + '→' + hs[i].tagName + ' "' + hs[i].textContent.trim().slice(0, 40) + '"');
  const noAlt = [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).map(i => i.src.slice(-60));
  const unnamedBtns = [...document.querySelectorAll('button, a[href]')].filter(b => !(b.textContent.trim() || b.getAttribute('aria-label') || b.getAttribute('title') || b.querySelector('img[alt]:not([alt=""])'))).map(b => b.outerHTML.slice(0, 80));
  return {
    sw: document.documentElement.scrollWidth, vw: innerWidth,
    h1: document.querySelectorAll('h1').length,
    h1text: [...document.querySelectorAll('h1')].map(h => h.textContent.trim().slice(0, 50)),
    skips, noAlt, unnamedBtns: unnamedBtns.slice(0, 5),
    perfLite: document.documentElement.classList.contains('perf-lite'),
    canvases: document.querySelectorAll('canvas').length,
    title: document.title,
    desc: document.querySelector('meta[name=description]')?.content?.slice(0, 80),
    canonical: document.querySelector('link[rel=canonical]')?.href,
    og: document.querySelector('meta[property="og:image"]')?.content,
    over: [...new Set(over)].slice(0, 8),
  };
})()`;

for (const p of paths) {
  const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
  await send("Page.navigate", { url: BASE + p });
  await loaded;
  await sleep(2500);
  await evaluate(`document.documentElement.style.scrollBehavior='auto'`);
  let total = await evaluate(`document.documentElement.scrollHeight`);
  let worst = 0;
  for (let y = 0; y < total; y += Math.round(height * 0.8)) {
    await evaluate(`window.scrollTo(0, ${y})`);
    await sleep(150);
    worst = Math.max(worst, await evaluate(`document.documentElement.scrollWidth`));
    total = await evaluate(`document.documentElement.scrollHeight`);
  }
  await sleep(400);
  const res = await evaluate(probe);
  res.worstSw = worst;
  console.log(`\n### ${p} @${width}${reduced ? " reduced" : ""}`);
  console.log(JSON.stringify(res, null, 1));
}
ws.close();
chrome.kill();
await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
