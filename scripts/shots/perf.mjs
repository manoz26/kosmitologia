// Lighthouse-like mobile lab metrics through CDP (no download needed):
// slow 4G (150 ms RTT, 1.6 Mbps down, 750 Kbps up), CPU ×4, 412×823 @1.75x.
// Reports FCP, LCP, CLS, TBT (long tasks after FCP, until LCP + 5 s), transfer KB.
// Usage: BASE=http://localhost:3020 node scripts/shots/perf.mjs <runs> <path> [path...]
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

const [runsArg, ...paths] = process.argv.slice(2);
const runs = Number(runsArg) || 1;
const BASE = process.env.BASE || "http://localhost:3010";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function measure(p) {
  const PORT = 9333 + Math.floor(Math.random() * 500);
  const profile = path.resolve("scratch/.chrome-profile-" + PORT);
  const chrome = spawn(
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"],
    { stdio: "ignore" },
  );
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

  let bytes = 0;
  const byType = {};
  const types = new Map();
  listeners.push((m) => {
    if (m.method === "Network.responseReceived") types.set(m.params.requestId, m.params.type);
    if (m.method === "Network.loadingFinished") {
      bytes += m.params.encodedDataLength;
      const t = types.get(m.params.requestId) || "Other";
      byType[t] = (byType[t] || 0) + m.params.encodedDataLength;
    }
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await send("Emulation.setDeviceMetricsOverride", { width: 412, height: 823, deviceScaleFactor: 1.75, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `window.__m={lcp:0,cls:0,lt:[],lcpEl:''};
      new PerformanceObserver(l=>{for(const e of l.getEntries()){__m.lcp=e.startTime;__m.lcpEl=(e.element?e.element.tagName+' '+(e.url||'').slice(-50):'')}}).observe({type:'largest-contentful-paint',buffered:true});
      new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput){__m.cls+=e.value;(__m.shifts=__m.shifts||[]).push([+e.value.toFixed(3),Math.round(e.startTime),(e.sources||[]).map(s=>s.node?(s.node.nodeName+'.'+String(s.node.className||'').slice(0,60)+' '+(s.node.textContent||'').trim().slice(0,30)):'?')])}}).observe({type:'layout-shift',buffered:true});
      new PerformanceObserver(l=>{for(const e of l.getEntries()) __m.lt.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true});`,
  });
  const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
  await send("Page.navigate", { url: BASE + p });
  await loaded;
  await sleep(6000);
  const r = await evaluate(`(()=>{const fcp=performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0;const end=__m.lcp+5000;const tbt=__m.lt.filter(([s])=>s>=fcp&&s<=end).reduce((a,[,d])=>a+Math.max(0,d-50),0);return {shifts:__m.shifts,fcp:Math.round(fcp),lcp:Math.round(__m.lcp),cls:+__m.cls.toFixed(3),tbt:Math.round(tbt),lcpEl:__m.lcpEl}})()`);
  r.kb = Math.round(bytes / 1024);
  r.byType = Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, Math.round(v / 1024)]));
  ws.close();
  chrome.kill();
  await sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
  return r;
}

for (const p of paths) {
  const all = [];
  for (let i = 0; i < runs; i++) all.push(await measure(p));
  const med = (k) => all.map((x) => x[k]).sort((a, b) => a - b)[Math.floor(all.length / 2)];
  console.log(JSON.stringify({ path: p, fcp: med("fcp"), lcp: med("lcp"), cls: med("cls"), tbt: med("tbt"), kb: med("kb"), lcpEl: all[0].lcpEl, shifts: all[0].shifts, byType: all[0].byType }));
}
