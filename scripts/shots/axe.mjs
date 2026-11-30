// axe-core WCAG 2.1 AA audit through CDP (axe-core ships with eslint's a11y plugin).
// Usage: BASE=http://localhost:3020 node scripts/shots/axe.mjs <width> [reduced 0|1] <path> [path...]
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

const axeSrc = (await import("node:fs")).readFileSync("node_modules/axe-core/axe.min.js", "utf8");
for (const p of paths) {
  const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
  await send("Page.navigate", { url: BASE + p });
  await loaded;
  await sleep(2500);
  await evaluate("document.documentElement.style.scrollBehavior='auto'");
  let total = await evaluate("document.documentElement.scrollHeight");
  for (let y = 0; y < total; y += Math.round(height * 0.8)) {
    await evaluate("window.scrollTo(0, " + y + ")");
    await sleep(150);
    total = await evaluate("document.documentElement.scrollHeight");
  }
  await evaluate("window.scrollTo(0,0)");
  await sleep(800);
  await evaluate(axeSrc);
  const res = await evaluate(`axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice'] } }).then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, nodes: v.nodes.slice(0, ${Number(process.env.MAXN || 4)}).map(n => n.target.join(' ').slice(0,90) + ' :: ' + (n.any[0]?.message || n.failureSummary || '').replace(/\s+/g,' ').slice(0,140)) })))`);
  console.log("\n### " + p + " @" + width + (reduced ? " reduced" : ""));
  for (const v of res) { console.log("-", v.id, v.impact, v.n); v.nodes.forEach((n) => console.log("    ", n)); }
}
ws.close();
chrome.kill();
await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
