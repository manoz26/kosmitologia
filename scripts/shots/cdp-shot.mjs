// Full-page screenshots through the Chrome DevTools Protocol, scroll-and-stitch
// (keeps the real viewport height, so vh-based / pinned sections look as on a
// screen). Usage:
//   node scripts/shots/cdp-shot.mjs <outDir> <width> <reduced:0|1> <full:0|1> <path> [path...]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [outDir, widthArg, reducedArg, fullArg, ...paths] = process.argv.slice(2);
const width = Number(widthArg);
const reduced = reducedArg === "1";
const full = fullArg === "1";
const mobile = width < 600;
const height = mobile ? 844 : 900;
const BASE = process.env.BASE || "http://localhost:3010";
const PORT = 9333 + Math.floor(Math.random() * 500);
mkdirSync(outDir, { recursive: true });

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

for (const p of paths) {
  const name = (p === "/" ? "arxiki" : p.replace(/^\//, "").replace(/[/?=&#]/g, "-")) + `-${width}`;
  const loaded = new Promise((r) => {
    const l = (m) => m.method === "Page.loadEventFired" && r();
    listeners.push(l);
  });
  await send("Page.navigate", { url: BASE + p });
  await loaded;
  await sleep(3500);
  await evaluate(`document.documentElement.style.scrollBehavior='auto'`);

  if (!full) {
    const shot = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(path.join(outDir, name + ".png"), Buffer.from(shot.data, "base64"));
    console.log("saved", name);
    continue;
  }

  // Walk the page once so lazy / in-view content mounts, then come back.
  let total = await evaluate(`document.documentElement.scrollHeight`);
  for (let y = 0; y < total; y += height) {
    await evaluate(`window.scrollTo(0, ${y})`);
    await sleep(120);
    total = await evaluate(`document.documentElement.scrollHeight`);
  }
  await evaluate(`window.scrollTo(0, 0)`);
  await sleep(1200);
  // Short sticky columns (side panels, letter portraits) would be captured
  // twice by the stitch; un-stick them. Pinned scroll scenes (tall parents)
  // keep their sticky stage.
  await evaluate(`for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'sticky' && el.parentElement && el.parentElement.offsetHeight < innerHeight * 2.2) el.style.position = 'relative'; }`);
  total = await evaluate(`document.documentElement.scrollHeight`);

  const tiles = [];
  let y = 0;
  while (true) {
    const target = Math.min(y, total - height);
    await evaluate(`window.scrollTo(0, ${target})`);
    await sleep(650);
    if (tiles.length > 0) {
      await evaluate(`if(!document.getElementById('__hidefix')){const st=document.createElement('style');st.id='__hidefix';st.textContent='body > header, header.fixed, [data-hidefix]{visibility:hidden!important;opacity:0!important;transition:none!important}';document.head.appendChild(st);} for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'fixed') el.setAttribute('data-hidefix',''); }`);
    }
    const actual = await evaluate(`Math.round(window.scrollY)`);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    tiles.push({ buf: Buffer.from(shot.data, "base64"), top: actual });
    if (tiles.length === 1) {
      // Fixed chrome (navbar, floating buttons) only on the first tile.
      await evaluate(`if(!document.getElementById('__hidefix')){const st=document.createElement('style');st.id='__hidefix';st.textContent='body > header, header.fixed, [data-hidefix]{visibility:hidden!important;opacity:0!important;transition:none!important}';document.head.appendChild(st);} for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'fixed') el.setAttribute('data-hidefix',''); }`);
    }
    if (target >= total - height) break;
    y += height;
  }

  const composites = [];
  let filled = 0;
  for (const t of tiles) {
    const skip = Math.max(0, filled - t.top);
    const h = height - skip;
    if (h <= 0) continue;
    const piece = await sharp(t.buf).extract({ left: 0, top: skip, width, height: h }).toBuffer();
    composites.push({ input: piece, top: t.top + skip, left: 0 });
    filled = t.top + height;
  }
  const img = sharp({ create: { width, height: filled, channels: 3, background: "#ffffff" } }).composite(composites);
  await img.jpeg({ quality: 82 }).toFile(path.join(outDir, name + ".jpg"));
  console.log("saved", name, `${width}x${filled}`);
}

ws.close();
chrome.kill();
await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
