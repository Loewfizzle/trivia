// BREACH P2 — THE LAB PLAYS, in a real browser (docs/breach.md "THE LAB"; the page: /breach-lab — js/games/breach/lab.js).
//   node tests/integration/breach-lab.mjs "<chromium>" [<shots folder>] [--base http://localhost:5173] [--only fast|game|perf|sizes|video] [--old] [--win] [--deep=12]
// Real touches (CDP touch events, an upright phone). Needs a plain scripts/serve.mjs (no emulators: the lab calls no server).
//   FAST     THE HALF-LIT KEYS (the owner's bug): taps 60 ms apart on every pair of neighbours (and the diagonals), with ONE finger and
//            with TWO — a recorder reads every light layer's opacity every frame: never two layers on at once (a light layer holds its
//            neighbours DARK, so two on = a key half lit). `--old` runs only this against P1's page (the red half of red → green).
//   GAME     a fixed code (?seed): the playback lights the code one key at a time · a tap during it does nothing · each tap lights + sinks
//            its key AT ONCE (in the touch's own task — never a frame later) · the bar · LAYER after LAYER to --deep (default 12) · the
//            clock's warning at 3 s and LOCKED OUT past 5 s · a wrong key = ACCESS DENIED, every key dark · ONE RETURN (a reload replays
//            the round; a second = LOCKED OUT; a hidden page too) · THE TUNING PANEL (a 5-symbol code → ACCESS GRANTED) · THE RUN LOG + COPY ·
//            `--win` = the owner's whole 250-tap code won (~4 min).
//   PERF     60 fps through four layers of real play (390 × 844 @3x, the CPU slowed 4 ×) + a Chrome trace: NO Layout, NO image decode.
//   SIZES    THE FIT at 375 × 667 / 390 × 844 / 402 × 874 / 430 × 932 / 1440 × 900 (the machine whole, no black band on a phone; the
//            screen on the glass; the TUNE button in the top band, never beside a key) · ZERO SERVER CALLS: the request list is the page's own files.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { FRAMES as F } from '../../js/games/breach/frames.js';
import { fitOf } from '../../js/games/breach/fit.js';
import { CONFIG, codeOf, playMs, lengthOf } from '../../js/games/breach/engine.js';
import { SCREEN } from '../../js/games/breach/screen.js';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const ONLY = arg('--only'), OLD = argv.includes('--old'), WIN = argv.includes('--win');
const DEEP = Number((argv.find(a => a.startsWith('--deep=')) || '--deep=12').slice(7));
const SEED = 20261218;
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'], protocolTimeout: 600000 });

async function open(w, h, query = '', dpr = 2) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], reqs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', r => reqs.push(new URL(r.url()).pathname));
  p.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/breach-lab${query}`, 'breach-lab'), { waitUntil: 'load' });
  await p.waitForFunction("!!document.querySelector('#app .br-stage.is-ready')", { timeout: 30000 });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, reqs, bad, w, h, fingers: new Map(), close: () => ctx.close() };
}
const mid = (t, i) => { const f = fitOf(t.w, t.h, F), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };
/** finger `n` down at x, y — or up (no x). Each PRESS gets a FRESH touch id, and each event carries ONLY the finger that changed (as
 *  puppeteer's own multi-touch does) — the reviewer found the first helper reused ids + lifted the wrong finger */
let touchId = 1;
async function finger(t, n, x, y) {
  if (x === undefined) { const p = t.fingers.get(n); if (!p) return; t.fingers.delete(n); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [p] }); return; }
  const p = { x, y, id: touchId++ }; t.fingers.set(n, p); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
}
const tapAt = async (t, x, y) => { await finger(t, 1, x, y); await finger(t, 1); };
const tapKey = (t, k) => tapAt(t, ...mid(t, k));
const st = t => t.p.evaluate(() => { const s = window.__breachLab.state(); return { phase: s.phase, round: s.round, idx: s.idx, end: s.end, returns: s.returns, score: s.best.reduce((a, b) => a + b, 0), code: s.code, t: s.t, last: s.last, at: s.at, shown: window.__breachLab.shown() }; });
/** the recorder: every frame, every light layer's opacity — the most ever on at once, and the playback's keys in order */
const record = t => t.p.evaluate(() => {
  const L = [...document.querySelectorAll('.br-lit')];
  window.__rec = { max: 0, bad: [], seq: [], frames: 0 };
  (function f() {
    const on = L.map(l => Number(getComputedStyle(l).opacity)), n = on.filter(v => v > 0.02).length, r = window.__rec;
    r.frames++; if (n > r.max) r.max = n; if (n > 1 && r.bad.length < 8) r.bad.push(on.map(v => v.toFixed(2)).join(' '));
    const s = window.__breachLab && window.__breachLab.shown(); if (s !== undefined && r.seq[r.seq.length - 1] !== s) r.seq.push(s);
    requestAnimationFrame(f);
  })();
});
const rec = t => t.p.evaluate(() => window.__rec);
const until = (t, js, ms = 20000) => t.p.waitForFunction(js, { timeout: ms, polling: 'raf' });
const shot = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };

const NEIGHBOURS = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [0, 4], [1, 3], [1, 5], [2, 4]];
async function fastTaps(query, label) {
  const t = await open(390, 844, query);
  await record(t);
  // the page's own pointer log: every press must arrive ONCE, on the key it was aimed at, and lift (proves the touches are what they claim)
  await t.p.evaluate(() => { window.__ptr = []; const st = document.querySelector('.br-stage'); for (const ty of ['pointerdown', 'pointerup', 'pointercancel']) st.addEventListener(ty, e => window.__ptr.push([ty, e.pointerId, Math.round(e.clientX), Math.round(e.clientY)])); });
  const aimed = [];
  const press = async (n, k) => { const [x, y] = mid(t, k); aimed.push([Math.round(x), Math.round(y)]); await finger(t, n, x, y); };
  for (const [a, c] of NEIGHBOURS) {
    for (const [x, y] of [[a, c], [c, a]]) {            // ONE finger: x, y, x, y … 60 ms apart
      for (let i = 0; i < 4; i++) { await press(1, i % 2 ? y : x); await finger(t, 1); await sleep(60); }
    }
    // TWO fingers: x down, y down 60 ms later (x still held), x up, y up — then the other way round
    for (const [x, y] of [[a, c], [c, a]]) {
      await press(1, x); await sleep(60); await press(2, y); await sleep(60);
      await finger(t, 1); await sleep(60); await finger(t, 2); await sleep(60);
    }
  }
  await sleep(500);
  const ptr = await t.p.evaluate(() => window.__ptr), downs = ptr.filter(e => e[0] === 'pointerdown'), ups = ptr.filter(e => e[0] !== 'pointerdown');
  const once = new Set(downs.map(e => e[1])).size === downs.length && downs.every(d => ups.filter(u => u[1] === d[1]).length === 1);
  const onKey = downs.length === aimed.length && downs.every((d, i) => Math.abs(d[2] - aimed[i][0]) <= 1 && Math.abs(d[3] - aimed[i][1]) <= 1);
  ok(once && onKey, `${label}: the touches are what they claim — ${downs.length} presses (${aimed.length} aimed), each its own pointer, each on its key, each lifted once`);
  const r = await rec(t);
  ok(r.max <= 1, `${label}: taps 60 ms apart on every pair of neighbours, one finger + two — never two light layers on at once (most at once: ${r.max} in ${r.frames} frames${r.bad.length ? '; e.g. ' + r.bad[0] : ''})`);
  ok(await t.p.evaluate(() => [...document.querySelectorAll('.br-lit')].every(l => Number(getComputedStyle(l).opacity) === 0)), `${label}: every key dark again after the last lift`);
  await shot(t, `e2e-fast-${OLD ? 'old' : 'new'}`);
  await t.close();
  return r.max;
}

try {
  if (OLD) { await fastTaps('', 'P1\'s lab (the RED half)'); throw 'done'; }
  if (!ONLY || ONLY === 'fast') await fastTaps('?keys', 'THE HALF-LIT KEYS (?keys)');

  if (!ONLY || ONLY === 'game') {
    const t = await open(390, 844, `?seed=${SEED}`), code = codeOf(SEED);
    let s = await st(t);
    ok(s.phase === 'idle' && s.shown === -1 && JSON.stringify(s.code) === JSON.stringify(code), 'it starts idle, every key dark, the code = the engine\'s for this seed');
    await shot(t, 'game-01-idle-390');
    await record(t);
    // ---- the playback
    await tapAt(t, 195, 780);                      // a touch anywhere starts the run
    s = await st(t); ok(s.phase === 'play' && s.round === 0, 'a touch starts LAYER 01\'s playback');
    await until(t, "window.__breachLab.shown() >= 0", 3000); await shot(t, 'game-02-playback-390');
    await tapKey(t, code[0]); s = await st(t);
    ok(s.phase === 'play' && s.idx === 0 && s.score === 0, 'a tap DURING the playback does nothing (no score, no lock)');
    await until(t, "window.__breachLab.state().phase === 'input'", 8000);
    await shot(t, 'game-02b-your-turn-390');
    let r = await rec(t);
    ok(JSON.stringify(r.seq.filter(k => k >= 0)) === JSON.stringify(code.slice(0, 3)), `the playback lit the code's first 3 keys in order (${r.seq.filter(k => k >= 0).join(' ')} — the code ${code.slice(0, 3).join(' ')})`);
    ok(r.max <= 1, `ONE KEY LIT AT A TIME through the playback (most at once: ${r.max})`);
    // ---- your taps: each lights + sinks AT ONCE, in the touch's own task
    const lag = [];
    async function play(round, gap = 260) {
      const n = lengthOf(round);
      for (let i = 0; i < n; i++) {
        const k = code[i];
        const before = Date.now();
        await finger(t, 1, ...mid(t, k));            // (CDP returns once the page has handled the touch: the light must already be on)
        const now = await t.p.evaluate(() => ({ lit: window.__breachLab.shown(), sink: [...document.querySelectorAll('.br-sink')].findIndex(e => e.classList.contains('is-on')), over: /locked|granted/.test(window.__breachLab.state().phase) }));
        lag.push(Date.now() - before);
        if (!now.over && (now.lit !== k || now.sink !== k)) ok(false, `LAYER ${round + 1} tap ${i + 1}: key ${k} lit + sunk at once (lit ${now.lit}, sunk ${now.sink})`);
        await finger(t, 1); await sleep(gap);
      }
    }
    await play(0);
    s = await st(t); ok(s.score === 3 && (s.phase === 'clear' || s.phase === 'play') && (s.round === 0 || s.round === 1), `LAYER 01 cleared: 3 taps (${s.phase}, score ${s.score})`);
    await shot(t, 'game-03-clear-390');
    for (let round = 1; round < DEEP - 1; round++) {
      await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, playMs(lengthOf(round)) + CONFIG.clearMs + 4000);
      if (round === 3) { await sleep(400); await shot(t, 'game-04-input-layer04-390'); }
      await play(round, round > 6 ? 200 : 260);
      if (round === 4) { await sleep(150); await shot(t, 'game-05-clear-layer05-390'); }
    }
    let want = 0; for (let r0 = 0; r0 < DEEP - 1; r0++) want += lengthOf(r0);
    await until(t, `window.__breachLab.state().round === ${DEEP - 1}`, 8000);
    s = await st(t); ok(s.round === DEEP - 1 && s.score === want, `LAYER ${String(DEEP).padStart(2, '0')} reached: ${s.score} taps (want ${want})`);
    ok(lag.every(v => v < 250), `every tap lit its key in the touch's own task (the slowest round trip ${Math.max(...lag)} ms, most of it the wire)`);
    r = await rec(t); ok(r.max <= 1, `ONE KEY LIT AT A TIME over ${r.frames} frames of play (most at once: ${r.max})`);
    await until(t, `window.__breachLab.state().phase === 'play' && window.__breachLab.shown() >= 0`, 6000); await shot(t, `game-06-playback-layer${DEEP}-390`);
    // ---- THE TAP CLOCK: the warning from 3 s, LOCKED OUT past 5 s
    await until(t, "window.__breachLab.state().phase === 'input'", 20000);
    await sleep(CONFIG.warnMs + 250);
    ok(await t.p.evaluate(() => document.querySelector('.br-tube').classList.contains('is-warn')), 'the clock\'s WARNING from 3 s: the screen flickers (+ the line stutters)');
    await shot(t, 'game-07-warning-390');
    await until(t, "window.__breachLab.state().phase === 'locked'", 4000);
    s = await st(t); ok(s.end === 'clock' && s.shown === -1, `past 5 s: LOCKED OUT by the clock, every key dark (score kept: ${s.score})`);
    await sleep(1500); await shot(t, 'game-08-locked-clock-390');
    ok(await t.p.evaluate(() => (JSON.parse(localStorage.getItem('breach-lab-log') || '[]').at(-1) || {}).end === 'clock'), 'THE RUN LOG kept it');
    // ---- a new code: a touch after the ending
    await tapAt(t, 195, 780); s = await st(t); ok(s.phase === 'idle' && s.score === 0, 'a touch after the ending = a NEW CODE');
    // ---- a WRONG KEY
    await tapAt(t, 195, 780); await until(t, "window.__breachLab.state().phase === 'input'", 8000);
    const wrongK = (code[0] + 1) % 6;
    await tapKey(t, wrongK); s = await st(t);
    const red = await t.p.evaluate(k => document.querySelectorAll('.br-sink')[k].classList.contains('is-wrong'), wrongK);
    ok(s.phase === 'locked' && s.end === 'wrong' && s.shown === wrongK && red, `a WRONG key = LOCKED OUT at once — and the key taken is SHOWN (lit, sunk, red: ${s.shown})`);
    await tapAt(t, 195, 80); s = await st(t); ok(s.phase === 'locked', 'a touch right after the ending does nothing (no accidental new code)');
    await sleep(100); await shot(t, 'game-09a-wrong-key-390');
    await sleep(700); s = await st(t); ok(s.shown === -1, 'then every key goes dark');
    await shot(t, 'game-09-denied-390');
    await sleep(1400); await tapAt(t, 195, 780);
    // ---- ONE RETURN: a reload replays the round; a second = LOCKED OUT
    await tapAt(t, 195, 780); await until(t, "window.__breachLab.state().phase === 'input'", 8000);
    await tapKey(t, code[0]); await sleep(120);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready')", 20000);
    s = await st(t); ok(s.phase === 'play' && s.round === 0 && s.returns === 1 && s.idx === 0, `a RELOAD mid-round = the one free return: the round replays from its start (${s.phase}, returns ${s.returns})`);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready')", 20000);
    s = await st(t); ok(s.phase === 'locked' && s.end === 'left', `a SECOND leave in the same run = LOCKED OUT (${s.phase} ${s.end})`);
    // a hidden page counts too
    await sleep(1400); await tapAt(t, 195, 780); await tapAt(t, 195, 780); await until(t, "window.__breachLab.state().phase === 'input'", 8000);
    const hide = h => t.p.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await hide(true); s = await st(t); ok(s.phase === 'away' && s.shown === -1, 'a HIDDEN page = a leave (away; every key dark)');
    await sleep(300); await hide(false); s = await st(t); ok(s.phase === 'play' && s.round === 0, 'back = the round replays from its start');
    await hide(true); s = await st(t); ok(s.phase === 'locked' && s.end === 'left', 'hidden a second time = LOCKED OUT');
    // ---- THE TUNING PANEL: a 5-symbol code, won
    await sleep(1400);
    const tune = await t.p.evaluate(() => { const r = document.querySelector('.br-tune').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.height, getComputedStyle(document.querySelector('.br-tune')).borderRadius]; });
    ok(tune[2] <= 32 && parseFloat(tune[3]) <= 4, `the TUNE button: small + square-cornered (${tune[2]} px, ${tune[3]})`);
    await tapAt(t, tune[0], tune[1]); await sleep(200);
    ok(await t.p.evaluate(() => !!document.querySelector('.br-panel')), 'TUNE opens the panel'); await shot(t, 'game-10-panel-390');
    await t.p.evaluate(() => { const i = document.querySelector('.br-p-num'); i.value = '5'; i.dispatchEvent(new Event('change')); });
    ok(await t.p.evaluate(() => JSON.parse(localStorage.getItem('breach-lab-cfg')).max === 5), 'CODE LENGTH 5 is kept on this phone');
    ok(await t.p.evaluate(() => [...document.querySelectorAll('.br-p-log li')].length >= 3 && /LAYER \d\d · \d+ taps · \d+ pts/.test(document.querySelector('.br-p-log li').textContent)), 'THE RUN LOG lists the runs (date · layer · taps · points · settings)');
    await t.p.evaluate(() => [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === 'NEW CODE').click());
    ok(await t.p.evaluate(() => !document.querySelector('.br-panel') && window.__breachLab.cfg().max === 5), 'NEW CODE: the panel closes, the new code is 5 symbols long');
    await tapAt(t, 195, 780);
    for (let round = 0; round < 3; round++) { await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, 9000); await play(round); }
    s = await st(t); ok(s.phase === 'granted' && s.score === 12 && s.shown === -1, `the whole (5-symbol) code = ACCESS GRANTED (${s.phase}, ${s.score} taps)`);
    await sleep(1500); await shot(t, 'game-11-granted-390');
    ok(await t.p.evaluate(() => (JSON.parse(localStorage.getItem('breach-lab-log')).at(-1) || {}).points === 100), 'the whole code = 100 points in THE RUN LOG');
    await t.p.evaluate(() => localStorage.removeItem('breach-lab-cfg'));
    if (WIN) {   // the owner's whole code: 20 layers, 250 taps
      await tapAt(t, 195, 780); await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready')", 20000);
      await tapAt(t, 195, 780); const t0 = Date.now();
      for (let round = 0; round < 20; round++) { await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, playMs(lengthOf(round)) + CONFIG.clearMs + 5000); if (round === 12 || round === 16) await shot(t, `game-12-layer${round + 1}-390`); await play(round, 160); }
      s = await st(t); ok(s.phase === 'granted' && s.score === 250, `THE WHOLE CODE (the owner's numbers): ACCESS GRANTED, 250 taps in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
      await sleep(1500); await shot(t, 'game-12-granted-250-390');
    }
    ok(!t.errs.length && !t.bad.length, `no page error, no 404 (${[...t.errs, ...t.bad].slice(0, 2).join(' | ') || '—'})`);
    // ---- ZERO SERVER CALLS: the page's own files
    const own = ['/breach-lab', '/assets/favicon-64.png', '/css/breach-lab.css', ...['lab', 'frames', 'fit', 'engine', 'status', 'screen', 'font', 'tones', 'panel'].map(m => `/js/games/breach/${m}.js`),
      '/assets/breach/off.webp', '/assets/breach/empty.webp', ...F.lit.map((l, i) => `/assets/breach/lit-${i}.webp`)];
    const other = [...new Set(t.reqs)].filter(q => !own.includes(q));
    ok(other.length === 0 && !t.reqs.some(q => q.startsWith('/api/')), `ZERO SERVER CALLS: its own ${new Set(t.reqs).size} files only${other.length ? ' — also ' + other.join(', ') : ''}`);
    await t.close();
  }

  if (ONLY === 'video') {
    // ---- THE RECORDING (for the owner — never a check): a real run, LAYER 01 → 05, then a wrong key → ACCESS DENIED. Silent (a screencast
    // carries no sound). Needs an ffmpeg: FFMPEG=<path> (on the beelink: the imageio-ffmpeg package's own)
    const t = await open(390, 844, `?seed=${SEED}`, 2), code = codeOf(SEED), file = join(OUT || '.', 'breach-p2-run.webm');
    const rec = await t.p.screencast({ path: file, ffmpegPath: process.env.FFMPEG || 'ffmpeg', fps: 30 });
    await sleep(800); await tapAt(t, 195, 780);
    for (let round = 0; round < 5; round++) {
      await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, 15000);
      await sleep(350);
      for (let i = 0; i < lengthOf(round); i++) { await finger(t, 1, ...mid(t, code[i])); await sleep(120); await finger(t, 1); await sleep(230); }
    }
    await until(t, "window.__breachLab.state().round === 5 && window.__breachLab.state().phase === 'input'", 15000);
    await sleep(500); for (let i = 0; i < 3; i++) { await finger(t, 1, ...mid(t, code[i])); await sleep(120); await finger(t, 1); await sleep(230); }
    await sleep(3400);                                   // the clock's warning shows …
    await finger(t, 1, ...mid(t, (code[3] + 2) % 6)); await finger(t, 1); await sleep(2600);   // … then a WRONG key
    await rec.stop(); await t.close();
    ok(true, `the recording: ${file}`);
  }

  if (!ONLY || ONLY === 'perf') {
    // ---- 60 fps + NO LAYOUT, NO IMAGE DECODE DURING PLAY: an upright iPhone's size (3x) with the CPU slowed 4 x; a Chrome trace over the
    // first rounds (the playback + real taps); every frame's time from requestAnimationFrame
    const t = await open(390, 844, `?seed=${SEED}`, 3), code = codeOf(SEED);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.p.evaluate(() => { window.__ft = []; window.__slow = []; let l = 0; (function f(ts) { if (l) { window.__ft.push(ts - l); if (ts - l > 25) { const s = window.__breachLab.state(); window.__slow.push(`${(ts - l).toFixed(0)}ms@${s.phase}${s.round}+${Math.round(performance.timeOrigin + ts - s.at)}`); } } l = ts; requestAnimationFrame(f); })(); });
    await sleep(600);
    await t.p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
    await t.p.evaluate(() => { window.__ft = []; window.__slow = []; });
    await tapAt(t, 195, 780);
    for (let round = 0; round < 4; round++) {
      await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, 15000);
      for (let i = 0; i < lengthOf(round); i++) { await finger(t, 1, ...mid(t, code[i])); await sleep(90); await finger(t, 1); await sleep(220); }
    }
    await until(t, "window.__breachLab.state().round === 4 && window.__breachLab.shown() >= 0", 15000); await sleep(800);
    const trace = JSON.parse(new TextDecoder().decode(await t.p.tracing.stop())), ft = await t.p.evaluate(() => window.__ft);
    const ev = trace.traceEvents || trace, count = n => ev.filter(e => e.name === n).length;
    // (a lone PNG decode is the tab's FAVICON — a probe with the favicon refused has none; every frame of the game is a WebP)
    const layouts = count('Layout'), decodes = ev.filter(e => /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name) && !(e.name === 'Decode Image' && e.args && e.args.imageType === 'png')).length;
    if (process.env.BR_DEBUG) { const t0 = ev.find(e => e.name === 'TracingStartedInBrowser' || e.ts)?.ts || 0; for (const e of ev.filter(e => /Decode/.test(e.name))) console.log('     decode', e.name, ((e.ts - t0) / 1000).toFixed(0), 'ms', JSON.stringify(e.args).slice(0, 200), e.pid, e.tid, (ev.find(m => m.name === 'thread_name' && m.pid === e.pid && m.tid === e.tid) || {}).args?.name, (ev.find(m => m.name === 'process_name' && m.pid === e.pid) || {}).args?.name); }
    const sorted = ft.slice().sort((x, y) => x - y), p95 = sorted[Math.floor(sorted.length * 0.95)], slow = ft.filter(v => v > 25).length;
    console.log(`     slow frames: ${(await t.p.evaluate(() => window.__slow)).join(' ') || '—'}`);
    console.log(`     perf: ${ft.length} frames · median ${sorted[Math.floor(sorted.length / 2)].toFixed(1)} ms · p95 ${p95.toFixed(1)} ms · over 25 ms: ${slow} · Layout ${layouts} · image decodes ${decodes} · Paint ${count('Paint')}`);
    ok(p95 <= 20 && slow <= Math.max(2, ft.length * 0.01), `60 fps through 4 layers of play at 390 × 844 @3x, CPU slowed 4 x (p95 ${p95.toFixed(1)} ms; ${slow} of ${ft.length} frames over 25 ms)`);
    ok(layouts === 0, `NO LAYOUT during play (${layouts} Layout events — a key is a class, the screen a canvas)`);
    ok(decodes === 0, `NO IMAGE DECODE during play (${decodes} — every frame decoded AND drawn once, unseen, before the stage answered: THE WARM-UP)`);
    await t.close();
  }

  if (!ONLY || ONLY === 'sizes') {
    for (const [w, h] of [[375, 667], [390, 844], [402, 874], [430, 932], [1440, 900]]) {
      const s = await open(w, h, `?seed=${SEED}`, w > 700 ? 1 : 3);
      const r = await s.p.evaluate(() => { const q = document.querySelector('.br-pic').getBoundingClientRect(), c = document.querySelector('.br-tube').getBoundingClientRect(), u = document.querySelector('.br-tune').getBoundingClientRect(); return { l: q.left, t: q.top, w: q.width, h: q.height, sx: document.documentElement.scrollWidth, sy: document.documentElement.scrollHeight, c: [c.left, c.top, c.width, c.height], u: [u.left, u.top, u.bottom, u.left, u.right] }; });
      const f = fitOf(w, h, F), u = f.k * F.pxu, cx = r.l + r.w / 2, cy = r.t + r.h / 2;
      ok(Math.abs(r.l - f.left) < 1 && Math.abs(r.t - f.top) < 1 && Math.abs(r.w - f.w) < 1, `${w} × ${h}: the page places the master where THE FIT says`);
      const m = { l: cx - 4.72 * u, r: cx + 4.72 * u, t: cy - 8.62 * u, b: cy + 9.95 * u };
      ok(m.l >= 0 && m.r <= w && m.t >= 0 && m.b <= h, `${w} × ${h}: the machine is whole on the screen`);
      if (w < 700) ok(r.l <= 0.5 && r.t <= 0.5 && r.l + r.w >= w - 0.5 && r.t + r.h >= h - 0.5, `${w} × ${h}: edge to edge — the picture covers the whole screen`);
      ok(Math.abs(r.c[0] - (f.left + SCREEN.x * f.k)) < 1 && Math.abs(r.c[2] - SCREEN.w * f.k) < 1, `${w} × ${h}: the screen sits on the tube's glass (${r.c[2].toFixed(0)} × ${r.c[3].toFixed(0)} px)`);
      const tb = { l: r.u[3] - 4, r: r.u[4] + 4, t: r.u[1] - 7, b: r.u[2] + 7 }, hit = q => !(tb.r <= q.l || q.r <= tb.l || tb.b <= q.t || q.b <= tb.t);
      const keyBoxes = F.keys.map(k => ({ l: f.left + k.x * f.k, r: f.left + (k.x + k.w) * f.k, t: f.top + k.y * f.k, b: f.top + (k.y + k.h) * f.k }));
      ok(!keyBoxes.some(hit) && !hit({ l: r.c[0], r: r.c[0] + r.c[2], t: r.c[1], b: r.c[1] + r.c[3] }), `${w} × ${h}: the TUNE button (+ its 44 px tap area) never touches a key or the screen`);
      ok(r.sx <= w && r.sy <= h, `${w} × ${h}: nothing scrolls`);
      await shot(s, `size-${w}x${h}-idle`);
      await tapAt(s, w / 2, h - 60); await until(s, "window.__breachLab.shown() >= 0", 4000); await shot(s, `size-${w}x${h}-playback`);
      ok(!s.errs.length && !s.bad.length, `${w} × ${h}: no page error, no 404`);
      await s.close();
    }
  }
} catch (e) { if (e !== 'done') { fails++; console.log('FAIL', e && e.stack || e); } } finally { await b.close(); }
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
