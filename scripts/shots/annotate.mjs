// Critique boards: full-page shot (1440, reduced motion) with red numbered
// markers + the numbered list beside it. Usage:
//   node scripts/shots/annotate.mjs <outDir> <path> [path...]
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [outDir, ...paths] = process.argv.slice(2);
const findings = JSON.parse(readFileSync(process.env.FINDINGS || "scripts/shots/findings-vima0.json", "utf8"));
const width = 1440, height = 900;
const BASE = process.env.BASE || "http://localhost:3010";
const PORT = 9400 + Math.floor(Math.random() * 500);
mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = path.resolve("scratch/.chrome-profile-" + PORT);
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"],
  { stdio: "ignore" });
async function getWs() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const p = list.find((t) => t.type === "page");
      if (p) return p.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error("no chrome");
}
const ws = new WebSocket(await getWs());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const pending = new Map(); const listeners = [];
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); if (m.error) reject(new Error(JSON.stringify(m.error))); else resolve(m.result); }
  else if (m.method) listeners.forEach((l) => l(m));
});
const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function wrap(text, max) {
  const words = text.split(" "); const lines = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > max) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

for (const p of paths) {
  const spec = findings[p];
  const name = p === "/" ? "arxiki" : p.replace(/^\//, "");
  const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
  await send("Page.navigate", { url: BASE + p });
  await loaded; await sleep(3500);
  await evaluate(`document.documentElement.style.scrollBehavior='auto'`);
  let total = await evaluate(`document.documentElement.scrollHeight`);
  for (let y = 0; y < total; y += height) { await evaluate(`window.scrollTo(0, ${y})`); await sleep(120); total = await evaluate(`document.documentElement.scrollHeight`); }
  await evaluate(`window.scrollTo(0, 0)`); await sleep(1200);
  await evaluate(`for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'sticky' && el.parentElement && el.parentElement.offsetHeight < innerHeight * 2.2) el.style.position = 'relative'; }`);
  await sleep(300);

  // marker positions (document coordinates)
  const marks = [];
  spec.items.forEach((it, i) => { it.n = i + 1; });
  for (const it of spec.items) {
    if (it.at) { marks.push({ n: it.n, x: it.at[0], y: it.at[1] }); continue; }
    if (!it.find) continue;
    const pos = await evaluate(`(() => {
      const t = ${JSON.stringify(it.find)};
      const r = document.evaluate("//body//*[not(self::script)][not(ancestor::nav)][not(ancestor::header)][contains(normalize-space(text()), " + JSON.stringify(t) + ")]", document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      for (let i = 0; i < r.snapshotLength; i++) {
        const el = r.snapshotItem(i); const b = el.getBoundingClientRect();
        if (b.width > 0 && b.height > 0 && b.top + scrollY > 90) return { x: b.left, y: b.top + scrollY + Math.min(b.height, 40) / 2 };
      }
      return null; })()`);
    if (pos) marks.push({ n: it.n, x: Math.max(26, pos.x - 34 + (it.dx || 0)), y: pos.y });
    else console.log("  not found:", it.find);
  }
  total = await evaluate(`document.documentElement.scrollHeight`);

  // stitch
  const tiles = []; let y = 0;
  while (true) {
    const target = Math.min(y, total - height);
    await evaluate(`window.scrollTo(0, ${target})`); await sleep(650);
    if (tiles.length > 0) await evaluate(`if(!document.getElementById('__hidefix')){const st=document.createElement('style');st.id='__hidefix';st.textContent='body > header, header.fixed, [data-hidefix]{visibility:hidden!important;opacity:0!important;transition:none!important}';document.head.appendChild(st);} for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'fixed') el.setAttribute('data-hidefix',''); }`);
    const actual = await evaluate(`Math.round(window.scrollY)`);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    tiles.push({ buf: Buffer.from(shot.data, "base64"), top: actual });
    if (target >= total - height) break;
    y += height;
  }
  const comps = []; let filled = 0;
  for (const t of tiles) {
    const skip = Math.max(0, filled - t.top); const h = height - skip; if (h <= 0) continue;
    comps.push({ input: await sharp(t.buf).extract({ left: 0, top: skip, width, height: h }).toBuffer(), top: t.top + skip, left: 0 });
    filled = t.top + height;
  }
  const page = await sharp({ create: { width, height: filled, channels: 3, background: "#fff" } }).composite(comps).png().toBuffer();

  // markers on the full-size page
  const R = 30;
  const mk = marks.map((m) => `<g><circle cx="${m.x}" cy="${m.y}" r="${R}" fill="#E0241B" stroke="#fff" stroke-width="5"/><text x="${m.x}" y="${m.y + 13}" font-family="Segoe UI, Arial" font-size="36" font-weight="700" fill="#fff" text-anchor="middle">${m.n}</text></g>`).join("");
  const marked = await sharp(page).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${filled}">${mk}</svg>`), top: 0, left: 0 }]).png().toBuffer();

  // board: page scaled to 0.5 + list panel
  const scale = 0.5; const pw = Math.round(width * scale); const ph = Math.round(filled * scale);
  const scaled = await sharp(marked).resize(pw, ph).png().toBuffer();
  const panelW = 900; const lineH = 30; let ty = 110;
  let svg = `<text x="40" y="66" font-family="Segoe UI, Arial" font-size="44" font-weight="700" fill="#1E293B">${esc(spec.title)}: κριτική «πριν»</text>`;
  svg += `<text x="40" y="${ty}" font-family="Segoe UI, Arial" font-size="22" fill="#475569">α = λείπει φωτογραφία · β = μικρομαλακία · γ = «πολύ» / περιεχόμενο</text>`;
  ty += 50;
  for (const it of spec.items) {
    const lines = wrap(it.text, 62);
    svg += `<circle cx="62" cy="${ty - 9}" r="22" fill="#E0241B"/><text x="62" y="${ty + 1}" font-family="Segoe UI, Arial" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">${it.n}</text>`;
    svg += `<text x="100" y="${ty}" font-family="Segoe UI, Arial" font-size="23" font-weight="700" fill="#5F712A">${esc(it.cat)} · Βήμα ${it.step}</text>`;
    ty += lineH;
    for (const l of lines) { svg += `<text x="100" y="${ty}" font-family="Segoe UI, Arial" font-size="23" fill="#1E293B">${esc(l)}</text>`; ty += lineH; }
    svg += `<text x="100" y="${ty}" font-family="Consolas, monospace" font-size="18" fill="#64748B">${esc(it.ref)}</text>`;
    ty += 46;
  }
  const boardH = Math.max(ph, ty + 20);
  const panel = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${panelW}" height="${boardH}"><rect width="100%" height="100%" fill="#ffffff"/>${svg}</svg>`);
  await sharp({ create: { width: pw + panelW, height: boardH, channels: 3, background: "#ffffff" } })
    .composite([{ input: scaled, top: 0, left: 0 }, { input: panel, top: 0, left: pw }])
    .jpeg({ quality: 84 }).toFile(path.join(outDir, `kritiki-${name}.jpg`));
  console.log("saved", name, pw + panelW, boardH);
}
ws.close(); chrome.kill(); await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
