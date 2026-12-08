// The perf lab: a bundle in real Chromium as a slowed phone (scripts/perf/lab.html is the page it drives).
//
//   node scripts/perf/lab.cjs bench [things=portrait,living,...|all] [cpu=4] [runs=5] [n=24]
//       ms to MAKE each thing (a portrait, a living face, a body sprite set, a doll, a crowd): the best time of each
//       of n people across the runs, and the first one of the page (cold code)
//   node scripts/perf/lab.cjs show [how=idle|talk|fight] [faces=6] [cpu=4] [seconds=30] [runs=3]
//       ms a frame to SHOW living faces on a simulated clock, with the faces built and the pictures put together
//   node scripts/perf/lab.cjs pool [total=20] [shown=4] [turnMs=600] [seconds=30] [cap=16]
//       the pool with screens of faces taking turns: how many it builds, how often it answers null
//   node scripts/perf/lab.cjs match [pilots=12] [how=now|queue] [cpu=4] [budget=4] [runs=3]
//       a match start: every pilot's portrait and living face, in one go or through the warm-up queue
//   node scripts/perf/lab.cjs frame <scene> [cpu=4] [w=844] [h=390] [dpr=3] [seconds=8]
//       the real frame loop: the kit's ms a frame, the host's draw, the gap between frames, canvas calls, a CPU profile
//   node scripts/perf/lab.cjs alloc <scene|make:thing> [cpu=1] [seconds=6]
//       garbage a frame (or a thing made) and the functions that make it
//   node scripts/perf/lab.cjs prof <thing> [cpu=4] [runs=4]
//       a CPU profile of making one thing over and over: where the time goes, by function
//   node scripts/perf/lab.cjs picture
//       fingerprints of the pixels in Chromium: this build, this build with its shortcuts off, and BUNDLE if given
//   node scripts/perf/lab.cjs load [cpu=4] [net=4g|none] [runs=3]
//       the start of each bundle: fetched, parsed and run, the first portrait, the first living face, the first frame
//
// Environment:
//   PLAYWRIGHT   path of a playwright module (default: the repo's playwright-core)
//   CHROME       path of a Chromium to run (default: the one that Playwright installed)
//   BUNDLE=out/old.iife.js   measure another build of the classic-script bundle (a path from the repo's root)
//   N=12         how many (faces, dolls) a frame scene shows       Q=   more of the page's query (warm=1, raw=1, perf=...)
//   COUNT=1      wrap the canvas calls and count them (costs time: read frame times from a run without it)
//   LINE=1       one line of numbers, no profile       TOP=n TOPI=n   rows of the tables     HEADED=1 a window
// A slowdown of 4 stands for a mid-range phone, 6 for an old or hot one.
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core");
const ROOT = path.resolve(__dirname, "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png" };
const NET = { "4g": { latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 } };
const BUNDLES = ["bundle/avatar-face.iife.js", "bundle/avatar-doll.iife.js", "bundle/avatar-gen.iife.js"];

function serve() { // the repo over http, gzipped as a real host would send it, and isolated so the page's clock is fine
  const zipped = new Map();
  const srv = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    const head = { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store", "cross-origin-opener-policy": "same-origin", "cross-origin-embedder-policy": "require-corp" };
    if (/gzip/.test(req.headers["accept-encoding"] || "") && /\.(js|mjs|html)$/.test(file)) {
      if (!zipped.has(file)) zipped.set(file, zlib.gzipSync(fs.readFileSync(file)));
      res.writeHead(200, { ...head, "content-encoding": "gzip" }); return res.end(zipped.get(file));
    }
    res.writeHead(200, head); res.end(fs.readFileSync(file));
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}
const qt = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(3) : 0; };
const st = (a) => ({ n: a.length, mean: +(a.reduce((x, y) => x + y, 0) / (a.length || 1)).toFixed(3), p50: qt(a, 0.5), p95: qt(a, 0.95), max: qt(a, 1) });
const pad = (v, n = 7) => String(v).padStart(n);
const keyOf = (cf) => (cf.functionName || "(anon)") + " " + (cf.url.split("/").pop().split("?")[0] || "") + ":" + (cf.lineNumber + 1);
const top = (m, total, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ((v / total) * 100).toFixed(1).padStart(5) + "%  " + k).join("\n");
const bundleQ = (b) => (b ? "&bundle=" + encodeURIComponent("/" + b.replace(/^\/+/, "")) : "");
const query = (scn) => "scn=" + scn + (process.env.N ? "&n=" + process.env.N : "") + bundleQ(process.env.BUNDLE) + (process.env.Q ? "&" + process.env.Q : "");
const PAGE = "/scripts/perf/lab.html?";

async function open(w = 844, h = 390, dpr = 3) {
  const browser = await chromium.launch({ headless: !process.env.HEADED, ...(process.env.CHROME && { executablePath: process.env.CHROME }), args: ["--enable-precise-memory-info"] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errs = [];
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 300)));
  return { browser, ctx, page, errs, cdp: await ctx.newCDPSession(page) };
}
async function ready(page, url) {
  await page.goto(url, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
}
const COUNTER = () => {
  const C = CanvasRenderingContext2D.prototype, calls = (window.__calls = {});
  for (const m of ["fillRect", "drawImage", "putImageData", "getImageData", "clearRect", "createImageData"]) { const o = C[m]; C[m] = function () { calls[m] = (calls[m] || 0) + 1; return o.apply(this, arguments); }; }
  const ce = document.createElement.bind(document); document.createElement = function (tag) { if (String(tag).toLowerCase() === "canvas") calls.newCanvas = (calls.newCanvas || 0) + 1; return ce.apply(document, arguments); };
};

async function bench(base, [things = "identity,portrait,living,livingLevels,body,stride,doll,crowd50", cpu = "4", runs = "5", n = "24"]) {
  const { browser, page, cdp, errs } = await open();
  await ready(page, base + PAGE + "bench=1&" + query("none"));
  const names = things === "all" ? await page.evaluate(() => window.__names()) : things.split(",");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  console.log("x" + cpu + " ms to make one (best of " + runs + " runs for each of " + n + " people)" + (process.env.BUNDLE ? "  [" + process.env.BUNDLE + "]" : ""));
  for (const name of names) {
    const r = await page.evaluate(([nm, k, rr]) => window.__bench(nm, k, rr), [name, +n, +runs]);
    if (!r) { console.log(name.padEnd(13) + " (not in this bundle)"); continue; }
    const s = st(r.best);
    console.log(name.padEnd(13) + " p50 " + pad(s.p50) + "  p95 " + pad(s.p95) + "  worst " + pad(s.max) + "  mean " + pad(s.mean) + "  | first of the page " + pad(+r.first.toFixed(2)) + (errs.length ? "  ERR " + errs[0] : ""));
  }
  await browser.close();
}

async function show(base, [how = "idle", faces = "6", cpu = "4", secs = "30", runs = "3"]) {
  const { browser, page, cdp, errs } = await open();
  if (process.env.COUNT) await page.addInitScript(COUNTER);
  await ready(page, base + PAGE + "bench=1&" + query("none"));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  if (process.env.COUNT) await page.evaluate(() => { for (const k in window.__calls) window.__calls[k] = 0; });
  const r = await page.evaluate(([hw, f, s, rr]) => window.__show(hw, f, s, rr), [how, +faces, +secs, process.env.COUNT ? 1 : +runs]);
  const calls = process.env.COUNT ? await page.evaluate(() => window.__calls) : null;
  await browser.close();
  const s = st(r.ms), frames = +secs * 60;
  console.log(how.padEnd(6) + " x" + cpu + " " + faces + " faces, ms a frame: p50 " + pad(s.p50) + "  p95 " + pad(s.p95) + "  worst " + pad(s.max) + "  mean " + pad(s.mean) + "  | faces built " + r.builds + ", pictures put together " + r.composites + " (" + (r.composites / frames / +faces).toFixed(3) + " a face a frame)" + (errs.length ? "  ERR " + errs[0] : ""));
  if (calls) console.log("  canvas calls in " + frames + " frames (the " + faces + " builds at the start included): " + JSON.stringify(calls));
}

async function pool(base, [total = "20", shown = "4", turn = "600", secs = "30", cap = "16"]) {
  const { browser, page, errs } = await open();
  await ready(page, base + PAGE + "bench=1&" + query("none"));
  const r = await page.evaluate((a) => window.__pool(...a), [+total, +shown, +turn, +secs, +cap]);
  await browser.close();
  console.log("pool cap " + cap + ": " + total + " faces, " + shown + " shown, the next " + shown + " every " + turn + " ms, " + secs + " s: asked " + r.asks + ", answered null " + r.nulls + ", faces built " + r.built + " (a face it had before: " + r.again + "), canvases made " + r.canvases + ", alive at the end " + r.size + (errs.length ? "  ERR " + errs[0] : ""));
}

async function match(base, [pilots = "12", how = "now", cpu = "4", budget = "4", runs = "3"]) {
  let best = null;
  for (let r = 0; r < +runs; r++) { // a fresh page a run: a match start meets cold code
    const { browser, page, cdp, errs } = await open();
    await ready(page, base + PAGE + "bench=1&" + query("none"));
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
    const m = await page.evaluate((a) => window.__match(...a), [+pilots, how, +budget]);
    await browser.close();
    m.worstFrame = Math.max(...m.frames); m.worstPiece = m.pieces.length ? Math.max(...m.pieces) : 0; m.errs = errs;
    if (!best || m.worstFrame < best.worstFrame) best = m;
  }
  console.log("match start x" + cpu + ", " + pilots + " pilots (a portrait and a living face each), " + best.how + (best.how === "queue" ? " at " + budget + " ms a frame" : "") + ": worst frame " + best.worstFrame.toFixed(1) + " ms, worst single piece " + best.worstPiece.toFixed(1) + " ms, " + best.frames.length + " frame(s), all done in " + best.total.toFixed(0) + " ms" + (best.frames.length > 1 ? ", frames over 16.7 ms: " + best.frames.filter((f) => f > 16.7).length + ", over 33: " + best.frames.filter((f) => f > 33).length : "") + (best.errs.length ? "  ERR " + best.errs[0] : ""));
}

async function frame(base, [scn = "faces", cpu = "4", w = "844", h = "390", dpr = "3", secs = "8"]) {
  const { browser, page, cdp, errs } = await open(w, h, dpr);
  if (process.env.COUNT) await page.addInitScript(COUNTER);
  await ready(page, base + PAGE + query(scn));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  const once = scn === "start";
  if (!once) await page.waitForTimeout(1500);
  await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 }); await cdp.send("Profiler.start");
  await page.evaluate(() => { const L = window.__lab; if (window.__calls) for (const k in window.__calls) window.__calls[k] = 0; L.n0 = L.n; L.on = true; });
  await page.waitForTimeout(+secs * 1000);
  const res = await page.evaluate(() => { const L = window.__lab; L.on = false; return { work: L.work, draw: L.draw, gap: L.gap, long: L.long, frames: L.n - L.n0, calls: window.__calls || null, state: window.__state() }; });
  const { profile } = await cdp.send("Profiler.stop");
  await browser.close();
  const per = {}; if (res.calls) for (const k in res.calls) per[k] = +(res.calls[k] / (res.frames || 1)).toFixed(1);
  const out = { scn, cpu: +cpu, view: w + "x" + h + "@" + dpr, kit: st(res.work), hostDraw: st(res.draw), gap: st(res.gap), over33: res.long.length, ...(res.calls && { callsPerFrame: per }), state: res.state, errs };
  if (process.env.LINE) {
    console.log([scn.padEnd(6), ("x" + cpu).padEnd(3), out.view.padEnd(11), "kit ms p50 " + pad(out.kit.p50, 6), "p95 " + pad(out.kit.p95, 6), "max " + pad(out.kit.max, 7), "| host draw p50 " + pad(out.hostDraw.p50, 6), "p95 " + pad(out.hostDraw.p95, 6), "| gap p50 " + pad(out.gap.p50, 6), "p95 " + pad(out.gap.p95, 6), "max " + pad(out.gap.max, 7), "| over33 " + out.over33, "| built " + out.state.builds, errs.length ? "| ERR " + errs[0] : ""].join(" "));
    if (res.long.length) console.log("   long [frame, kit ms, host ms]: " + res.long.slice(0, 12).map((l) => JSON.stringify(l)).join(" "));
    if (res.calls) console.log("   calls a frame: " + JSON.stringify(per));
    return;
  }
  console.log(JSON.stringify(out));
  const dt = profile.timeDeltas, ids = profile.samples, byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map(), self = new Map(), incl = new Map();
  for (const n of profile.nodes) for (const ch of n.children || []) parent.set(ch, n.id);
  let total = 0;
  for (let i = 0; i < ids.length; i++) {
    const d = dt[i] || 0, n = byId.get(ids[i]);
    if (n.callFrame.functionName === "(idle)") continue; total += d; const k = keyOf(n.callFrame); self.set(k, (self.get(k) || 0) + d);
    const seen = new Set(); for (let id = ids[i]; id != null; id = parent.get(id)) { const k2 = keyOf(byId.get(id).callFrame); if (!seen.has(k2)) { seen.add(k2); incl.set(k2, (incl.get(k2) || 0) + d); } }
  }
  console.log("--- long frames (over 33 ms): " + res.long.length);
  for (const l of res.long.slice(0, 10)) console.log("  frame " + l[0] + ": kit " + l[1] + " ms, host " + l[2] + " ms");
  console.log("--- self time (share of busy time)"); console.log(top(self, total, +(process.env.TOP || 16)));
  console.log("--- inclusive"); console.log(top(incl, total, +(process.env.TOPI || 26)));
}

async function prof(base, [thing = "living", cpu = "4", runs = "6"]) {
  const { browser, page, cdp } = await open();
  if (process.env.COUNT) await page.addInitScript(COUNTER);
  await ready(page, base + PAGE + "bench=1&" + query("none"));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  await page.evaluate((nm) => window.__bench(nm, 24, 2), thing); // warm code first
  if (process.env.COUNT) await page.evaluate(() => { for (const k in window.__calls) window.__calls[k] = 0; });
  await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Profiler.start");
  await page.evaluate(([nm, rr]) => window.__bench(nm, 24, rr), [thing, +runs]);
  const { profile } = await cdp.send("Profiler.stop");
  const calls = process.env.COUNT ? await page.evaluate(() => window.__calls) : null;
  await browser.close();
  const made = 24 * +runs;
  if (calls) { const per = {}; for (const k in calls) per[k] = +(calls[k] / made).toFixed(1); console.log(thing + ": canvas calls for each one made: " + JSON.stringify(per)); }
  const dt = profile.timeDeltas, ids = profile.samples, byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map(), self = new Map(), incl = new Map();
  for (const n of profile.nodes) for (const ch of n.children || []) parent.set(ch, n.id);
  let total = 0;
  for (let i = 0; i < ids.length; i++) {
    const d = dt[i] || 0, n = byId.get(ids[i]);
    if (n.callFrame.functionName === "(idle)" || n.callFrame.functionName === "(program)") continue; total += d; const k = keyOf(n.callFrame); self.set(k, (self.get(k) || 0) + d);
    const seen = new Set(); for (let id = ids[i]; id != null; id = parent.get(id)) { const k2 = keyOf(byId.get(id).callFrame); if (!seen.has(k2)) { seen.add(k2); incl.set(k2, (incl.get(k2) || 0) + d); } }
  }
  console.log(thing + " x" + cpu + ": " + (total / 1000 / made).toFixed(2) + " ms busy for each one made (" + made + " made, the profiler on)");
  console.log("--- self time"); console.log(top(self, total, +(process.env.TOP || 18)));
  console.log("--- inclusive"); console.log(top(incl, total, +(process.env.TOPI || 30)));
}

// picture: the look in this browser as fingerprints; with two bundles (BUNDLE=old against the repo's) it says whether a pixel moved
async function picture(base, [other = process.env.BUNDLE || ""]) {
  const take = async (bundle, perf) => {
    const { browser, page, errs } = await open();
    await ready(page, base + PAGE + "bench=1&scn=none" + bundleQ(bundle) + (perf ? "&perf=" + encodeURIComponent(perf) : ""));
    const r = await page.evaluate(() => window.__picture());
    await browser.close();
    if (errs.length) throw new Error(errs[0]);
    return r;
  };
  const now = await take("", ""), off = await take("", '{"cache":false}'), old = other ? await take(other, "") : null;
  let bad = 0;
  for (const k of Object.keys(now)) {
    const same = now[k] === off[k] && (!old || old[k] === undefined || old[k] === now[k]) &&(!/ kept$/.test(k) || now[k] === now[k.replace(/ kept$/, " fresh")]);
    if (!same) bad++;
    console.log(k.padEnd(12) + " " + now[k] + "  shortcuts off " + off[k] + (old ? "  " + other + " " + (old[k] === undefined ? "(not in it)" : old[k]) : "") + (same ? "" : "   DIFFERENT"));
  }
  console.log(bad ? bad + " fingerprint(s) differ" : "every fingerprint is the same" + (old ? " in both builds," : ",") + " with the shortcuts on and off, kept and fresh");
  if (bad) process.exitCode = 1;
}

async function alloc(base, [scn = "faces", cpu = "1", secs = "6"]) {
  const { browser, page, cdp } = await open();
  const make = scn.startsWith("make:") ? scn.slice(5) : null;
  await ready(page, base + PAGE + (make ? "bench=1&" + query("none") : query(scn)));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  if (make) await page.evaluate((nm) => window.__bench(nm, 24, 2), make); // warm code and the kit's own tables first
  else await page.waitForTimeout(1500);
  await cdp.send("HeapProfiler.enable");
  const n0 = make ? 0 : await page.evaluate(() => window.__lab.n);
  await cdp.send("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  if (make) await page.evaluate((nm) => window.__bench(nm, 24, 4), make); else await page.waitForTimeout(+secs * 1000);
  const { profile } = await cdp.send("HeapProfiler.stopSampling");
  const units = make ? 96 : (await page.evaluate(() => window.__lab.n)) - n0;
  await browser.close();
  const self = new Map(), incl = new Map(); let total = 0;
  (function walk(n, stack) {
    const k = keyOf(n.callFrame), s2 = stack.includes(k) ? stack : stack.concat(k);
    if (n.selfSize) { total += n.selfSize; self.set(k, (self.get(k) || 0) + n.selfSize); for (const k2 of s2) incl.set(k2, (incl.get(k2) || 0) + n.selfSize); }
    for (const ch of n.children || []) walk(ch, s2);
  })(profile.head, []);
  console.log(scn.padEnd(14) + " garbage " + (total / 1024 / units).toFixed(1) + " KB a " + (make ? "thing made (96 made)" : "frame (" + units + " frames, " + (total / 1024 / +secs).toFixed(0) + " KB a second)"));
  if (process.env.LINE) return;
  console.log("- self\n" + top(self, total, +(process.env.TOP || 12))); console.log("- inclusive\n" + top(incl, total, +(process.env.TOPI || 14)));
}

async function load(base, [cpu = "4", net = "4g", runs = "3"]) {
  for (const f of process.env.BUNDLE ? [process.env.BUNDLE] : BUNDLES) {
    const b = fs.readFileSync(path.join(ROOT, f)), rows = [];
    for (let r = 0; r < +runs; r++) {
      const { browser, page, cdp } = await open();
      await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      if (NET[net]) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...NET[net] });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
      await ready(page, base + PAGE + "scn=faces&n=1" + bundleQ(f));
      rows.push(await page.evaluate(() => { const T = window.__t, e = performance.getEntriesByType("resource").find((x) => /iife\.js/.test(x.name)); return { fetched: e.responseEnd, run: T.script - e.responseEnd, portrait: T.portrait, living: T.living, firstAt: T.firstAt }; }));
      await browser.close();
    }
    const best = (k) => Math.min(...rows.map((x) => x[k])).toFixed(k === "fetched" || k === "firstAt" ? 0 : 1);
    console.log(f.padEnd(28) + pad(Math.round(b.length / 1024), 4) + " KB, " + pad(Math.round(zlib.gzipSync(b).length / 1024), 3) + " gzipped | x" + cpu + " " + net + ": fetched at " + pad(best("fetched"), 5) + " ms | parsed and run in " + pad(best("run"), 6) + " | first portrait " + pad(best("portrait"), 6) + " | first living face, drawn " + pad(best("living"), 6) + " | first frame at " + pad(best("firstAt"), 5) + " ms");
  }
}

(async () => {
  const [mode, ...rest] = process.argv.slice(2), srv = await serve(), base = "http://127.0.0.1:" + srv.address().port;
  try { const modes = { frame, bench, show, pool, match, prof, picture, alloc, load }; await (modes[mode] || frame)(base, mode in modes ? rest : [mode, ...rest]); } finally { srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
