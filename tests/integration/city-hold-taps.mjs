// THE HELD VIEW ON A SLOW PHONE (the owner, Dec 21 2026 — docs/harbor.md "THE HELD PICTURE'S SAFETY"): the held picture may now wait up to 8 s on screen while
// the new view bakes — THE CITY + THE DOCK ANSWER THE WHOLE TIME. A phone at 8× CPU, its box changed while hidden, shown again: past the old 4 s the picture is
// still held; a tap on the sign's letter and a tap on the dock's BOARD both act under it; the picture lets go within 8 s on screen + a frame, onto the new camera.
//   node tests/integration/city-hold-taps.mjs "<chromium>" [--cpu 8]   (the emulators + scripts/serve.mjs --emu; E2E_BASE)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';
const argv = process.argv.slice(2), CPU = Number(argv.includes('--cpu') ? argv[argv.indexOf('--cpu') + 1] : 8);
const BASE = process.env.E2E_BASE || 'http://localhost:5173', sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, what) => { if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
const br = await puppeteer.launch({ executablePath: argv[0], headless: 'new' });
const p = await noticeSeen(await br.newPage());
const errs = []; p.on('pageerror', e => errs.push(e.message));
const VP = h => p.setViewport({ width: 402, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await VP(659);
await (await p.createCDPSession()).send('Emulation.setCPUThrottlingRate', { rate: CPU });
await p.evaluateOnNewDocument(() => {
  let fake = null;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => fake || 'visible' });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => fake === 'hidden' });
  window.__hide = on => { fake = on ? 'hidden' : null; document.dispatchEvent(new Event('visibilitychange')); };
  try { localStorage.setItem('nd:entered', '1'); } catch { /* fine */ }
});
const ev = js => p.evaluate(js).catch(() => null);
const waitFor = async (js, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(js)) return true; await sleep(30); } return false; };
const HOLD = 'window.__district.loadProbe().hold';
await p.goto(guardUrl(`${BASE}/?emu&slot=ht${Date.now() % 10000}&when=2026-11-10T20:30&wx=clear&city=2`, 'city-hold-taps'), { waitUntil: 'domcontentloaded' });
ok(await waitFor("!!(window.__district && window.__district.loadProbe && window.__district.loadProbe().shown) && !document.getElementById('boot')", 90000), 'the city is up');
await sleep(6000);
/** hidden, the box changed, shown again → 4.3 s into the return */
async function back(h) {
  await ev('window.__hide(true)'); await sleep(600); await VP(h); await sleep(1500);
  await ev("(() => { const R = window.__ht = { t0: performance.now(), go: 0, same: null }; window.__hide(false); (function f() { const q = window.__district && window.__district.loadProbe(); if (!q) return; if (!q.hold) { R.go = Math.round(performance.now() - R.t0); R.same = q.cams.now === q.cams.baked; } else requestAnimationFrame(f); })(); })()");
  await sleep(4300);
}
await back(712);
const at = () => ev('Math.round(performance.now() - window.__ht.t0)');
const box = sel => ev(`(() => { const e = document.querySelector('${sel}'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
const h1 = await ev(HOLD), t1 = await at();
const L0 = await ev("[...document.querySelectorAll('.nd-sign .ndl')].map(e => e.classList.contains('on') ? 1 : 0).join('')");
const l = await box('.nd-sign .ndl.on');
if (l) await p.touchscreen.tap(l[0], l[1]);
const lit = await waitFor(`[...document.querySelectorAll('.nd-sign .ndl')].map(e => e.classList.contains('on') ? 1 : 0).join('') !== '${L0}'`, 2500);
ok(h1 === 1 && lit, `${t1} ms after the return (the picture ${h1 ? 'still held' : 'already gone'}): a tap on the city's sign ACTS (the letter ${lit ? 'answered' : 'dead'})`);
await waitFor('window.__ht.go > 0', 12000);
const R = await ev('window.__ht');
ok(R && R.go > 0 && R.go <= 8900 && R.same, `the picture let go ${R && R.go} ms after the return (8 s on screen at most, + a frame at ${CPU}×); the city's new camera in: ${R && R.same}`);
await sleep(3000);
await back(659);
const h2 = await ev(HOLD), t2 = await at(), b = await box('.nd-tab-board');
if (b) await p.touchscreen.tap(b[0], b[1]);
const open = await waitFor("document.body.classList.contains('bd-on') || !!document.querySelector('.bd-screen, .bd-board')", 10000);
ok(h2 === 1 && open, `${t2} ms after a second return (${h2 ? 'still held' : 'already gone'}): the dock's BOARD opens`);
ok(!errs.length, `no page errors${errs.length ? ` — ${errs.join(' | ')}` : ''}`);
await br.close();
process.exit(bad ? 1 : 0);
