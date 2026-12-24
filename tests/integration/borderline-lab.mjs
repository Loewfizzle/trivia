// BORDERLINE — THE LAB, LOOKED AT (docs/borderline.md "THE PROOF"): the real page in a real browser, its clock moved by hand (stage.js#play) so every picture is the same moment every
// time. No emulators, no server: scripts/serve.mjs alone.
//   node tests/integration/borderline-lab.mjs "<chrome>" [--base http://localhost:5273] [--out <folder>] [--only open,spin,chad,tells,wave,end,sizes,checks] [--size 402x874] [--dsf 3] [--part sizes,names,tags,skips,hidden,context,calm,finger,late]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
const BASE = opt('base', 'http://localhost:5273'), OUT = opt('out', ''), ONLY = opt('only', '').split(',').filter(Boolean), SIZE = opt('size', '402x874').split('x').map(Number), DSF = Number(opt('dsf', 3));
if (OUT) mkdirSync(OUT, { recursive: true });
const want = k => !ONLY.length || ONLY.includes(k);
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: [] });
let bad = 0, n = 0; const ok = (c, what) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}`); };
export async function open(qs, size = SIZE, more = {}) {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage(), errs = [], asked = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); // THE DOOR: this page + its files, the fonts, three.js — nothing else ever leaves a test's browser (BACK on the opener goes to /: the site's own page would sign in to the real Firebase)
  const mine = u => /^(data|blob|about):/.test(u) || (u.startsWith(BASE) && !/\/api\//.test(u) && new URL(u).pathname !== '/') || /^https:\/\/(cdn\.jsdelivr\.net\/npm\/three@|fonts\.(googleapis|gstatic)\.com\/)/.test(u); let fails = more.fails || 0;
  await p.setRequestInterception(true); p.on('request', r => { const u = r.url(); asked.push(u); if (!mine(u) || (more.fail && fails > 0 && more.fail.test(u) && fails--)) r.abort(); else r.continue(); });
  await p.setViewport({ width: size[0], height: size[1], deviceScaleFactor: more.dsf || DSF, isMobile: true, hasTouch: true }); if (more.calm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(`${BASE}/borderline-lab?${qs}`, { waitUntil: 'load' }); await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 25000 }); await p.evaluate('document.fonts.ready'); if (!more.fail) await p.waitForFunction('window.__bl.loaded()', { timeout: 25000 });      // (the clock by hand never waits for a file: every map first)
  const go = { p, errs, asked, ev: js => p.evaluate(js), play: ms => p.evaluate(m => window.__bl.play(m), ms),
    /** play on until the step `phase` (question `q`) has begun, then `ms` more */
    async until(phase, q = null, ms = 0) { await p.evaluate((ph, q_) => { const s = window.__bl; for (let i = 0; i < 9000; i++) { const r = s.run(); if (r.phase === ph && (q_ == null || r.q === q_)) return; s.play(16.667); } throw new Error(`never reached ${ph}`); }, phase, q); if (ms) await go.play(ms); },
    start: () => p.evaluate(async () => { window.__bl.play(1); window.__bl.go(1); for (let i = 0; i < 300 && window.__bl.run().phase === 'open'; i++) { await new Promise(r => setTimeout(r, 50)); window.__bl.play(1); } }),
    pick: right => p.evaluate(w => { const s = window.__bl, a = s.run().stops[s.run().i].asks[s.run().q]; return s.answer(w ? a.right : (a.right + 1) % 4); }, right),
    async shot(name) { await new Promise(r => setTimeout(r, 700)); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => { window.__bl.draw(); r(); }))); if (OUT) await p.screenshot({ path: join(OUT, `${name}.png`) }); }, close: () => ctx.close() };
  return go;
}
const jobs = {
  async open() { const g = await open('country=chad&seed=a'); await g.shot('01-opener'); await g.close(); },
  async spin() { const g = await open('country=chad&seed=a'); await g.start(); await g.play(900); await g.shot('02-spin-whip'); await g.play(1250); await g.shot('03-spin-slowing'); await g.play(700); await g.shot('04-spin-nearly'); await g.play(1050); await g.shot('05-the-drop'); await g.close(); },
  async tells() {
    for (const [c, a, b] of [['chad', true, true], ['chad', false, false], ['turkey', false, false]]) { const g = await open(`country=${c}&stops=1&seed=a`), k = `${c}-${a ? 'right' : 'wrong'}`; await g.start(); await g.until('q', 0, 1200); await g.pick(a); await g.until('tell', 0, 1000); await g.shot(`20-tell-country-${k}`); await g.until('q', 1, 900); await g.pick(b); await g.until('tell', 1, 480); await g.shot(`21-tell-capital-${k}-a-race`); await g.play(500); await g.shot(`22-tell-capital-${k}-b`); await g.play(450); await g.shot(`23-tell-capital-${k}-c`); await g.close(); }
  },
  async wave() { const g = await open('country=chad&stops=1&seed=a'); await g.start(); await g.until('q', 0, 1200); await g.pick(true); await g.until('turn'); for (let i = 0; i < 8; i++) { await g.shot(`30-wave-${i + 1}`); await g.play(300); } await g.close(); },
  async small() { const g = await open('country=chad&stops=1&seed=a&wave=small'); await g.start(); await g.until('q', 0, 1200); await g.pick(true); await g.until('q', 1, 500); await g.shot('31-wave-small'); await g.close(); },
  async end() { const g = await open('country=chad&seed=a&autoplay=mix'); await g.until('end', null, 600); await g.shot('40-the-end'); await g.close(); },
};
for (const c of ['australia', 'brazil', 'chad', 'chile', 'japan', 'mongolia', 'nepal', 'norway', 'qatar', 'rwanda', 'slovenia', 'turkey']) jobs[c] = async () => { const g = await open(`country=${c}&stops=1&seed=a`); await g.start(); await g.until('q', 0, 1600); await g.shot(`10-${c}-country`); await g.pick(true); await g.until('q', 1, 1600); await g.shot(`11-${c}-capital`); await g.close(); };
const NAMED = Object.keys(jobs), run = ONLY.length ? NAMED.filter(want) : [];
// (four pages at a time: the clock is by hand, so a busy machine changes nothing in them)
const queue = [...run]; await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const k = queue.shift(); try { await jobs[k](); ok(true, k); } catch (e) { ok(false, `${k}: ${e.message}`); } } }));
if (!ONLY.length || ONLY.includes('checks')) await (await import('./borderline-checks.mjs')).checks({ open, ok, part: opt('part', '') ? opt('part').split(',') : null });
await browser.close(); console.log(`${n - bad} of ${n}`); process.exit(bad ? 1 : 0);
