// SIDEWAYS U11 — THE NUCLEAR MOMENT in a real browser (docs/sideways.md "U11"; its clock: js/games/sideways/nuke.js, its picture: view.js#nukeFrame): a streak of 10 (20 · 30) → a dark beat,
// a wall of light up the screen, THE NUCLEAR WORLD behind it, and back.
//   node tests/integration/sideways-nuclear.mjs "<chromium>" [<shots folder>] [--only=first,late,<a case>,words,shots] [--looks=night,day] [--base=http://localhost:5173]
//   first   a fresh device's very first run in every zone, the tap the frame it can be given, no ?streak=: the run's own streak stands at 9, the next REAL link (a PERFECT, a near miss,
//           a clean jump: the engine's) makes it 10 → every beat at its time; nothing compiled, nothing uploaded
//   late    its painted sky 8 s late, by day: the drive starts all the same, the moment comes without it, nothing goes onto the GPU while he drives, between two runs it lands
//   gear · zone · mouth · lost · crash · pause · watch · context · daily · twenty · again · tunnel · share · calm   what else happens meanwhile, one case each
//   words   NUCLEAR · UNSTOPPABLE · IMPOSSIBLE whole at 375 · 390 · 430, ≥ 16 px from both sides
//   shots   (with a shots folder) the picture itself at its own moments — LOOK at them
// EVERY FRAME is read off the page (view.info().nuke) on the PICTURE's clock, so a slow machine's frames are only further apart. u = s since it was lit.
// The page is the LOCAL server's (NEVER THE LIVE SITE).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { NUKE } from '../../js/games/sideways/nuke.js';
import { createRun, resetRun, tick, tuneOf, logOf, ST_RUN } from '../../js/games/sideways/engine.js';
import { createBot } from '../../js/games/sideways/bot.js';

const argv = process.argv.slice(2).filter(a => !a.startsWith('--')), arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const OUT = argv[1] || '', BASE = arg('base', 'http://localhost:5173'), ONLY = arg('only', '').split(',').filter(Boolean), LOOKS = arg('looks', 'night,day').split(',');
const want = n => !ONLY.length || ONLY.includes(n) || (ONLY.includes('cases') && !['first', 'late', 'words', 'shots'].includes(n));
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
const fails = []; let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 40000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(40); } return false; };
/** two pages at a time (the frames' order on the picture's clock is what is read, never the machine's speed) */
async function pool(jobs, n = 2) { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const j = q.shift(); try { await j(); } catch (e) { ok(false, `a case broke off: ${String(e.message || e).slice(0, 200)}`); } } })); }
const f2 = x => (x == null || !Number.isFinite(x) ? '—' : x.toFixed(2)), F = 1 / 60;

/** in the page before its own code: the recorder — one row a drawn frame — + the streak's hand (`want` n: the run's count held at n; the picture, the words and the sounds read nothing else.
 *  `link`: it stands at 9 until the ENGINE gives the next link) + a page put away (no frames, hidden) */
const WATCH = () => {
  const W = window.__n = { on: false, L: [], ev: [], want: -1, link: 0, away: false, frames: null, H: () => window.__sw || window.__swPlay, set(n) { const k = W.H().R.sk; k.n = n; k.lvl = n >= 10 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0; } };
  const raf = window.requestAnimationFrame.bind(window), owed = []; let seen = null, last = -1;
  window.requestAnimationFrame = cb => (W.away ? owed.push(cb) : raf(cb));
  W.put = v => { W.away = v; if (!v) for (const cb of owed.splice(0)) raf(cb); document.dispatchEvent(new Event('visibilitychange')); };
  Object.defineProperty(document, 'hidden', { get: () => W.away }); Object.defineProperty(document, 'visibilityState', { get: () => (W.away ? 'hidden' : 'visible') });
  const look = () => {
    raf(look);
    const s = W.H(), v = s && s.view; if (!v || !s.D || s.state() === 'load' || W.away) return;
    if (v !== seen) { seen = v; for (const e of ['gear', 'streak', 'mark']) v.fx.on(e, p => W.ev.push([e, s.R.car.t, e === 'streak' ? p.level : e === 'mark' ? p.n : p.stage, !!p.demo])); }
    if (W.on && s.D[7] !== last) { last = s.D[7]; const i = v.info(), d = v.districtInfo(), h = s.hud ? s.hud.info() : null; W.L.push({ t: s.D[7], k: s.R.car.t, st: s.state(), n: s.R.sk.n, z: d.district, black: d.city.black, surge: d.city.surge, pics: i.nuke.pics, tex: i.textures, ...i.nuke, call: h ? h.call : 0, else_: !h || h.perfect || h.gear || h.esc, box: s.hud && s.hud.words ? Array.from(s.hud.words) : [] }); }
    if (s.state() === 'run') {
      const k = s.R.sk;
      if (W.link === 1) { if (k.n < 9) W.set(9); if (k.n === 9) { k.scr = 1; W.link = 2; } } else if (W.link === 2) { if (k.n >= 10) W.link = 3; else { if (k.n < 9) W.set(9); k.scr = 1; } }
      if (W.want >= 0) { W.set(W.want); k.scr = 1; }   // (`scr`: a scrape already counted — the ghost's own would take the streak away)
    }
  };
  raf(look);
};
/** the tap of somebody who cannot wait: a press + a lift on the picture in the first frame that takes one */
const TAP = () => { const f = () => { const s = window.__sw; if (s && s.state() === 'ready') { window.__readyAt = window.__readyAt || performance.now(); const g = document.querySelector('.sw-stage'), o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: 195, clientY: 600 }; g.dispatchEvent(new PointerEvent('pointerdown', o)); g.dispatchEvent(new PointerEvent('pointerup', o)); } if (!(s && s.state() === 'run')) requestAnimationFrame(f); }; requestAnimationFrame(f); };
async function open(q, { page = 'sideways-lab', w = 390, h = 844, init = null, calm = false, net = null } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (calm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  if (net) await net(p);
  await p.evaluateOnNewDocument(WATCH); if (init) await p.evaluateOnNewDocument(init);
  await p.goto(guardUrl(`${BASE}/${page}?${q}`, page), { waitUntil: 'load' });
  return { p, errs, close: () => ctx.close() };
}
const done = async (t, name) => { ok(!t.errs.length, `${name}: no page error (${t.errs[0] || 'clean'})`); await t.close(); };
const at = tk => `(() => { const s = window.__n.H(); return !!s && !!s.R && s.state() === 'run' && s.R.car.t >= ${tk}; })()`;
const rec = p => p.evaluate(() => { const W = window.__n; W.L = []; W.ev = []; W.on = true; });
const hold = (p, n) => p.evaluate(n => { window.__n.want = n; }, n);
const rows = p => p.evaluate(() => ({ L: window.__n.L, ev: window.__n.ev }));
/** wait until it has been lit for `u` s on the picture's own clock (after = lit later than that) */
const until = (p, u, after = -1, ms = 40000) => waitFor(p, `(() => { const s = window.__n.H(), n = s.view.info().nuke; return n.lit > ${after} && s.D[7] - n.lit >= ${u}; })()`, ms);
const gone = (p, ms = 20000) => waitFor(p, '(() => { const L = window.__n.L; return L.some(r => r.lit >= 0) && L[L.length - 1].lit < 0; })()', ms);
/** the moments of a recording: [{ lit, L: its rows + u }], each up to its end; `end` = s from its lighting to the first frame without it. `u` is the moment's OWN clock: it stands in a pause and in a crash (its `lit` moves along) */
function moments(L) {
  const out = [];
  L.forEach((r, i) => { const m = out[out.length - 1]; if (r.lit >= 0 && (!m || m.end != null || r.t - r.lit < m.L[m.L.length - 1].u - 0.05)) out.push({ lit: r.lit, L: [], end: null, next: L.length }); const c = out[out.length - 1]; if (r.lit >= 0) c.L.push({ ...r, u: r.t - r.lit }); else if (c && c.end == null) { { const z = c.L[c.L.length - 1]; c.end = z.u + r.t - z.t; } c.next = i; } });
  return out;
}
const first = (m, f) => { const r = m.L.find(f); return r ? r.u : NaN; }, span = (m, a, z) => m.L.filter(r => r.u >= a && r.u <= z), low = (l, k) => Math.min(...l.map(r => r[k])), high = (l, k) => Math.max(...l.map(r => r[k]));
const ghost = (q, o) => open(`bot=ace&${q}`, o);

if (want('first')) await pool(LOOKS.flatMap(look => ['clear', 'fog', 'snow', 'storm', 'tunnel'].map(zone => async () => {
  const name = `FIRST ${look}, ${zone}`, t = await open(`seed=5&look=${look}${zone === 'clear' ? '' : `&district=${zone}`}`, { init: TAP }), { p } = t;
  ok(await waitFor(p, at(1), 60000), `${name}: the first tap starts the drive`);
  await p.evaluate(() => { window.__sw.driver('ace'); window.__n.link = 1; }); await rec(p); await waitFor(p, at(60));
  const count = () => p.evaluate(() => { const i = window.__sw.view.info(), m = window.__sw.view.renderer.info.memory; return [m.textures, m.geometries, i.programs]; });
  const was = await count(), linked = await waitFor(p, 'window.__n.link === 3', 60000);
  const came = linked && await gone(p), now = await count(), { L, ev } = await rows(p), m = moments(L)[0], s = ev.filter(e => e[0] === 'streak' && e[2] === 3);
  ok(came && s.length === 1 && !s[0][3] && !!m, `${name}: the engine's own link, 9 → 10, lights it (the crossing at tick ${s.length ? s[0][1] : '—'}, ${s.length} event)`);
  if (m) {
    const dark = first(m, r => r.dark >= 0.95), p1 = first(m, r => r.p >= 1), sky = first(m, r => r.sky >= 0.999), all = first(m, r => r.world >= 0.999), stands = span(m, NUKE.reach + 2 * F, NUKE.life);
    ok(dark <= 0.1, `${name}: the dark beat ${f2(dark)} s after the link (asked: 0.1)`);
    ok(Math.abs(p1 - NUKE.reach) <= 2 * F + 1e-6, `${name}: the wall on the horizon at ${f2(p1)} s (asked: 0.40 ± 2 frames); the world whole at ${f2(all)}`);
    ok(sky <= 0.55 && m.L.every(r => r.pics === 2), `${name}: the painted sky whole at ${f2(sky)} s (asked: 0.55), both its pictures on the GPU (${low(m.L, 'pics')})`);
    ok(stands.length > 60 && low(stands, 'world') === 1, `${name}: … and it all stands to 4.5 s (${stands.length} frames, the least ${f2(low(stands, 'world'))})`);
    ok(m.end <= 5.6 && L.slice(m.next).every(r => !r.on && !r.world && !r.sky && !r.dark && !r.shown), `${name}: gone at ${f2(m.end)} s (asked: 5.6), nothing left of it`);
  }
  // (the word NUCLEAR is the HUD's: its two quads, four corners each, go up the first time it is said, as HOT's and ON FIRE's do on a run with no moment at all. Anything else would be the moment's own)
  ok(now[0] === was[0] && now[2] === was[2] && now[1] === was[1] + 2, `${name}: nothing uploaded, nothing compiled but the HUD word's own two quads (textures · geometries · programs ${was.join(' · ')} → ${now.join(' · ')})`);
  await done(t, name);
})));

if (want('late')) {
  // (the same page three times: once so the browser knows its shaders, once as it is, once with the two pictures held back 8 s; the day alone asks for the night's first sky)
  const name = 'LATE', LATE = /sky\/night-1(-flow)?\.webp/, q = 'seed=5&look=day';
  const net = ms => async p => { await p.setCacheEnabled(false); await p.setRequestInterception(true); p.on('request', r => (ms && LATE.test(r.url()) ? setTimeout(() => r.continue().catch(() => {}), ms) : r.continue().catch(() => {}))); };
  const z = await open(q, { init: TAP, net: net(0) }); await waitFor(z.p, at(1), 60000); await z.close();
  const a = await open(q, { init: TAP, net: net(0) }); await waitFor(a.p, at(1), 60000); const plain = await a.p.evaluate(() => window.__readyAt); await done(a, `${name}, the page as it is`);
  const t = await open(q, { init: TAP, net: net(8000) }), { p } = t;
  ok(await waitFor(p, at(1), 60000), `${name}: the first tap starts the drive`);
  await p.evaluate(() => { window.__sw.driver('ace'); }); await rec(p);
  const ready = await p.evaluate(() => window.__readyAt); ok(ready - plain <= 2000, `${name}: TAP TO DRIVE ${Math.round(ready)} ms after the page (${Math.round(plain)} without the wait; asked: at most 1.5 s more, + half a second for the machine)`);
  await waitFor(p, at(30)); await hold(p, 10); await until(p, 1); const lit = await p.evaluate(() => window.__sw.view.info().nuke);
  ok(lit.world === 1 && lit.pics < 2, `${name}: the moment all the same: world ${f2(lit.world)}, ${lit.pics} of its pictures in`);
  // (both answers are in the page — and wait)
  const inPage = await waitFor(p, "performance.getEntriesByType('resource').filter(r => /sky\\/night-1(-flow)?\\.webp/.test(r.name) && r.responseEnd > 0).length === 2", 30000);
  await sleep(600); await p.evaluate(() => { window.__sw.driver(null); window.__n.want = -1; });
  ok(inPage && await waitFor(p, "window.__sw.state() !== 'run'", 30000), `${name}: the pictures come while he drives (then he lets go)`);
  const landed = await waitFor(p, 'window.__sw.view.info().nuke.pics === 2', 20000), L = (await rows(p)).L, run = L.filter(r => r.st === 'run');
  ok(high(run, 'pics') < 2 && high(run, 'tex') === low(run, 'tex'), `${name}: nothing goes onto the GPU while he drives (${low(run, 'tex')} … ${high(run, 'tex')} textures over ${run.length} frames, ${high(run, 'pics')} of its pictures)`);
  const crash = L.filter(r => r.st === 'crash'); ok(landed && crash.every(r => r.pics < 2), `${name}: between two runs they land (by the '${(L.find(r => r.pics === 2) || {}).st || await p.evaluate(() => window.__sw.state())}' screen), not in the crash`);
  await p.evaluate(() => window.__sw.start()); await p.evaluate(() => window.__sw.driver('ace')); await rec(p); await waitFor(p, at(30)); await hold(p, 10); await until(p, 1);
  const r2 = await p.evaluate(() => window.__sw.view.info().nuke); ok(r2.sky === 1 && r2.pics === 2, `${name}: the next run's moment has its painted sky (${f2(r2.sky)})`);
  await done(t, name);
}

// ---- WHAT ELSE HAPPENS MEANWHILE: one case a page
const CASES = {
  // a GEAR UP, its bridge and its own bang
  async gear(look, name) { const t = await ghost(`seed=12&look=${look}`), { p } = t; await waitFor(p, '(() => { const s = window.__sw; return s && s.R && s.R.car.bridge === 1; })()', 60000); await rec(p); await hold(p, 10); await gone(p); const { L, ev } = await rows(p), m = moments(L)[0], g = ev.find(e => e[0] === 'gear'), r = g && m.L.find(x => x.k >= g[1]);
    ok(!!r && r.u > 0.5 && r.u < 4.4, `${name}: GEAR UP ${f2(r && r.u)} s into it, its event heard`); const s = span(m, 0.44, NUKE.life); ok(low(s, 'world') === 1 && Math.abs(m.end - NUKE.life - NUKE.melt) < 0.1, `${name}: it runs on: world ${f2(low(s, 'world'))} at the least, gone at ${f2(m.end)} s`); return t; },
  // … into the next zone (clear → fog, its name on the bridge)
  async zone(look, name) { const t = await ghost(`seed=10&from=1&look=${look}`), { p } = t; await waitFor(p, '(() => { const s = window.__sw; return s && s.R && s.R.car.bridge === 1; })()', 60000); await rec(p); await hold(p, 10); await gone(p); const { L } = await rows(p), m = moments(L)[0], s = span(m, 0.44, NUKE.life), z = [...new Set(m.L.map(r => r.z))];
    ok(z.length === 2, `${name}: the zone changes under it (${z.join(' → ')})`); ok(low(s, 'world') === 1, `${name}: it stands through it (world ${f2(low(s, 'world'))} at the least)`); return t; },
  // THE MOUTH's black (the test page's two corners before the city; its ghost: the stage's own test hook)
  async mouth(look, name) { const t = await open(`district=mouth&seed=7&look=${look}`, { page: 'sideways-play' }), { p } = t; await waitFor(p, "window.__swPlay && window.__swPlay.state() === 'ready'", 60000);
    await p.evaluate(async () => { const s = window.__swPlay; s.hooks({ testBot: 'ace' }); await import('/js/games/sideways/bot.js'); s.driver('ace'); }); await sleep(150); await p.evaluate(() => window.__swPlay.start()); await waitFor(p, at(230)); await rec(p); await hold(p, 10);
    await waitFor(p, at(600)); const { L } = await rows(p), m = moments(L), i = L.findIndex(r => r.black > 0), j = L.findIndex((r, k) => k >= i && r.lit < 0);
    ok(i > 0 && L[i].world === 1, `${name}: THE MOUTH's black begins ${f2(L[i] && L[i].t - L[i].lit)} s into it`); ok(j > 0 && L[j].t - L[i].t <= 0.35, `${name}: it is gone ${f2(j > 0 ? L[j].t - L[i].t : NaN)} s after the black began (asked: 0.35)`);
    ok(j > 0 && m.length === 1 && L.slice(j).every(r => r.lit < 0 && !r.shown) && L[L.length - 1].n === 10, `${name}: … and never back, the streak still ${L[L.length - 1].n} (${L.length - j} frames)`); return t; },
  // the streak lost to a scrape
  async lost(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; await waitFor(p, at(60)); await rec(p); await hold(p, 10); await until(p, 2); await p.evaluate(() => { const s = window.__sw, k = s.R.sk; window.__n.want = -1; k.n = 0; k.lvl = 0; k.why = 3; k.resets++; }); await gone(p);
    const { L, ev } = await rows(p), m = moments(L)[0], i = L.findIndex(r => r.lit >= 0 && r.n === 0), e = ev.find(x => x[0] === 'streak' && x[2] === 0); ok(!!e && m.end - (L[i].t - m.lit) <= 0.45, `${name}: the streak lost ${f2(L[i].t - m.lit)} s into it: gone ${f2(m.end - (L[i].t - m.lit))} s later (asked: 0.45)`); return t; },
  // a crash with the streak still on him (a car, a gap: over the edge he scrapes the barrier first, and that is `lost`): it stays as it is, then the OUT screen takes it, the next run has none
  async crash(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; await waitFor(p, at(120)); await rec(p); await hold(p, 10); await until(p, 0.8); await p.evaluate(() => { window.__sw.driver(null); });
    await waitFor(p, "window.__sw.state() === 'out'", 30000); await p.evaluate(() => { window.__n.want = -1; }); await sleep(700); await p.evaluate(() => window.__sw.start()); await waitFor(p, at(40)); const { L } = await rows(p), c = L.filter(r => r.st === 'crash'), o = L.filter(r => r.st === 'out'), g = o.find(r => r.lit < 0), run = L.slice(L.indexOf(o[o.length - 1]) + 1);
    ok(c.length > 20 && c[0].world === 1 && high(c, 'world') === low(c, 'world') && low(c, 'sky') === 1, `${name}: ${f2(c[0] && c[0].t - c[0].lit)} s into it the car goes OUT — it stays as it is (world ${f2(low(c, 'world'))} … ${f2(high(c, 'world'))} over ${c.length} frames of the crash)`);
    ok(!!g && g.t - o[0].t <= 0.35, `${name}: gone ${f2(g && g.t - o[0].t)} s into the OUT screen (asked: 0.35)`); ok(run.length > 20 && run.every(r => r.lit < 0 && !r.shown && !r.dark), `${name}: none of it in the next run (${run.length} frames)`); return t; },
  // the page put away in the middle of it (a locked phone): back, its clock stood still — the lab's run goes straight on; the game's own solo run comes back through PAUSED · 3 · 2 · 1
  async pause(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; await waitFor(p, at(60)); await rec(p); await hold(p, 10); await until(p, 1.5); const gap = async w => { await p.evaluate(() => window.__n.put(true)); await sleep(3000); await p.evaluate(() => window.__n.put(false)); await waitFor(p, "window.__sw.state() === 'run'", 15000); await until(p, 2.5, -1, 8000); await gone(p); const { L } = await rows(p), m = moments(L)[0]; let held = 0, big = 0; m.L.slice(1).forEach((r, i) => { const d = r.u - m.L[i].u; if (r.st === 'held') held += d; else big = Math.max(big, d); }); const driven = m.end - held;
      ok(m.L.some(r => r.u > 1.5) && big < 0.2, `${name}, ${w}: 3 s away cost it ${f2(big)} s in one step`); ok(held < 0.1 && driven > NUKE.life + NUKE.melt - 0.1, `${name}, ${w}: its clock stood still: ${f2(held)} s of it went by while the car stood (PAUSED · 3 · 2 · 1), ${f2(driven)} s of it were driven (asked: 0, 5.5)`); };
    await gap('no count');
    await p.evaluate(async look => { const { createStage } = await import('/js/games/sideways/stage.js'); window.__sw.destroy(); window.__n.want = -1; const el = document.createElement('div'); document.getElementById('app').replaceChildren(el); el.style.cssText = 'position:absolute;inset:0';
      const s = createStage(el, { q: new URLSearchParams(`look=${look}`), hook: '__sw', music: 'own', holds: 3, testBot: 'ace', go: async () => ({ seed: 5, t0: performance.now() + 500 }) }); await s.ready; }, look);
    await waitFor(p, at(120), 60000); await rec(p); await hold(p, 10); await until(p, 1.5); await gap("the game's pause"); return t; },
  // my crash, then the leader's car
  async watch(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; await waitFor(p, at(700), 60000);
    await p.evaluate(async () => { const s = window.__sw, P = await import('/js/games/sideways/proof.js'), n = s.R.n, node = { go: 1, c: {} }; for (let i = 0, k = 0; i < n; i += 20, k++) node.c[k] = { at: 1, s: P.packRange(s.R, [], i, Math.min(n, i + 20)) }; s.setMatch(true); s.setGhosts([{ uid: 'r1', name: 'MIA', seat: 1 }]); s.adopt({ seed: s.seed(), t0: performance.now() + 200 }); s.feedGhost('r1', node); });
    await waitFor(p, at(120)); await rec(p); await hold(p, 10); await until(p, 1); await p.evaluate(() => { window.__sw.driver(null); }); await waitFor(p, "window.__sw.state() === 'crash'", 20000);
    const was = await p.evaluate(() => { const i = window.__sw.view.info().nuke; window.__sw.watch('r1'); window.__n.at = window.__n.L.length; return i; }); await waitFor(p, 'window.__n.L.length > window.__n.at + 100', 20000); const r = await p.evaluate(() => ({ at: window.__n.at, who: window.__sw.watching() })), { L } = await rows(p);
    ok(was.world === 1 && r.who === 'r1', `${name}: it stood in my crash (${f2(was.world)}), then I watch ${r.who}`); ok(L.slice(r.at + 1).every(x => x.lit < 0 && !x.shown && !x.dark), `${name}: gone at the switch, nothing for him (${L.length - r.at - 1} frames)`); return t; },
  // the graphics context lost + given back in the middle of it, and under a streak of 12
  async context(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; const lose = () => p.evaluate(() => new Promise(res => { const s = window.__sw, n = s.gl().rebuilds, x = s.view.renderer.getContext().getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => { try { x.restoreContext(); } catch { /* gone */ } }, 200); const f = () => (s.gl().rebuilds > n && !s.gl().lost ? requestAnimationFrame(() => requestAnimationFrame(() => res(true))) : setTimeout(f, 20)); f(); }));
    await waitFor(p, at(60)); await rec(p); await hold(p, 10); await until(p, 1.2);
    for (const [w, n] of [['in the middle of it', 10], ['a streak of 12 standing', 12]]) { if (n === 12) { await hold(p, 12); await sleep(300); } const was = await p.evaluate(() => window.__sw.view.info().nuke.world); await lose(); await rec(p); await waitFor(p, 'window.__n.L.length > 90', 20000); const { L, ev } = await rows(p);
      ok((n === 10 ? was === 1 : was === 0) && L[0].st === 'run' && L[L.length - 1].n === n, `${name}, ${w}: it ${was ? 'stood' : 'was long gone'}, the run goes on with a streak of ${L[L.length - 1].n}`); ok(L.every(r => r.lit < 0 && !r.shown) && !ev.some(e => e[0] !== 'gear'), `${name}, ${w}: nothing starts on the new picture (${L.length} frames, ${ev.length} events)`); }
    return t; },
  // a daily try picked up again (a reload) with a streak of 12 on it: the log of a real run
  async daily(look, name) { const R = createRun(), T = tuneOf({}), bot = createBot('ace', 10, { lite: true }); resetRun(R, 10, T); while (R.car.st === ST_RUN && R.sk.n < 12 && R.car.t < 4000) tick(R, bot.held(R)); const at0 = R.car.t, ev = Array.from(logOf(R));
    const t = await open(`seed=10&look=${look}`), { p } = t; await waitFor(p, "window.__sw && window.__sw.state() === 'ready' && window.__sw.view.meter.calls > 0", 60000); await rec(p); await p.evaluate((ev, at) => { window.__sw.adopt({ ev, at, holds: [] }, performance.now() + 1200); }, ev, at0); await waitFor(p, at(at0 + 45), 20000);
    const { L, ev: E } = await rows(p), h = L.filter(r => r.st === 'held'), r = L.filter(x => x.st === 'run'); ok(R.sk.n >= 12 && h.length > 20 && r.length > 20 && r[0].n >= 12, `${name}: picked up at tick ${at0} with a streak of ${r[0] && r[0].n}, through its 3 · 2 · 1`);
    ok([...h, ...r].every(x => x.lit < 0 && !x.shown && !x.dark) && !E.some(e => e[0] !== 'gear'), `${name}: nothing starts (${h.length + r.length} frames, ${E.length} events)`); return t; },
  // 20: two walls · 30: gold, longer
  async twenty(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; await waitFor(p, at(60)); await hold(p, 17); await sleep(300); await until(p, 1); await rec(p); await gone(p); await rec(p); await hold(p, 20); await gone(p); let { L, ev } = await rows(p), m = moments(L);
    const two = m[0]; ok(m.length === 1 && ev.filter(e => e[0] === 'mark' && e[2] === 20).length === 1 && high(two.L, 'light2') > 0.9 && high(two.L, 'light') > 0.9 && high(two.L, 'dark') > 0.95 && !high(two.L, 'gold'), `${name}: 20 = two walls (their lights ${f2(high(two.L, 'light'))} · ${f2(high(two.L, 'light2'))}), not gold`);
    await rec(p); await hold(p, 30); await gone(p); ({ L, ev } = await rows(p)); m = moments(L); const g = m[0], s = span(g, 0.44, 5.9); ok(m.length === 1 && low(g.L, 'gold') === 1 && high(g.L, 'light2') === 0, `${name}: 30 = gold, one wall`); ok(low(s, 'world') === 1 && g.L.some(r => r.u > 5.85) && g.end <= 7.1, `${name}: … and still whole at 5.9 s (${f2(low(s, 'world'))}), gone at ${f2(g.end)}`); return t; },
  // 20 while the world of 10 still stands
  async again(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; await waitFor(p, at(60)); await rec(p); await hold(p, 10); await until(p, 2.5); await hold(p, 20); await until(p, 1, (await rows(p)).L.at(-1).lit + 1); await gone(p); const { L } = await rows(p), m = moments(L), x = m[1];
    ok(m.length === 2 && x.L[0].base > 0.9, `${name}: lit again on what stands (base ${f2(x && x.L[0].base)}, ${f2(x && x.lit - m[0].lit)} s after the first)`); ok(!!x && high(x.L, 'dark') === 0 && low(span(x, 0, NUKE.life), 'world') > 0.9 && high(x.L, 'light2') > 0.9, `${name}: no second dark (${f2(x && high(x.L, 'dark'))}), the world never below ${f2(x && low(span(x, 0, NUKE.life), 'world'))}, the walls again`);
    ok(!!x && Math.abs(x.end - NUKE.life - NUKE.melt) < 0.1, `${name}: its time anew (gone ${f2(x && x.end)} s after the second)`); return t; },
  // in TUNNEL CITY its own lights surge; the road is the moment's
  async tunnel(look, name) { const t = await ghost(`seed=5&district=tunnel&look=${look}`), { p } = t; await waitFor(p, at(60)); await rec(p); await hold(p, 10); await gone(p); const { L } = await rows(p), m = moments(L)[0], s = span(m, 0.44, NUKE.life); ok(high(m.L, 'surge') > 0.9, `${name}: the city's lights surge (${f2(high(m.L, 'surge'))})`); ok(low(s, 'shown') === 1 && low(s, 'world') === 1, `${name}: the road is the nuclear one (${f2(low(s, 'shown'))})`); return t; },
  // THE SHARE CARD's picture taken in the middle of it: never in it, and the next frame as before. The same picture is taken again a moment later with none of it on: the two must be alike
  async share(look, name) { const t = await ghost(`seed=5&look=${look}`), { p } = t; await waitFor(p, at(60)); await hold(p, 10); await until(p, 2);
    const r = await p.evaluate(async () => {
      const s = window.__sw, v = s.view, D = Float64Array.from(s.D), cv = () => { const c = document.createElement('canvas'); c.width = 480; c.height = 310; return c; }, px = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data, diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) n += Math.abs(a[i] - b[i]); return n / a.length; }, wait = () => new Promise(q => requestAnimationFrame(q));
      const f = v.frame; let inside = null; const was = v.info().nuke; v.frame = function (...a) { const r = f.apply(this, a); inside = v.info().nuke; return r; };
      const A = cv(); v.shot(D, A); const mid = inside; delete v.frame; if (v.frame !== f) v.frame = f; await wait(); await wait(); const next = v.info().nuke;
      // (the screen's own picture of this frame, then it is let go and the same one again: how different the two worlds are)
      const d = Float64Array.from(s.D); d[8] = 0; const grab = () => { v.frame(d, true); const c = cv(); c.getContext('2d').drawImage(v.canvas, 0, v.canvas.height * 0.45, v.canvas.width, v.canvas.width * 310 / 480, 0, 0, 480, 310); return px(c); };
      const on = grab(), C = cv(); v.shot(d, C); v.nukeOut(); d[7] += 0.5; v.frame(d, true); const off = v.info().nuke; d[7] -= 0.5; const plain = grab(), E = cv(); v.shot(d, E);
      return { was: was.shown, mid: mid.shown, midDark: mid.dark, next: next.shown, off: off.shown, lit: off.lit, world: diff(on, plain), card: diff(px(C), px(E)), pic: A.toDataURL('image/png') };
    });
    if (OUT) writeFileSync(join(OUT, `share-${look}.png`), Buffer.from(r.pic.split(',')[1], 'base64'));
    ok(r.was === 1 && r.mid === 0 && r.next === 1, `${name}: how much of it is drawn: ${f2(r.was)} → in the card's render ${f2(r.mid)} → the next frame ${f2(r.next)}`); ok(r.off === 0 && r.world > 8 && r.card < r.world / 8, `${name}: the card is the plain road's: ${f2(r.card)} away from the one taken without it (the screen's own two pictures: ${f2(r.world)})`); return t; },
  // reduced motion: the world fades in, nothing moves
  async calm(look, name) { const t = await ghost(`seed=5&look=${look}`, { calm: true }), { p } = t; await waitFor(p, at(60)); await rec(p); await hold(p, 10); const ph = []; await until(p, 0.7); const phase = () => p.evaluate(() => { let y = null; window.__sw.view.scene.traverse(o => { for (const m of [].concat(o.material || [])) if (m.uniforms && m.uniforms.uNg && m.uniforms.tFlow) y = m.uniforms.uNg.value.y; }); return y; }); for (let i = 0; i < 4; i++) { ph.push(await phase()); await sleep(150); } await gone(p);
    const { L } = await rows(p), m = moments(L)[0]; ok(high(m.L, 'dark') === 0 && high(m.L, 'light') === 0 && high(m.L, 'light2') === 0, `${name}: no dark beat, no wall (${f2(high(m.L, 'dark'))} · ${f2(high(m.L, 'light'))})`); ok(first(m, r => r.world >= 0.999) <= 0.55, `${name}: the world fades in within ${f2(first(m, r => r.world >= 0.999))} s (asked: 0.55)`); ok(ph.every(x => x === 0), `${name}: the painted sky stands still (its phase ${ph.map(f2).join(' ')})`); return t; },
};
await pool(Object.keys(CASES).filter(want).flatMap(k => LOOKS.map(look => async () => { const name = `${k.toUpperCase()} ${look}`; const t = await CASES[k](look, name); await done(t, name); })));

if (want('words')) await pool([[375, 667], [390, 844], [430, 932]].map(([w, h]) => async () => {
  const name = `WORDS ${w}`, look = w === 390 ? 'day' : 'night', t = await ghost(`seed=5&look=${look}`, { w, h }), { p } = t; await waitFor(p, at(40)); await rec(p);
  for (const [n, call, word] of [[10, 3, 'NUCLEAR'], [20, 4, 'UNSTOPPABLE'], [30, 5, 'IMPOSSIBLE']]) {
    await hold(p, n); const up = await waitFor(p, `window.__n.L.slice(-200).filter(r => r.call === ${call}).length > 14`, 15000); if (OUT && up) await p.screenshot({ path: join(OUT, `word-${word.toLowerCase()}-${w}.png`) });
    await waitFor(p, `(() => { const L = window.__n.L; return L.some(r => r.call === ${call}) && L[L.length - 1].call !== ${call}; })()`, 15000);
    const L = (await rows(p)).L.filter(r => r.call === call && !r.else_), l = Math.min(...L.map(r => r.box[0])), r = Math.max(...L.map(x => x.box[2]));
    ok(up && L.length >= 30 && l >= 15.99 && r <= w - 15.99, `${name}: ${word} whole in each of its ${L.length} frames — ${f2(l)} px from the left, ${f2(w - r)} from the right (asked: 16), ${f2(Math.max(...L.map(x => x.box[2] - x.box[0])))} wide at the most`);
  }
  await done(t, name);
}));

if (OUT && want('shots')) await pool(LOOKS.flatMap(look => ['clear', 'snow', 'storm', 'tunnel'].map(zone => async () => {
  const name = `SHOTS ${look}, ${zone}`, t = await ghost(`seed=5&look=${look}${zone === 'clear' ? '' : `&district=${zone}`}`), { p } = t; await waitFor(p, at(60));
  await p.evaluate(() => { const v = window.__sw.view, f = v.frame, at = [0.1, 0.24, 0.34, 0.6, 2.5, 5], P = window.__pics = []; v.frame = function (d, ...a) { const r = f.call(this, d, ...a), n = v.info().nuke; if (n.lit >= 0 && at.length && d[7] - n.lit >= at[0]) { at.shift(); P.push([d[7] - n.lit, v.canvas.toDataURL('image/png')]); } return r; }; });
  await hold(p, 10); ok(await waitFor(p, 'window.__pics.length === 6', 30000), `${name}: six pictures`);
  for (const [u, pic] of await p.evaluate(() => window.__pics)) writeFileSync(join(OUT, `nuclear-${look}-${zone}-${u.toFixed(2)}.png`), Buffer.from(pic.split(',')[1], 'base64'));
  await done(t, name);
})));

await b.close();
console.log(fails.length ? `\n${fails.length} of ${checks} FAILED\n${fails.join('\n')}` : `\nALL ${checks} OK`);
process.exit(fails.length ? 1 : 0);
