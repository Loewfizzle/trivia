// BREACH P3c — THE PLAYTEST LINK, in a real browser (docs/breach.md "THE PLAYTEST"; the page: /breach-test — breach-test.html →
// js/games/breach/playtest.js (THE ONE FLAG) → lab.js in its playtest mode). Needs a plain scripts/serve.mjs (no emulators: no server call).
//   node tests/integration/breach-test.mjs "<chromium>" [<shots folder>] [--base http://localhost:5173] [--only page|loss|return|crack|closed|shots]
//   PAGE    the real game with NO TUNE / NEW CODE / panel / slot · the PLAYTEST mark · no shortcut to a layer · the same rules (engine CONFIG)
//   LOSS    LAYER 01 played, a wrong key → ACCESS DENIED (the same flash) → the RESULT on the glass (LAYER NN · NN POINTS + PLAYTEST) +
//           PLAY AGAIN; the keys dead there · PLAY AGAIN = a new run at once — and again: UNLIMITED (no lockout, no countdown)
//   RETURN  THE ONE FREE RETURN: a reload mid-run resumes the round once; a second = LOCKED OUT → the result
//   CRACK   the WHOLE code (15 layers, 150 taps, ~3 min): ACCESS GRANTED → ACCESS GRANTED · 100 POINTS · A FILE WOULD UNLOCK HERE — no file
//           ever asked for, no file screen
//   CLOSED  THE ONE FLAG off (the module served with PLAYTEST_OPEN = false): a plain CLOSED screen, nothing of the game loaded
//   every group: NOTHING SAVED (localStorage empty; sessionStorage = the run's own key only) · ZERO SERVER CALLS · no file-*.webp ever
//   SHOTS   the owner's pictures (never a check): the loss result + the full-crack result at 390 / 402 / 430, Safari WITH its bars + full screen
import puppeteer, { KIT_SEEDED_KEYS } from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FRAMES as F } from '../../js/games/breach/frames.js';
import { fitOf } from '../../js/games/breach/fit.js';
import { CONFIG, codeOf, playMs, lengthOf, pointsOf } from '../../js/games/breach/engine.js';
import { SCREEN, TEST_BUTTON } from '../../js/games/breach/screen.js';
import { SET } from '../../js/games/breach/sfx-set.js';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const ONLY = arg('--only');
const SEED = 20261219;
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'], protocolTimeout: 600000 });
const FLAG_SRC = readFileSync(new URL('../../js/games/breach/playtest.js', import.meta.url), 'utf8');
const FLAG_LINE = /export const PLAYTEST_OPEN = [^\n]*;/;
if (!FLAG_LINE.test(FLAG_SRC)) throw new Error('playtest.js: THE ONE FLAG line not found');

async function open(w, h, query = '', { closed = false, dpr = 2 } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], reqs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', r => reqs.push(new URL(r.url()).pathname));
  p.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  // THE ONE FLAG — P4b: it closes BY ITSELF at BREACH's go-live (a date): the checks pin it either way (TESTS ARE NEVER DATE-BOUND) — the module
  // served with PLAYTEST_OPEN = true (the playtest's own checks) or = false (CLOSED)
  await p.setRequestInterception(true);
  p.on('request', r => { if (new URL(r.url()).pathname === '/js/games/breach/playtest.js') r.respond({ status: 200, contentType: 'text/javascript', body: FLAG_SRC.replace(FLAG_LINE, `export const PLAYTEST_OPEN = ${closed ? 'false' : 'true'};`) }); else r.continue(); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/breach-test${query}`, 'breach-test'), { waitUntil: 'load' });
  if (!closed) await p.waitForFunction("!!document.querySelector('#app .br-stage.is-ready[data-load-step=ready]')", { timeout: 30000 });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, reqs, bad, w, h, fingers: new Map(), close: () => ctx.close() };
}
let touchId = 1;
async function finger(t, n, x, y) {
  if (x === undefined) { const q = t.fingers.get(n); if (!q) return; t.fingers.delete(n); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [q] }); return; }
  const q = { x, y, id: touchId++ }; t.fingers.set(n, q); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q] });
}
const tapAt = async (t, x, y) => { await finger(t, 1, x, y); await finger(t, 1); };
const mid = (t, i) => { const f = fitOf(t.w, t.h, F), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };
const tapKey = (t, k) => tapAt(t, ...mid(t, k));
const until = (t, js, ms = 20000) => t.p.waitForFunction(js, { timeout: ms, polling: 'raf' });
const st = t => t.p.evaluate(() => { const s = window.__breachLab.state(); return { phase: s.phase, round: s.round, idx: s.idx, end: s.end, returns: s.returns, score: s.best.reduce((a, c) => a + c, 0), mode: window.__breachLab.mode(), model: window.__breachLab.model(), shown: window.__breachLab.shown() }; });
const shot = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };
/** the page's storage (less the test kit's own seeded keys — kit/puppeteer.mjs KIT_SEEDED_KEYS: every test phone has met FREEFALL's sheet) */
const storage = async t => { const s = await t.p.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) })); return { ...s, local: s.local.filter(k => !KIT_SEEDED_KEYS.includes(k)) }; };
/** PLAY AGAIN where it is (a real touch: a press + a lift — its click) */
async function playAgain(t) {
  const r = await t.p.evaluate(() => { const e = document.querySelector('.br-replay'); if (!e || e.hidden) return null; const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width, q.height]; });
  if (!r) return null;
  await t.p.touchscreen.tap(r[0], r[1]);
  return r;
}
async function playRound(t, code, round, gap = 220) { for (let i = 0; i < lengthOf(round); i++) { await tapKey(t, code[i]); await sleep(gap); } }
const waitInput = (t, round) => until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, playMs(lengthOf(round)) + CONFIG.lineMs + CONFIG.clearMs + CONFIG.bootMs + 6000);
const OWN = ['/breach-test', '/assets/favicon-64.png', '/css/breach-lab.css', ...['playtest', 'lab', 'frames', 'fit', 'engine', 'status', 'screen', 'font', 'tones', 'panel', 'sfx', 'sfx-set', 'win', 'files', 'days', 'room', 'plasma'].map(m => `/js/games/breach/${m}.js`), '/js/core/week.js', '/js/core/alt-pairs.js',
  '/assets/breach/off.webp', '/assets/breach/empty.webp', ...F.lit.map((l, i) => `/assets/breach/lit-${i}.webp`), ...[...F.room.signs, ...F.room.cables, ...F.room.eye, F.room.eyeGlow].map(l => `/${l.src}`), `/${F.room.dim}`, ...Object.keys(SET).filter(k => k !== 'v').map(k => `/${SET[k].src}`)];
async function clean(t, name) {
  const s = await storage(t), other = [...new Set(t.reqs)].filter(q => !OWN.includes(q));
  ok(s.local.length === 0 && s.session.every(k => k === 'breach-test-run'), `${name}: NOTHING SAVED (localStorage [${s.local.join(', ')}] · sessionStorage [${s.session.join(', ')}])`);
  ok(other.length === 0 && !t.reqs.some(q => q.startsWith('/api/') || /\/(file-\d|standin)\.webp$/.test(q)), `${name}: ZERO SERVER CALLS, never a secret file — its own ${new Set(t.reqs).size} files only${other.length ? ' — also ' + other.join(', ') : ''}`);
  ok(!t.errs.length && !t.bad.length, `${name}: no page error, no 404 (${[...t.errs, ...t.bad].slice(0, 2).join(' | ') || '—'})`);
}

try {
  if (!ONLY || ONLY === 'page' || ONLY === 'loss') {
    const t = await open(390, 844, `?seed=${SEED}`), code = codeOf(SEED);
    const ui = await t.p.evaluate(() => ({ tune: getComputedStyle(document.querySelector('.br-tune')).display, again: getComputedStyle(document.querySelector('.br-again')).display, panel: !!document.querySelector('.br-panel'), slot: !!document.querySelector('.br-slot'), mark: (document.querySelector('.br-mark') || {}).textContent, markShown: document.querySelector('.br-mark') && getComputedStyle(document.querySelector('.br-mark')).display !== 'none', test: document.querySelector('.br-stage').classList.contains('is-test'), jump: window.__breachLab.jump, cfg: window.__breachLab.cfg() }));
    ok(ui.test && ui.tune === 'none' && ui.again === 'none' && !ui.panel && !ui.slot, 'THE PLAYTEST: the real game — no TUNE, no NEW CODE, no panel, no slot');
    ok(ui.mark === 'PLAYTEST' && ui.markShown, 'a small PLAYTEST mark in the corner (a screenshot is never mistaken for the real daily)');
    ok(ui.jump === null, 'no shortcut to a layer (no WIN NOW, no LAYER jump)');
    ok(ui.cfg.layers === CONFIG.layers && ui.cfg.tapMs === CONFIG.tapMs && ui.cfg.graceMs === CONFIG.graceMs && ui.cfg.returns === CONFIG.returns && JSON.stringify(ui.cfg.speeds) === JSON.stringify(CONFIG.speeds), `THE SAME RULES: ${ui.cfg.layers} layers, the ${ui.cfg.tapMs / 1000} s tap clock, the ${ui.cfg.graceMs} ms grace, ${ui.cfg.returns} return`);
    ok(await t.p.evaluate(() => window.__breachLab.plasma().alive), 'the room + its plasma are the game\'s');
    if (ONLY !== 'page') {
      // ---- LAYER 01 played, then a WRONG key at LAYER 02
      await tapAt(t, 195, 780); await waitInput(t, 0); await playRound(t, code, 0);
      await waitInput(t, 1); await tapKey(t, (code[0] + 1) % 6);
      await until(t, "(m => m.kind === 'end' && m.stage === 1)(window.__breachLab.model())", 3000);
      ok(true, 'a wrong key: the same ACCESS DENIED flash on the glass');
      await shot(t, 'loss-1-access-denied-390');
      await until(t, "window.__breachLab.mode() === 'locked'", 8000); await sleep(400);
      let s = await st(t), pts = pointsOf(3);
      ok(s.model.kind === 'test' && s.model.end === 'wrong' && s.model.layer === 2 && s.model.points === pts && !('count' in s.model), `THE RESULT on the glass: LAYER 02 · ${s.model.points} POINTS (${pts} for 3 taps), no countdown`);
      const btn = await t.p.evaluate(() => { const e = document.querySelector('.br-replay'), q = e.getBoundingClientRect(), g = document.querySelector('.br-tube').getBoundingClientRect(); return { shown: !e.hidden, l: q.left, t: q.top, w: q.width, h: q.height, gl: g.left, gt: g.top, gw: g.width, gh: g.height, text: e.textContent }; });
      ok(btn.shown && btn.text === 'PLAY AGAIN' && btn.t >= btn.gt + btn.gh * TEST_BUTTON.y - 1 && btn.t + btn.h <= btn.gt + btn.gh + 1 && btn.l >= btn.gl && btn.l + btn.w <= btn.gl + btn.gw, `PLAY AGAIN on the glass, under the result (${btn.w.toFixed(0)} × ${btn.h.toFixed(0)} px)`);
      await shot(t, 'loss-2-result-390');
      const hit = await t.p.evaluate(() => { const e = document.querySelector('.br-replay'), q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2; return [-21, -12, 0, 12, 21].map(d => document.elementFromPoint(cx, cy + d) === e); });
      ok(hit.every(Boolean), `PLAY AGAIN's tap area reaches ±21 px round its middle (44 px and more — ${hit.join(' ')})`);
      // the keys are dead on the result: nothing lights, nothing runs
      await tapKey(t, 4); await sleep(200); s = await st(t);
      ok(s.mode === 'locked' && s.shown === -1 && s.model.kind === 'test', 'the keys are dead on the result (only PLAY AGAIN answers)');
      // PLAY AGAIN — and again: UNLIMITED
      for (let n = 2; n <= 3; n++) {
        await playAgain(t); await until(t, "window.__breachLab.state().phase === 'idle' && window.__breachLab.mode() === 'run'", 3000);
        ok(true, `PLAY AGAIN → a new run at once (run ${n}: no lockout, no countdown)`);
        await tapAt(t, 195, 780); await waitInput(t, 0); await tapKey(t, (code[0] + 2) % 6);
        await until(t, "window.__breachLab.mode() === 'locked'", 9000); s = await st(t);
        ok(s.model.kind === 'test' && s.model.layer === 1 && s.model.points === pointsOf(0), `run ${n} ended: LAYER 01 · ${s.model.points} POINTS`);
      }
      await clean(t, 'LOSS');
    }
    await t.close();
  }

  if (!ONLY || ONLY === 'return') {
    // ---- THE ONE FREE RETURN: a reload mid-run resumes the round ONCE; a second = LOCKED OUT → the result
    const t = await open(390, 844, `?seed=${SEED}`), code = codeOf(SEED);
    await tapAt(t, 195, 780); await waitInput(t, 0); await playRound(t, code, 0); await waitInput(t, 1);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready[data-load-step=ready]')", 30000);
    let s = await st(t);
    ok(s.returns === 1 && s.round === 1 && ['line', 'play', 'input'].includes(s.phase) && s.mode === 'run', `a refresh mid-run: back in, LAYER 02 replays from its line (returns ${s.returns}, ${s.phase})`);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready[data-load-step=ready]')", 30000);
    await until(t, "window.__breachLab.mode() === 'locked'", 9000); s = await st(t);
    ok(s.model.kind === 'test' && s.model.end === 'left' && s.model.layer === 2, `a second refresh = LOCKED OUT → the result (LAYER 02 · ${s.model.points} POINTS)`);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready[data-load-step=ready]')", 30000);
    await until(t, "window.__breachLab.mode() === 'locked'", 9000); s = await st(t);
    ok(s.model.kind === 'test' && s.model.end === 'left' && s.model.layer === 2, 'a refresh on the result: the same result again (the run\'s own events — this tab only)');
    await playAgain(t); await until(t, "window.__breachLab.state().phase === 'idle' && window.__breachLab.mode() === 'run'", 3000);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready[data-load-step=ready]')", 30000); s = await st(t);
    ok(s.mode === 'run' && s.phase === 'idle', 'PLAY AGAIN, then a refresh: a fresh terminal (nothing kept — unlimited)');
    await clean(t, 'RETURN');
    await t.close();
  }

  if (!ONLY || ONLY === 'crack' || ONLY === 'shots') {
    // ---- THE WHOLE CODE (the owner's numbers: 15 layers, 150 taps) → ACCESS GRANTED → the playtest's full crack: never a file
    const t = await open(390, 844, `?seed=${SEED}`, { dpr: 3 }), code = codeOf(SEED), t0 = Date.now();
    await tapAt(t, 195, 780);
    for (let round = 0; round < CONFIG.layers; round++) { await waitInput(t, round); await playRound(t, code, round, 160); }
    await until(t, "window.__breachLab.state().phase === 'granted'", 5000);
    let s = await st(t);
    ok(s.score === 150 && s.model.kind === 'granted', `THE WHOLE CODE: ACCESS GRANTED, 150 taps in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
    await sleep(600); await shot(t, 'crack-1-access-granted-390');
    await until(t, "window.__breachLab.mode() === 'locked'", 6000); await sleep(700); s = await st(t);
    ok(s.model.kind === 'test' && s.model.end === 'granted' && s.model.points === 100, 'then THE RESULT: ACCESS GRANTED · 100 POINTS · A FILE WOULD UNLOCK HERE');
    ok(await t.p.evaluate(() => !document.querySelector('.br-win.is-on') && window.__breachLab.mode() !== 'win' && window.__breachLab.saved() && !window.__breachLab.saved().file), 'no file screen, no file in the result (none was asked for)');
    ok(await t.p.evaluate(() => window.__breachLab.room().full), 'the room as a win leaves it: every sign + cable lit, the eye open');
    if (OUT) for (const [w, h, kind] of [[390, 844, 'full'], [390, 650, 'safari'], [402, 874, 'full'], [402, 690, 'safari'], [430, 932, 'full'], [430, 746, 'safari']]) {
      await t.p.setViewport({ width: w, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); await sleep(700); await shot(t, `crack-2-result-${w}-${kind}`);
    }
    await clean(t, 'CRACK');
    await t.close();
  }

  if (ONLY === 'shots') {
    // ---- the loss result at every size (a real loss at LAYER 07: LAYER 07 · NN POINTS)
    const t = await open(390, 844, `?seed=${SEED}`, { dpr: 3 }), code = codeOf(SEED);
    await tapAt(t, 195, 780);
    for (let round = 0; round < 6; round++) { await waitInput(t, round); await playRound(t, code, round, 160); }
    await waitInput(t, 6); await tapKey(t, (code[0] + 1) % 6);
    await until(t, "window.__breachLab.mode() === 'locked'", 9000); await sleep(800);
    for (const [w, h, kind] of [[390, 844, 'full'], [390, 650, 'safari'], [402, 874, 'full'], [402, 690, 'safari'], [430, 932, 'full'], [430, 746, 'safari'], [375, 548, 'safari']]) {
      await t.p.setViewport({ width: w, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); await sleep(700); await shot(t, `loss-result-${w}-${kind}`);
    }
    await t.close();
  }

  if (!ONLY || ONLY === 'closed') {
    // ---- THE ONE FLAG off: a plain CLOSED screen; nothing of the game is loaded
    const t = await open(390, 844, '', { closed: true });
    await until(t, "document.body.dataset.closed === '1'", 8000);
    const r = await t.p.evaluate(() => ({ text: document.getElementById('app').textContent.trim(), stage: !!document.querySelector('.br-stage') }));
    ok(r.text === 'CLOSED' && !r.stage, 'THE ONE FLAG off: a plain CLOSED screen');
    ok(!t.reqs.some(q => q === '/js/games/breach/lab.js' || q.startsWith('/assets/breach/')), 'nothing of the game is fetched (no lab.js, no picture, no sound)');
    await shot(t, 'closed-390');
    await t.close();
  }
} catch (e) { fails++; console.log('FAIL', e && e.stack || e); } finally { await b.close(); }
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
