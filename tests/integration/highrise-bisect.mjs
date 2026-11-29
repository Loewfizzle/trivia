// HIGH RISE — THE TAP BISECT (Nov 29 — docs/highrise.md "THE TAP BISECT" · docs/games/passes/highrise-tap-bisect.md): do the lab's switches WORK?
// /highrise-play with each of &buf=ring · &up=0 · &fx=0 · &bloom=0 · &warm=1, day + night: the page runs, ?fps=2's first line names the switch,
// the TAP lines are there, and the switch did what it says — read off the GL calls themselves + the scene's own counts. Then &buf=ring's PICTURE:
// the CANVAS pixel for pixel the plain run's, on a virtual clock (the same frame of the same run; every frame of three drops + a cut).
// (Chromium's whole-page pictures: highrise-tappix.mjs --bq "&buf=ring".) A BOX IS NOT AN iPHONE: no frame rate is claimed.
//   node tests/integration/highrise-bisect.mjs "<chromium>" [--wk] [--no-cr]        E2E_BASE · TF_CPU (4: Chromium's throttle) · BS_SHOTS (a folder)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', argv = process.argv.slice(2), RATE = Number(process.env.TF_CPU) || 4, SHOTS = process.env.BS_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = []; let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const at = q => guardUrl(`${BASE}/highrise-play?seed=bisect${q}`, 'highrise-play');
const READY = () => { const S = window.__hiPlay && window.__hiPlay.state(); return !!S && S.warm && S.info.frames > 12; };
/** in the page, before anything: every buffer upload counted — in which buffer, in which animation frame */
const SPY = () => {
  const G = window.__gl = { up: 0, buf: 0, frame: 0, log: [] };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => raf(t => { G.frame++; f(t); });
  const proto = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
  const ids = new WeakMap(); let n = 0, bound = 0;
  const bind = proto.bindBuffer; proto.bindBuffer = function (t, b) { if (t === 34962) { if (b && !ids.has(b)) ids.set(b, ++n); bound = b ? ids.get(b) : 0; } return bind.call(this, t, b); };
  const sub = proto.bufferSubData; proto.bufferSubData = function (...a) { G.up++; if (G.on && G.log.length < 60000) G.log.push(G.frame, bound); return sub.apply(this, a); };
  try { localStorage.setItem('hi:play:best', '3'); } catch { /* fine */ }
};
// one page, two browsers: { open(q) → { p, errs, reqs, evalu, wait, close } }
async function chromium() {
  const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  return { name: `Chromium ${RATE}×`, close: () => b.close(), async open(q, { spy = SPY, dpr = 3, rate = RATE, wait = READY } = {}) {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], reqs = [];
    p.on('pageerror', e => errs.push(String(e.message || e))); p.on('request', r => reqs.push(r.url()));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(spy);
    await p.goto(at(q), { waitUntil: 'load' });
    await p.waitForFunction(wait, { timeout: 60000 });
    if (rate > 1) { const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate }); }
    return { p, errs, reqs, wait: (f, ms) => p.waitForFunction(f, { timeout: ms, polling: 100 }), shot: path => p.screenshot({ path }), close: () => ctx.close() };
  } };
}
async function wk() {
  const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
  return { name: 'WebKit', close() {}, async open(q, { spy = SPY, dpr = 2, wait = READY } = {}) {
    const b = await webkit.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true }), p = await ctx.newPage(), errs = [], reqs = [];
    p.on('pageerror', e => errs.push(String(e.message || e))); p.on('request', r => reqs.push(r.url()));
    await p.addInitScript(spy);
    await p.goto(at(q), { waitUntil: 'domcontentloaded', timeout: 90000 });
    await p.waitForFunction(wait, null, { timeout: 90000 });
    return { p, errs, reqs, wait: (f, ms) => p.waitForFunction(f, null, { timeout: ms, polling: 100 }), shot: path => p.screenshot({ path }), close: () => b.close() };   // (a browser a page: its software GL slows with every context it has had)
  } };
}
/** `n` drops on the perfect moment (every `cut`th one late), by synthetic pointerdowns inside the page */
const PLAY = ([n, cut]) => new Promise(res => {
  const L = window.__hiPlay, pl = document.querySelector('.hi-play'); let k = 0, seen = -1;
  const drop = () => { pl.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0, pointerId: 7 })); };
  (function poll() {
    if (L.phase() !== 1 || k >= n) return res(k);
    const m = L.soon(), f = L.sliding().s0;
    if (m === -9999 || f === seen || m > 14) return setTimeout(poll, 4);
    const late = cut && k % cut === cut - 1 ? 130 : 0; seen = f; k++;
    setTimeout(() => { drop(); setTimeout(poll, 60); }, Math.max(0, m + late));
  })();
});
const START = () => document.querySelector('.hi-play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0, pointerId: 7 }));
const COUNTS = /\/api\/|firebaseio|firebasedatabase|identitytoolkit|googleapis\.com\/(v1|identity)/;
const ROWS = [['', '', 'night'], ['', '', 'day'], ['&buf=ring', ' · BUF RING', 'night'], ['&buf=ring', ' · BUF RING', 'day'], ['&up=0', ' · UP 0', 'night'], ['&up=0', ' · UP 0', 'day'], ['&fx=0', ' · FX 0', 'night'], ['&fx=0', ' · FX 0', 'day'], ['&bloom=0', ' · BLOOM 0', 'night'], ['&bloom=0', ' · BLOOM 0', 'day'], ['&warm=1', ' · WARM 1', 'night'], ['&warm=1', ' · WARM 1', 'day'], ['&buf=ring&up=0&fx=0&bloom=0&warm=1', ' · BUF RING · UP 0 · FX 0 · BLOOM 0 · WARM 1', 'night']];
async function switches(B) {
  for (const [q, tag, look] of ROWS) {
    const who = `${B.name} · ${look}${q || ' · plain'}`, t = await B.open(`&fps=2&look=${look}${B.name === 'WebKit' ? '&tier=2' : ''}${q}`), { p } = t;
    const before = await p.evaluate(() => ({ lab: window.__hiLab ? window.__hiLab.info() : null, st: window.__hiPlay.state() }));
    ok(q ? before.lab && before.lab.tag === tag : !before.lab && !t.reqs.some(u => /bisect\.js|bufring\.js/.test(u)), q ? `${who}: the switch is on (${before.lab && before.lab.tag})` : `${who}: no switch = its modules are never fetched`);
    if (/warm=1/.test(q)) ok(before.lab.warmN === 1 && before.st.floor === 0 && before.st.taps === 0 && before.st.viewTop.floor === 0 && !before.st.started && ['land', 'perfect', 'cut', 'grow', 'out'].every(k => before.lab.warmSaw[k] > 0) && before.st.info.tape === 0, `${who}: warmed once behind the welcome (${before.lab.warmDraws} draws, ${Math.round(before.lab.warmMs)} ms here; ${JSON.stringify(before.lab.warmSaw)}) — the real run untouched: floor 0, its own tower back`);
    if (SHOTS && B.name !== 'WebKit') await t.shot(join(SHOTS, `welcome-${look}${q.replace(/[&=]/g, '_')}.png`));
    await p.evaluate(START);
    await t.wait(() => window.__hiPlay.phase() === 1, 15000);
    await p.evaluate(() => { window.__gl.on = true; });
    const n = await p.evaluate(PLAY, [8, 3]);
    const mid = await p.evaluate(() => ({ st: window.__hiPlay.state(), lab: window.__hiLab ? window.__hiLab.info() : null, log: window.__gl.log, fall: window.__hiPlay.view.falling(), txt: window.__hiPlay.fpsText() }));
    ok(n === 8 && mid.st.floor >= 5 && mid.txt === '', `${who}: ${n} drops, floor ${mid.st.floor} — nothing written in play`);
    // what the GPU was sent, frame by frame
    const byF = new Map(); for (let i = 0; i < mid.log.length; i += 2) { if (!byF.has(mid.log[i])) byF.set(mid.log[i], []); byF.get(mid.log[i]).push(mid.log[i + 1]); }
    const fr = [...byF.keys()].sort((a, b) => a - b);
    if (q === '&buf=ring') {
      let same = 0, pairs = 0; for (let i = 1; i < fr.length; i++) if (fr[i] === fr[i - 1] + 1) { pairs++; const a = new Set(byF.get(fr[i - 1])); if (byF.get(fr[i]).some(id => a.has(id))) same++; }
      ok(pairs > 20 && same === 0 && mid.lab.ring && mid.lab.turns > 50, `${who}: ${pairs} frames in a row — NO buffer written in two of them (${mid.lab.turns} turns)`);
    } else if (q === '&up=0') {
      let gaps = 0; for (let i = 1; i < fr.length; i++) if (fr[i] - fr[i - 1] >= 3) gaps++;
      ok(mid.lab.held >= 2 * n - 4 && gaps >= n - 1, `${who}: ${mid.lab.held} frames held, ${gaps} two-frame pauses in the uploads over ${n} landings`);
    } else if (!q) {
      let same = 0, miss = 0; for (let i = 1; i < fr.length; i++) { if (fr[i] === fr[i - 1] + 1) { const a = new Set(byF.get(fr[i - 1])); if (byF.get(fr[i]).some(id => a.has(id))) same++; } else miss++; }
      ok(same > 20 && miss === 0, `${who}: (the plain run: the same buffers every frame — ${same} in a row, no pause)`);
    }
    if (/fx=0/.test(q)) ok(mid.st.info.rings === before.st.info.rings && mid.st.info.sparks === before.st.info.sparks && mid.fall === 0, `${who}: ${mid.st.info.rings} rings · ${mid.st.info.sparks} sparks · ${mid.fall} pieces falling (as before the run: ${before.st.info.rings} · ${before.st.info.sparks})`);
    else ok(mid.st.info.rings > 0 && mid.st.info.sparks > 0, `${who}: the effects are on (${mid.st.info.rings} rings, ${mid.st.info.sparks} sparks)`);
    if (/bloom=0/.test(q)) ok(mid.st.info.bloom === false && mid.st.info.tier === 2 && mid.st.info.calls <= 12, `${who}: no bloom at tier 2 (${mid.st.info.calls} draw calls)`);
    else if (look === 'night' && mid.st.info.tier === 2) ok(mid.st.info.bloom === true && mid.st.info.calls > 8, `${who}: the bloom is on (${mid.st.info.calls} draw calls)`);
    await t.wait(() => window.__hiPlay.state().shown && window.__hiPlay.fpsText() !== '', 30000);
    const sum = await p.evaluate(() => { const r = [...document.querySelector('.hi-fps-in').getClientRects()]; return { t: window.__hiPlay.fpsText(), m: window.__hiPlay.trace(), l: Math.min(...r.map(x => x.left)), r: Math.max(...r.map(x => x.right)), b: Math.max(...r.map(x => x.bottom)), bar: document.querySelector('.hi-again').getBoundingClientRect().top, inf: window.__hiPlay.state().info.programs }; });
    const first = sum.t.split('\n')[0];
    ok(/^HITCHES \d+ \/ FLOORS \d+/.test(first) && first.replace(/^HITCHES \d+ \/ FLOORS \d+/, '') === tag, `${who}: the readout's first line "${first}"`);
    ok(/\nTAP · worst piece [A-Z]+ [\d.]+ ms · avg tap frame [\d.]+ ms\n/.test(sum.t) && sum.m.taps >= 6, `${who}: the TAP lines work (${sum.m.taps} taps; ${(/TAP ·[^\n]*/.exec(sum.t) || [''])[0]})`);
    ok(sum.l >= 0 && sum.r <= 390 && sum.b <= sum.bar, `${who}: the lines fit (${Math.round(sum.l)}–${Math.round(sum.r)}, over PLAY AGAIN)`);
    if (SHOTS && B.name !== 'WebKit') await t.shot(join(SHOTS, `end-${look}${q.replace(/[&=]/g, '_')}.png`));
    ok(t.errs.length === 0 && !t.reqs.some(u => COUNTS.test(u.replace(BASE, ''))), `${who}: no page error, nothing asked of a server ${t.errs.join(' | ')}`);
    await t.close();
  }
}
// ---- &buf=ring's PICTURE: the canvas itself, read back in the frame it was drawn, on a virtual clock
const VIRTUAL = () => {
  let now = 5e6, q = [], s = 7;
  performance.now = () => now;
  window.requestAnimationFrame = f => { q.push(f); return 1; };
  const iv = setInterval(() => window.__step(1), 120);   // (slow on purpose: WebKit's software GL leaves the page no time to load otherwise)
  window.__step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; const c = q; q = []; for (const f of c) f(now); } };
  window.__go = n => { clearInterval(iv); const i = () => window.__hiPlay.state().info.frames; if (i() > n) return -1; while (i() < n) window.__step(1); s = 7; return i(); };   // (the dice re-seeded here: three.js throws them for every geometry's id)
  Math.random = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  try { localStorage.setItem('hi:play:best', '4'); } catch { /* fine */ }
  // (the drawing buffer kept, so a picture can be read after its frame)
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (k, o) { return get.call(this, k, /^webgl/.test(k) ? { ...o, preserveDrawingBuffer: true } : o); };
  window.__hash = () => { const c = document.querySelector('.hi-canvas'), g = c.getContext('webgl2'), w = g.drawingBufferWidth, hh = g.drawingBufferHeight, a = new Uint8Array(w * hh * 4); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, w, hh, g.RGBA, g.UNSIGNED_BYTE, a); let x = 2166136261, lit = 0; for (let i = 0; i < a.length; i++) { x = Math.imul(x ^ a[i], 16777619); if (a[i] > 60) lit++; } return `${w}x${hh}:${(x >>> 0).toString(16)}:${lit}`; };
};
async function pictures(B) {
  for (const look of ['night', 'day']) for (const tier of B.name === 'WebKit' ? [2] : [2, 0]) {
    const walk = async q => {
      const t = await B.open(`&look=${look}&tier=${tier}${q}`, { spy: VIRTUAL, dpr: 2, rate: 1, wait: () => { const S = window.__hiPlay && window.__hiPlay.state(); return !!S && S.warm && S.info.frames > 20; } }), { p } = t;
      const f = await p.evaluate(() => window.__go(1500)); if (f !== 1500) throw new Error('the page took too long to load: ' + f);
      await p.evaluate(START);
      for (let i = 0; i < 80 && await p.evaluate(() => window.__hiPlay.phase()) !== 1; i++) { await sleep(60); await p.evaluate(() => window.__step(0)); }
      const out = await p.evaluate(() => {
        const L = window.__hiPlay, pl = document.querySelector('.hi-play'), H = [], drop = late => { for (let i = 0; i < 600; i++) { const m = L.soon(); if (m !== -9999 && m <= 9) break; window.__step(1); } if (late) window.__step(late); pl.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 })); };
        window.__step(100); H.push(window.__hash());
        for (const late of [0, 4, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0]) { drop(late); for (let k = 0; k < 8; k++) { window.__step(1); H.push(window.__hash()); } window.__step(20); }
        return { H, st: `${L.state().floor} floors, ${L.state().perfects} perfects, ${L.state().info.rings} rings, ${L.state().info.sparks} sparks` };
      });
      const lab = await p.evaluate(() => (window.__hiLab ? window.__hiLab.info().turns : -1));
      ok(t.errs.length === 0, `${B.name} · ${look} · tier ${tier}${q || ' plain'}: no page error ${t.errs.join(' | ')}`);
      await t.close();
      return { ...out, lab };
    };
    const a = await walk(''), a2 = await walk(''), b = await walk('&buf=ring'), self = a.H.filter((v, i) => v === a2.H[i]).length, same = a.H.filter((v, i) => v === b.H[i]).length;
    ok(a.st === b.st && same === a.H.length && a.H.length > 90 && new Set(a.H).size > 40 && a.lab === -1 && b.lab > 90, `${B.name} · ${look} · tier ${tier}: &buf=ring draws the plain run's picture — ${same} / ${a.H.length} frames identical, byte for byte (the plain run against itself: ${self}; ${new Set(a.H).size} different pictures, ${a.H[0].split(':')[0]}; ${a.st}; ${b.lab} turns)`);
  }
}
for (const mk of [argv[0] && !argv[0].startsWith('--') && !argv.includes('--no-cr') ? chromium : null, argv.includes('--wk') ? wk : null]) { if (!mk) continue; const B = await mk(); await pictures(B); await switches(B); await B.close(); }
console.log(`\n${checks - fails.length} / ${checks} checks`);
if (fails.length) { console.log('FAILED:\n  ' + fails.join('\n  ')); process.exit(1); }
