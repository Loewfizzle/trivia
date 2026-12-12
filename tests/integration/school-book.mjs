// THE SCHOOL-BOOK FIX (Dec 8 2026) — THE SCHOOL-CHROMEBOOK PROFILE (&weakdev: a webdriver page is never judged weak without it): the city on a school Chromebook (ChromeOS Chrome, 2 or 4 cores, 4 GB,
// 1366×768 or 1517×852 at dpr 1 / 0.9, the CPU throttled 4×–6×, a December school-hours afternoon = Christmas on) through its four moments:
// THE LOAD (the reveal + its first seconds) → A RESIZE (the other size: a maximise / a zoom) → A TAP TO PLAY (the games shelf) → IDLE (--idle s).
// Each phase prints its frames (the longest, the count over 50 ms, every gap ≥ 1.5 s) + the page's long tasks; the whole run prints what the reveal
// waited for (the load log's reveal row: the bakes in or not) and every STALL row the page tried to send. A gap ≥ 1.5 s anywhere = the run FAILS.
//   node school-book.mjs "<chromium>" [--size 1517x852] [--dpr 0.9] [--cores 2] [--mem 4] [--cpu 6] [--idle 300] [--when 2026-12-08T13:59]
//        [--resize 1366x768] [--names] [--prof] [--base http://localhost:5173] [--qs '&x=1'] [--live] [--wx 2200] [--flip]
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const SIZE = String(opt('size', '1517x852')).split('x').map(Number), DPR = Number(opt('dpr', 0.9)), CORES = Number(opt('cores', 2)), MEM = Number(opt('mem', 4));
const CPU = Number(opt('cpu', 6)), IDLE = Number(opt('idle', 300)), WHEN = String(opt('when', '2026-12-08T13:59')), QS = String(opt('qs', ''));
const RESIZE = String(opt('resize', SIZE[0] === 1366 ? '1517x852' : '1366x768')).split('x').map(Number), NAMES = argv.includes('--names');
const BASE = String(opt('base', process.env.E2E_BASE || 'http://localhost:5173')), sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = `Mozilla/5.0 (X11; CrOS x86_64 16181.61.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36`;
const GAP = 1500, SLOW = 50;
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 900000, realCompositor: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage(), cdp = await p.target().createCDPSession();
await p.setViewport({ width: SIZE[0], height: SIZE[1], deviceScaleFactor: DPR });
await p.setUserAgent(UA);
await p.evaluateOnNewDocument(`Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => ${CORES}, configurable: true }); Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => ${MEM}, configurable: true });`);
await p.evaluateOnNewDocument(`(() => { try { localStorage.setItem('nd:entered', '1'); } catch {} const W = window.__sb = { f: [], lt: [], shown: 0 }; let last = 0;
  const tick = () => { const n = performance.now(); if (last) W.f.push([n, n - last]); if (W.f.length > 60000) W.f.shift(); last = n;
    if (!W.shown) { try { const d = window.__district; if (d && d.loadProbe && d.loadProbe() && d.loadProbe().shown && !document.getElementById('boot')) W.shown = n; } catch {} }
    requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) W.lt.push([e.startTime, e.duration, (e.attribution && e.attribution[0] && e.attribution[0].containerSrc) || '']); }).observe({ type: 'longtask', buffered: true }); } catch {}
  W.loaf = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration >= 400) W.loaf.push([e.startTime, e.duration, (e.scripts || []).slice().sort((a, b) => b.duration - a.duration).slice(0, 3).map(x => (x.invoker || x.invokerType) + ' ' + (x.sourceFunctionName || '') + ' ' + String(x.sourceURL || '').split('/').pop().split('?')[0] + ' ' + Math.round(x.duration)).join(' / ')]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch {} })()`);
const stalls = [];
p.on('request', r => { if (/\/api\/log/.test(r.url())) { const d = r.postData() || ''; if (/stall/i.test(d)) stalls.push(d.slice(0, 600)); } });
const errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 200)));
await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
// (THE STALL FIX PASS — the Dec 11 ChromeOS row: --live = the real clock + the LIVE weather path (no &when / &tz / &at — any of them is a preview
//  clock that never asks /api/sky); --wx <ms> = /api/sky answered that late (the row's "wx asked: HTTP 200 in 2194 ms") with a real answer for a
//  fixed area (Grand Rapids, ?lat&lon — the local server has no Vercel geo headers). Only that request is paused (CDP Fetch with one pattern).)
const LIVE = argv.includes('--live'), WXMS = Number(opt('wx', -1));
if (WXMS >= 0) {
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/sky*', requestStage: 'Request' }] });
  cdp.on('Fetch.requestPaused', e => { setTimeout(() => { const u = new URL(e.request.url); u.searchParams.set('lat', '42.96'); u.searchParams.set('lon', '-85.67'); cdp.send('Fetch.continueRequest', { requestId: e.requestId, url: u.href }).catch(() => {}); }, WXMS); });
}
let fails = 0;
const marks = {};
// --prof: the CPU profile of each phase, and every frame ≥ 700 ms named by its heaviest functions (the profile's clock found by sbMark)
const PROF = argv.includes('--prof');
if (PROF) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); }
function heavy(prof, t0, t1, n = Number(opt('top', 9))) {
  const by = new Map(prof.nodes.map(x => [x.id, x])), par = new Map(); for (const x of prof.nodes) for (const c of x.children || []) par.set(c, x.id);
  const tot = new Map(); let t = prof.startTime; const name = x => `${x.callFrame.functionName || '(anonymous)'}${x.callFrame.url ? ` ${x.callFrame.url.split('/').pop().split('?')[0]}:${x.callFrame.lineNumber + 1}` : ''}`;
  for (let i = 0; i < prof.samples.length; i++) { const d = prof.timeDeltas[i]; t += d; if (t < t0 || t > t1) continue; const nd = by.get(prof.samples[i]); const seen = new Set(); for (let k = nd.id; k != null; k = par.get(k)) { const m = name(by.get(k)); if (!seen.has(m)) { seen.add(m); tot.set(m, (tot.get(m) || 0) + d); } } }
  return [...tot].sort((x, y) => y[1] - x[1]).filter(([k]) => !/^\((root|idle|program|garbage collector)\)/.test(k) && !/^(frame|tick|\(anonymous\)) /.test(k)).slice(0, n).map(([k, v]) => `${k} ${(v / 1000).toFixed(0)}`);
}
let profAt = null;
const profStart = async () => { if (!PROF) return; await cdp.send('Profiler.start'); profAt = await p.evaluate(`(() => { const sbMark = function sbMark() { const t = performance.now(); while (performance.now() - t < 40); return t; }; return sbMark(); })()`).catch(() => null); };
async function profStop() {
  if (!PROF) return null; const { profile } = await cdp.send('Profiler.stop');
  const ids = new Set(profile.nodes.filter(x => x.callFrame.functionName === 'sbMark').map(x => x.id)); let t = profile.startTime, m0 = null;
  for (let i = 0; i < profile.samples.length; i++) { t += profile.timeDeltas[i]; if (ids.has(profile.samples[i])) { m0 = t; break; } }
  return m0 == null || profAt == null ? null : { profile, at: pageT => m0 + (pageT - profAt) * 1000 };
}
async function phase(name, from, to) {
  const P = await profStop();
  const R = await p.evaluate(`({ f: window.__sb.f, lt: window.__sb.lt })`);
  const fs = R.f.filter(x => x[0] > from && x[0] <= to), ms = fs.map(x => x[1]);
  const gaps = fs.filter(x => x[1] >= GAP), max = ms.length ? Math.max(...ms) : 0, slow = ms.filter(x => x > SLOW).length;
  const sorted = [...ms].sort((a, c) => a - c), p95 = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : 0;
  const lts = R.lt.filter(x => x[0] > from - 2000 && x[0] <= to).sort((a, c) => c[1] - a[1]).slice(0, 5);
  console.log(`${name}: ${ms.length} frames · longest ${max.toFixed(0)} ms · p95 ${p95.toFixed(0)} · over ${SLOW} ms: ${slow} · gaps ≥ ${GAP / 1000} s: ${gaps.length}${gaps.length ? ' ✗' : ' ✓'}`);
  for (const g of gaps) console.log(`   ✗ a ${g[1].toFixed(0)} ms gap @ ${((g[0] - from) / 1000).toFixed(1)} s`);
  if (P) for (const g of fs.filter(x => x[1] >= 700).sort((a, c) => c[1] - a[1]).slice(0, 4)) console.log(`   ${g[1].toFixed(0)} ms @ ${((g[0] - from) / 1000).toFixed(1)} s: ${heavy(P.profile, P.at(g[0] - g[1]), P.at(g[0])).join(' | ')}`);
  if (lts.length) console.log(`   long tasks: ${lts.map(x => `${x[1].toFixed(0)} ms @ ${((x[0] - from) / 1000).toFixed(1)} s`).join(' · ')}`);
  { const lf = await p.evaluate(`window.__sb.loaf`); for (const x of lf.filter(x => x[0] > from - 2000 && x[0] <= to && x[1] >= 600)) console.log(`   LoAF ${Math.round(x[1])} ms @ ${((x[0] - from) / 1000).toFixed(1)} s: ${x[2]}`); }
  if (gaps.length) fails++;
  return { max, slow, gaps: gaps.length };
}
const now = () => p.evaluate('performance.now()');
console.log(`THE SCHOOL-BOOK PROFILE: ${SIZE.join('×')} dpr ${DPR} · ${CORES} cores · ${MEM} GB · CPU ${CPU}× · ${WHEN}`);
// ---- 1. THE LOAD
if (PROF) await cdp.send('Profiler.start');
await p.goto(guardUrl(`${BASE}/?emu&slot=sb${LIVE ? '' : `&when=${WHEN}&tz=America/Detroit&at=42.96,-85.67`}&weakdev${QS}`, 'school-book.mjs'), { waitUntil: 'domcontentloaded', timeout: 120000 });
if (PROF) { await cdp.send('Profiler.stop'); await profStart(); }
for (let e = Date.now() + 120000; Date.now() < e && !(await p.evaluate('window.__sb.shown').catch(() => 0));) await sleep(250);
const shown = await p.evaluate('window.__sb.shown');
// (THE STALL FIX PASS — --flip: the Dec 11 ChromeOS row's dock FLIP-FLOP replayed — the title's foot 22 pt up at +0.65 s after the reveal, back at
//  +2.44 s (dock 506 → 484 → 506 at 1300 × 596): what moved it there was not found on this machine; the city must take it without a stall)
if (argv.includes('--flip')) await p.evaluate(`(() => { const r = document.querySelector('.title-screen'); if (!r) return; setTimeout(() => { r.style.paddingBottom = '42px'; }, 650); setTimeout(() => { r.style.paddingBottom = ''; }, 2440); })()`);
const L = await p.evaluate(`(() => { try { const h = window.__district.harbor(); const ll = h && h.loadLog; const rows = (ll && (ll.rows || ll)) || []; const r = rows.find(x => x.kind === 'reveal'); return { reveal: r ? { t: r.t, msg: r.msg } : null, tier: h ? (typeof h.tier === 'function' ? h.tier() : h.tier != null ? h.tier : (h.debug ? h.debug().tier : '?')) : '?', bakes: h && h.bakes }; } catch (e) { return { err: String(e) }; } })()`);
console.log(`THE REVEAL: at ${(shown / 1000).toFixed(1)} s of the page · ${L.reveal ? `${L.reveal.msg} (t ${L.reveal.t})` : JSON.stringify(L)} · tier ${L.tier} · bakes ${L.bakes}`);
const preR = await p.evaluate(`window.__sb.f.filter(x => x[0] <= window.__sb.shown).reduce((m, x) => Math.max(m, x[1]), 0)`);
console.log(`   before the reveal (under the boot screen): the longest frame ${preR.toFixed(0)} ms (not seen — the boot screen covers it)`);
{ const lf = await p.evaluate(`window.__sb.loaf.filter(x => x[0] <= window.__sb.shown)`); for (const x of lf.filter(x => x[1] >= 500)) console.log(`   LoAF ${Math.round(x[1])} ms @ ${(x[0] / 1000).toFixed(1)} s of the page: ${x[2]}`); }
await sleep(25000);
marks.load = await phase('THE LOAD (the reveal + 25 s)', shown, await now());
// (THE STALL FIX PASS: --names prints the load log right after THE LOAD — the city's own lines (loadLog.lines), before the tap leaves the title)
if (NAMES) { const lr = await p.evaluate(`(() => { try { return window.__district.harbor().loadLog.lines; } catch (e) { return ['(no load log: ' + e + ')']; } })()`); console.log('THE LOAD LOG:\n   ' + [].concat(lr || []).join('\n   ')); }
if (PROF) { const pre = await p.evaluate('window.__sb.f.filter(x => x[0] <= window.__sb.shown && x[1] >= 700)'); if (pre.length) console.log(`   (frames ≥ 700 ms before the reveal: ${pre.map(x => Math.round(x[1])).join(', ')})`); }
// ---- 2. A RESIZE
await profStart();
let t = await now();
await p.setViewport({ width: RESIZE[0], height: RESIZE[1], deviceScaleFactor: DPR });
await sleep(15000);
marks.resize = await phase(`A RESIZE (${SIZE.join('×')} → ${RESIZE.join('×')}, 15 s)`, t, await now());
// ---- 3. A TAP TO PLAY
await profStart();
t = await now();
await p.evaluate(`(() => { const e = document.querySelector('.nd-tab-play'); if (!e) return; const r = e.getBoundingClientRect(), o = { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 1, isPrimary: true, pointerType: 'mouse' }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.dispatchEvent(new MouseEvent('click', o)); })()`);
const shelf = await (async () => { for (let e = Date.now() + 15000; Date.now() < e;) { if (await p.evaluate("!!document.querySelector('.nd-shelf-sheet.is-in')")) return true; await sleep(100); } return false; })();
await sleep(8000);
marks.play = await phase(`A TAP TO PLAY (the shelf ${shelf ? 'opened' : 'NEVER opened ✗'}, 8 s)`, t, await now());
if (!shelf) fails++;
await p.keyboard.press('Escape'); await sleep(1500);
// ---- 4. IDLE
await profStart();
t = await now();
await sleep(IDLE * 1000);
marks.idle = await phase(`IDLE (${IDLE} s)`, t, await now());
console.log(`STALL rows the page sent: ${stalls.length}${stalls.length ? '' : ' ✓'}`); for (const s of stalls) { let t = s; try { t = JSON.parse(s).r.text; } catch { /* raw */ } const ln = String(t).split('\n'); console.log(`   ${ln.filter(x => /stalled|STALL|cause|last|long task|import/i.test(x)).slice(0, 14).join('\n   ')}`); }
{ const tl = await p.evaluate(`(() => { try { return window.__district.harbor().turns; } catch { return null; } })()`); if (tl) console.log(`ONE AT A TIME (turns.js): ${tl.log.join(' · ')}${tl.waiting.length ? ` · STILL WAITING ${tl.waiting.join(', ')}` : ''}`); }
if (errs.length) console.log(`page errors: ${errs.length}\n   ${errs.slice(0, 5).join('\n   ')}`);
await b.close();
console.log(fails ? `FAIL — ${fails} phase(s) with a gap ≥ ${GAP / 1000} s` : 'OK — no gap ≥ 1.5 s in any phase');
process.exit(fails ? 1 : 0);
