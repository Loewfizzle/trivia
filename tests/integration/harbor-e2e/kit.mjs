import { readFileSync } from 'node:fs';   // (OC10: this week's notice id)
// CITY 2.0 — THE HARBOR end to end: THE KIT (NIGHT-B Group 0 split the one 4,400-line e2e-harbor.mjs into this kit + one file per
// cloud job). The old file's harness block as it was: the shared state (checks / errors / warnings + ok / okT / okF / skipCI), the
// browser + open(), waitFor / tap / harborUp / settled / dbPut / flags, the constants (GR, NIGHT, GUARD_SCENES, BUDGET_MS…), then
// G() + GROUPS and runGroup(). The entry point + the runner:
// ../e2e-harbor.mjs (the same CLI + env as ever). A helper only one job uses lives in that job's file; one a second job needs moves here.
// ADDING A GROUP: G('name', …) in its job's file (harbor-e2e/<job>.mjs) + the name in ../harbor-jobs.mjs (CI_JOBS).
import puppeteer from '../kit/puppeteer.mjs'; // (+ --mute-audio, the 60 fps fix: kit/puppeteer.mjs)
import { mkdirSync } from 'node:fs';

export const BROWSER = process.argv[2];
export const OUT = (process.argv[3] || './shots-harbor').replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
export const BASE = process.env.E2E_BASE || 'http://localhost:5173';
export const SHOTS = process.env.SHOTS !== '0';
export const CPU = Number(process.env.CPU || 4);
// City 2.0's absolute budgets per tier (ms of scene work a frame): WARNINGS only since C1.5 — this laptop's no-GPU number is
// not the phone's (docs/harbor.md#performance). The gate is a relative A/B (title-perf.mjs --ab) + the owner's iPhone.
export const BUDGET_MS = { 2: 8, 1: 6, 0: 4 };
export const t0 = Date.now();
export const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const errors = [], checks = [];
export const ok = (cond, what) => { checks.push({ what, ok: !!cond }); log(cond ? 'OK  ' : 'FAIL', what); if (!cond) errors.push(`check failed: ${what}`); };
// THE CLOUD'S SLOWER MACHINE (Oct 24): a check that measures pure SPEED — frames drawn in a window, a bake finished in time, a sound's
// peak landing in a window, a punch sampled while the loop restarts — is a WARNING there (CI=true, which GitHub sets; or TIMING=warn
// locally): it is logged, counted (`warnings N`, each tagged [timing]) and shown in the summary, but never fails the run. A red cloud run always
// means a real problem. Everything else (layout, colours, memory, data, the rules of the city) stays a hard check everywhere.
// KNOWN-FLAKY VISUAL CHECKS (Oct 24, section 0 m): a pixel probe that caught a frame mid-punch / mid-flutter on the cloud's machine
// and passed on the next run with the code unchanged (the wall-washers' hot spot, the water's seam limit, the O's flutter landing) is
// `okF`: a warning on CI like the timing checks, each listed in the job's summary as "flaky". The half of such a check that proves the
// RULE (the strips on whole rows, every letter keeping its core) stays hard. (The barber pole's party colours are hard again since FP3a:
// the probe read the lit glass's white LED core — FREV B5 — and now reads two columns either side of it.)
const TIMING_WARN = process.env.TIMING === 'warn' || (!!process.env.CI && process.env.TIMING !== 'strict');
export const warnings = [];
const soft = kind => (cond, what) => { if (cond || !TIMING_WARN) return ok(cond, what); checks.push({ what, ok: true, warn: kind }); warnings.push(`[${kind}] ${what}`); log('WARN', `${what} (a ${kind} check: a warning on this machine)`); };
export const okT = soft('timing'), okF = soft('flaky');
// C4d — NOT A CHECK ON THE CLOUD (FR4's F14 + F15: the 2-core runner's p75 is 50–67 ms and it draws 8–20 frames in 0.6 s on every run —
// these speed questions are never answered there, only warned about): skipped on CI with a named reason (listed in the summary), run
// as before on a real machine. TIMING=strict runs them anyway.
export const ON_CI = !!process.env.CI && process.env.TIMING !== 'strict';
// SHELL 2.0 B2 — a REAL-COMPOSITOR speed check on a machine with NO DISPLAY: skipped with its reason, counted apart ("skipped (no display)")
export const skipNoDisplay = (what, why) => { checks.push({ what, ok: true, warn: 'skipped-display' }); warnings.push(`[skipped (no display)] ${what} — ${why}`); log('SKIP', `${what} (${why})`); };
export const skipCI = (what, why) => { checks.push({ what, ok: true, warn: 'skipped' }); warnings.push(`[skipped] ${what} — on CI: ${why}`); log('SKIP', `${what} (on CI: ${why})`); };
export const GR = '&tz=America/Detroit&at=42.96,-85.67';
// (HOTFIX Oct 29: THE BASELINE GUARD's scenes — the perf group; the owner's forced-bus link at its stop, a plain night, the forced dog walk)
export const GUARD_SCENES = {
  night: { label: 'a plain night', qs: 'when=2026-10-22T21:30&wx=clear' },
  bus: { label: 'the forced bus (&force=bus, at its stop)', qs: 'when=2026-10-30T11:00&wx=clear&force=bus', wait: 'window.__district.harbor().people.buses.some(b => b.door)', waitWhat: 'a bus at the stop' },
  dog: { label: 'the forced dog walk (&force=dogwalk)', qs: 'when=2026-10-30T19:12&wx=clear&force=dogwalk' },
};
export const NIGHT = `when=2026-10-21T22:00${GR}`;
export let browser = null;               // (launched when this process first runs a group itself: a parent that only shards never opens one)
// (C2 — HARDENED, the cloud's own flakes: the `wild` job once lost its group to Chrome taking > 30 s to hand over its endpoint ("waiting
// for the WS endpoint URL") — the launch gets 90 s on CI and ONE retry of the launch itself (only that error: a page or a check that
// fails is never retried))
const LAUNCH_MS = process.env.CI ? 90000 : 30000;
// (THE CLOUD'S REDS: CHROME_ARGS="--a --b" adds launch flags — the cloud's GPU-less browser here: CHROME_ARGS=--disable-gpu)
const EXTRA = String(process.env.CHROME_ARGS || '').split(/\s+/).filter(Boolean);
const launchOnce = () => puppeteer.launch({ executablePath: BROWSER, headless: true, timeout: LAUNCH_MS, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', ...(process.env.GPU ? ['--enable-gpu', '--use-angle=d3d11'] : []), ...EXTRA] });
// (DESKTOP Group 2 — a second browser on the REAL compositor, for the one check that measures frame pacing (the calm load): opened lazily,
//  closed by closeReal(); kit/puppeteer.mjs#testArgs keeps software compositing for everything else)
let realBrowser = null;
export const launchReal = async () => realBrowser || (realBrowser = await puppeteer.launch({ executablePath: BROWSER, headless: true, timeout: LAUNCH_MS, realCompositor: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] }));
export const closeReal = async () => { if (realBrowser) { const b = realBrowser; realBrowser = null; await b.close().catch(() => {}); } };
/** the display's frame rate as this browser sees it (an empty page's rAF over ~0.8 s) — fps */
export async function displayFps(b) {
  const p = await (await b.createBrowserContext()).newPage(); await p.bringToFront();
  // (the first ~0.3 s of a fresh page's frames are its own warm-up: counted from then, over a full second — the median frame gap)
  const fps = await p.evaluate(() => new Promise(r => { const g = []; let last = 0, t0 = 0; const f = t => { if (!t0) t0 = t; if (t - t0 > 300 && last) g.push(t - last); last = t; if (t - t0 < 1300) requestAnimationFrame(f); else { g.sort((a, b) => a - b); r(1000 / (g[g.length >> 1] || 1000)); } }; requestAnimationFrame(f); }));
  await p.browserContext().close(); return fps;
}
export const launch = async () => {
  if (browser) return browser;
  try { browser = await launchOnce(); } catch (e) {
    if (!/WS endpoint|Timed out|timeout|Failed to launch/i.test(e.message)) throw e;
    const first = String(e.message).split(String.fromCharCode(10))[0].trim();
    log('LAUNCH', `the browser didn't start (${first}) — one more try`); warnings.push(`[launch] the browser's first launch failed: ${first}`);
    browser = await launchOnce();
  }
  return browser;
};
// (C2 — the `street` job passed 75/75 but its page's EMULATOR dropped afterwards (auth/network-request-failed + the RTDB websocket) and the
// harness counted those as errors. A Firebase NETWORK error is a warning [net] — every group but `panel` (the one that needs city2/live)
// renders the city without Firebase, and a real dependence on it fails its own hard check. On this laptop (no emulators) they're the
// console noise every run printed as errors.)
const NET_NOISE = /auth\/network-request-failed|WebSocket connection to .* failed|FIREBASE WARNING: .*(?:websocket|transport|connection)/i;
let curGroup = '';
// (cpu: N× slower from the page's first byte — CDP throttling set before the navigation; DESKTOP: partysync's PS_CPU diagnostic)
/** this week's notice (js/ui/notice.js#NOTICE.id — read from its source: notice.js reaches the browser at import) — a test phone has seen it */
export const NOTICE_ID = (/\bid: '([^']+)'/.exec(readFileSync(new URL('../../../js/ui/notice.js', import.meta.url), 'utf8')) || [])[1] || null;
export async function open({ slot = 'h', qs = '', city = true, view = [390, 844], profile = true, dpr = 0, cores = 0, init = null, wait = true, cpu = 0, real = false, intercept = null } = {}) {
  const ctx = await (await (real ? launchReal() : launch())).createBrowserContext();
  const p = await ctx.newPage();
  const files = [];
  p.on('pageerror', e => { errors.push(`${slot} pageerror: ${e.message}`); log(slot, 'PAGEERROR', e.message); });
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/favicon|ERR_|Failed to load|permission_denied|PERMISSION_DENIED|Client is offline/i.test(t)) {
    if (curGroup !== 'panel' && NET_NOISE.test(t)) { const w = `[net] ${slot}: ${t.slice(0, 160)}`; if (!warnings.includes(w)) warnings.push(w); return; }
    errors.push(`${slot}: ${t}`); log(slot, 'console.error', t); } });
  p.on('request', r => files.push(r.url()));
  const [w, h] = view, mobile = w < 1000;
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr || (mobile ? 2 : 1), isMobile: mobile, hasTouch: mobile });
  // (an iPhone: DPR 3, and iOS reports a capped core count — Part 6a's tier check)
  if (cores) await p.evaluateOnNewDocument(n => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => n }); }, cores);
  if (init) await p.evaluateOnNewDocument(init.fn, init.arg);
  // (OC10 — THE CLOUD's RED, Dec 21: a test phone is a REGULAR who has seen this week's notice (js/ui/notice.js#NOTICE — its id read from the
  //  file, never a date): from MONDAY'S NOTICE's 4 am the sheet opened over the city on every fresh harbor page — the panel, the cab stand, the
  //  music button, the night show, the window rows — six jobs red on a week's dates alone. The notice's own checks open it directly (openNotice))
  await p.evaluateOnNewDocument((slotName, prof, noticeId) => {
    try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); if (noticeId && !localStorage.getItem('ns:notice')) localStorage.setItem('ns:notice', noticeId); if (prof) localStorage.setItem(`na:${slotName}:profile`, JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ }
  }, slot, profile, NOTICE_ID);
  if (cpu > 1) { const cd = await p.target().createCDPSession(); await cd.send('Emulation.setCPUThrottlingRate', { rate: cpu }); }
  // (FR7 FIXES C2: `intercept(url)` → a response ({ status, contentType, body }) to answer a request with instead of the server — a stale
  //  module from an older deploy, a failed fetch — or null: the server, as always)
  //  (CITY G: { delay: ms } = the server's answer, held back that long — a picture still loading while the city is rebuilt; THE STALL FIX PASS:
//   { delay, status, contentType, body } = that answer, given that late — a late weather answer with no network)
  if (intercept) { await p.setRequestInterception(true); p.on('request', r => { let m = null; try { m = intercept(r.url()); } catch { /* the server */ } if (m && m.delay) setTimeout(() => (m.status ? r.respond(m) : r.continue()).catch(() => {}), m.delay); else if (m) r.respond(m).catch(() => {}); else r.continue().catch(() => {}); }); }
  // (THE CLOUD'S REDS — street › freeze's "Navigation timeout of 30000 ms exceeded" (Dec 14 + Dec 17) named nothing: a navigation that runs
  //  long names its page, how long it took and what was still loading — the page's `load` waits on those)
  const pend = new Map(), seen = r => { try { return r.url().replace(BASE, '').slice(0, 90); } catch { return '?'; } };
  const onReq = r => pend.set(r, [seen(r), Date.now()]), onEnd = r => pend.delete(r);
  p.on('request', onReq); p.on('requestfinished', onEnd); p.on('requestfailed', onEnd);
  const navT0 = Date.now();
  try { await p.goto(`${BASE}/?emu&slot=${slot}&${qs}${city ? '&city=2' : ''}`); } catch (e) {
    const rs = await p.evaluate('document.readyState').catch(() => '?');
    const left = [...pend.values()].map(([u, t]) => `${u} (${Math.round((Date.now() - t) / 1000)} s)`);
    throw new Error(`${e.message} — ${slot} (${Date.now() - navT0} ms, readyState ${rs}; still loading: ${left.join(', ') || 'nothing'})`);
  } finally { p.off('request', onReq); p.off('requestfinished', onEnd); p.off('requestfailed', onEnd); }
  if (Date.now() - navT0 > 10000) log('SLOW NAV', `${slot}: ${Date.now() - navT0} ms to the page's load`);
  await waitFor(p, wait ? '!!window.__district && window.__district.phase().done' : '!!window.__district', `title ${slot}`, 25000);
  return { ctx, page: p, files };
}
export const ev = (p, js) => p.evaluate(js);
// (THE RESCORE PASS, Dec 17 — lobbyfix2's `leaver` once spent 187 s in a 20 s wait for "lvpn in the room" on the Beelink, no other line: one
//  page.evaluate hung for puppeteer's 180 s protocol timeout — the page's main thread did not answer. Not reproduced in the next runs. A wait
//  now NAMES that: a page silent for 60 s (a cloud SwiftShader frame can run 10–50 s) throws "… the page stopped answering" with what it was asked, instead of eating three minutes)
const FROZEN_MS = 60000, HUNG = Symbol('hung');
export async function waitFor(p, js, what, timeout = 20000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const t0 = Date.now();
    let v = null;
    try { v = await Promise.race([ev(p, js), sleep(FROZEN_MS).then(() => HUNG)]); } catch { /* navigating */ }
    if (v === HUNG) throw new Error(`timeout: ${what} — the page stopped answering (no reply to an evaluate in ${Math.round((Date.now() - t0) / 1000)} s: its main thread frozen)`);
    if (v) return true;
    await sleep(100);
  }
  throw new Error(`timeout: ${what}`);
}
export async function tapAt(p, x, y) {
  const c = await p.target().createCDPSession();
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await c.detach();
}
export async function tap(p, sel) {
  const r = await p.evaluate(s => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel);
  if (!r) throw new Error(`no ${sel}`);
  await tapAt(p, r.x, r.y);
}
// SHELL 2.0 B2 — GREEN MEANS GREEN (the preview panel's cloud red: "timeout: the sheet" 5 s after the ☰ ADMIN tap — the panel opens
// SYNCHRONOUSLY on the row's click, so the TAP itself missed: on the slow runner the menu was still laying out). Tap → wait for the
// CONDITION; while it hasn't come and the target is still there, re-measure + tap again (every 2.5 s), up to `ms` — never a fixed window.
export async function tapUntil(p, sel, cond, what, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { await tap(p, sel); } catch { /* the target gone: the condition decides */ }
    const t = Date.now() + 2500;
    while (Date.now() < t) { try { if (await ev(p, cond)) return true; } catch { /* navigating */ } await sleep(100); }
  }
  throw new Error(`timeout: ${what}`);
}
export const harborUp = p => waitFor(p, '!!(window.__district.harbor() && window.__district.harbor().shown)', 'the harbor baked', 15000);
/** a reload with the tab's memory (sessionStorage) EMPTY for the new page. THE HOTFIX PASS (a cloud red: "the owner radio + back in the room"): clear() and THEN reload()
 *  left a gap for the old page — its first "do I have a radio?" was still on its way, the answer NO landed after the clear, and the new page believed it for good.
 *  Emptied as the new page starts: the old one is gone and can write nothing more. */
export const reloadFresh = async p => {
  const s = await p.evaluateOnNewDocument(() => { try { sessionStorage.clear(); } catch { /* about:blank */ } });
  try { await p.reload(); } finally { await p.removeScriptToEvaluateOnNewDocument(s.identifier).catch(() => {}); }
};
const DB = 'http://127.0.0.1:9000';
export const dbPut = (path, v) => fetch(`${DB}/${path}.json?ns=demo-arcade-default-rtdb`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });
export const flags = p => ev(p, 'window.__district.harbor().flags');
// ATM-A Group 0 — THE 20-CYCLE MEMORY CHECK reads the heap WITHOUT V8's compiled code. Runtime.getHeapUsage counted the JIT's
// optimized code too, which grows with how long + how fast the page has run (heap snapshots at cycle 2 vs 20: +6.2 MB of code —
// 1,098 InstructionStreams — vs +0.35 MB of JS objects): +4.3 MB here, +6.4 in the cloud on the same build. A snapshot (it runs a
// full GC first) split by node type: everything but 'code' still counts — JS objects, strings, closures, the DOM, Blink's objects.
export async function heapNoCode(cdp) {
  const chunks = [];
  const on = c => chunks.push(c.chunk);
  cdp.on('HeapProfiler.addHeapSnapshotChunk', on);
  try { await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false, captureNumericValue: false }); } finally { cdp.off('HeapProfiler.addHeapSnapshotChunk', on); }
  const s = JSON.parse(chunks.join('')); chunks.length = 0;
  const m = s.snapshot.meta, nf = m.node_fields.length, types = m.node_types[0], iT = m.node_fields.indexOf('type'), iS = m.node_fields.indexOf('self_size');
  let total = 0, code = 0;
  // (CITY H1: by constructor too — a red MEMORY check names what grew (heapGrowth); the cloud's +38.7 MB on CITY G never reproduced here)
  const iN = m.node_fields.indexOf('name'), by = new Map();
  for (let i = 0; i < s.nodes.length; i += nf) { const sz = s.nodes[i + iS], ty = types[s.nodes[i + iT]]; total += sz; if (ty === 'code') code += sz; else { const k = `${ty}:${String(s.strings[s.nodes[i + iN]] || '').slice(0, 40)}`; by.set(k, (by.get(k) || 0) + sz); } }
  return { total, code, rest: total - code, by };
}
/** CITY H1: the top growths between two heapNoCode() readings → 'name +MB · …' */
export function heapGrowth(a, b, n = 8) {
  const d = [];
  for (const [k, v] of b.by || []) { const g = v - ((a.by && a.by.get(k)) || 0); if (g > 1e5) d.push([k, g]); }
  return d.sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, g]) => `${k} +${(g / 1e6).toFixed(2)}`).join(' · ') || 'nothing over 0.1 MB';
}
export const settled = (p, what = 'settled', ms = 15000) => waitFor(p, '!window.__district.harbor().pending && !window.__district.harbor().fading', what, ms);
export const GROUPS = new Map();
export const G = (name, fn) => { if (!GROUPS.has(name)) GROUPS.set(name, []); GROUPS.get(name).push(fn); };
export async function runGroup(name) {
  const fns = GROUPS.get(name);
  if (!fns) { errors.push(`unknown group ${name} (known: ${[...GROUPS.keys()].join(', ')})`); return; }
  const g0 = Date.now(); curGroup = name;
  for (const fn of fns) { try { await fn(); } catch (e) { errors.push(`FATAL [${name}] ${e.message}`); log('FAILED', name, e.message); } }
  log(`group ${name}: ${((Date.now() - g0) / 1000).toFixed(1)} s`);
}
