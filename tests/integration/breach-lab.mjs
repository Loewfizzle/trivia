// BREACH P2 + P3 — THE LAB PLAYS, in a real browser (docs/breach.md "THE LAB"; the page: /breach-lab — js/games/breach/lab.js).
//   node tests/integration/breach-lab.mjs "<chromium>" [<shots folder>] [--base http://localhost:5173] [--only fast|game|endings|perf|sizes|shots|video] [--old] [--win] [--deep=12]
//   P3: GAME follows the owner's order (the boot, the LINE typing, the beat, the playback) + THE GRACE · ENDINGS = the loss on the glass →
//   THE LOCKED SCREEN from the saved result (dead keys flicker LOCKED, the slot), TUNE's SHOW LOCKED (LOSS / WIN), WIN NOW step by step
//   (the file full screen, the copy, back out to the locked win) · SHOTS (the owner's pictures, never a check) at 390 / 402 / 430.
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
import { SCREEN, fileLayout, COORD_MIN } from '../../js/games/breach/screen.js';
import { SET } from '../../js/games/breach/sfx-set.js';
import { graceOf } from '../../js/games/breach/engine.js';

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
const st = t => t.p.evaluate(() => { const s = window.__breachLab.state(); return { phase: s.phase, round: s.round, idx: s.idx, end: s.end, returns: s.returns, score: s.best.reduce((a, b) => a + b, 0), code: s.code, t: s.t, last: s.last, at: s.at, shown: window.__breachLab.shown(), mode: window.__breachLab.mode(), view: window.__breachLab.view(), model: window.__breachLab.model() }; });
/** a lab button (NEW CODE, TUNE) tapped where it is */
const tapEl = async (t, sel) => { const r = await t.p.evaluate(q => { const e = document.querySelector(q); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, sel); if (r) await tapAt(t, ...r); return !!r; };
const tune = async (t, label) => { await tapEl(t, '.br-tune'); await sleep(150); if (label) await t.p.evaluate(l => [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === l).click(), label); await sleep(100); };
/** a new code from an ending: the lab's NEW CODE (it shows once the ending has settled on THE LOCKED SCREEN) */
const newCode = async t => { await until(t, "!document.querySelector('.br-again').hidden", 9000); await tapEl(t, '.br-again'); await until(t, "window.__breachLab.state().phase === 'idle'", 3000); };
const LINE_MS = CONFIG.lineMs + CONFIG.clearMs;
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
    s = await st(t); ok(s.phase === 'line' && s.round === 0 && s.model.kind === 'boot', 'a touch starts the run: THE BOOT (the tube comes on), then LAYER 01\'s line');
    await until(t, "window.__breachLab.model().kind === 'run' && window.__breachLab.model().typing && window.__breachLab.model().text.length > 0", 4000);
    s = await st(t); ok(s.phase === 'line' && s.model.text.length < s.model.whole.length && s.shown === -1, `THE LINE TYPES before the code (${JSON.stringify(s.model.text)} of ${JSON.stringify(s.model.whole)}) — no key lit`);
    await shot(t, 'game-01b-line-typing-390');
    await until(t, "window.__breachLab.state().phase === 'play'", 3000);
    s = await st(t); ok(s.model.text === s.model.whole && !s.model.typing, 'the line is whole before the playback (it never types while the code plays)');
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
      await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, playMs(lengthOf(round)) + LINE_MS + 4000);
      if (round === 3) { await sleep(400); await shot(t, 'game-04-input-layer04-390'); }
      await play(round, round > 6 ? 200 : 260);
      if (round === 4) { await sleep(150); await shot(t, 'game-05-clear-layer05-390'); }
    }
    let want = 0; for (let r0 = 0; r0 < DEEP - 1; r0++) want += lengthOf(r0);
    await until(t, `window.__breachLab.state().round === ${DEEP - 1}`, 9000);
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
    await until(t, "window.__breachLab.mode() === 'locked'", 7000); s = await st(t);
    ok(s.model.kind === 'end' && s.model.stage === 2 && s.model.layer === DEEP && /^\d\d:\d\d:\d\d$/.test(s.model.count) && !('taps' in s.model), `the ending settles on THE LOCKED SCREEN: LOCKED OUT · LAYER ${s.model.layer} · ${s.model.points} POINTS · the countdown ${s.model.count} (eight characters, never the taps)`);
    // ---- a new code: the lab's NEW CODE
    await newCode(t); s = await st(t); ok(s.phase === 'idle' && s.score === 0 && s.mode === 'run' && s.view === 'none', 'NEW CODE (the lab\'s) = a fresh code, the machine back in place');
    // ---- a WRONG KEY
    await tapAt(t, 195, 780); await until(t, "window.__breachLab.state().phase === 'input'", 8000);
    const wrongK = (code[0] + 1) % 6;
    // (P3b — THE LOSS IN TWO STAGES: every change of the glass's model recorded, frame by frame, from the wrong key to the locked screen)
    await t.p.evaluate(() => { window.__loss = []; (function f() { const m = window.__breachLab.model(), k = m ? `${m.kind}:${m.stage || 0}:${m.on ? 1 : 0}:${m.tear ? 't' : '-'}:${window.__breachLab.mode()}` : ''; const L = window.__loss; if (L[L.length - 1] !== k) L.push(k); if (L.length < 200) requestAnimationFrame(f); })(); });
    await tapKey(t, wrongK); s = await st(t);
    const red = await t.p.evaluate(k => document.querySelectorAll('.br-sink')[k].classList.contains('is-wrong'), wrongK);
    ok(s.phase === 'locked' && s.end === 'wrong' && s.shown === wrongK && red, `a WRONG key = LOCKED OUT at once — and the key taken is SHOWN (lit, sunk, red: ${s.shown})`);
    ok(await t.p.evaluate(() => document.querySelector('.br-quake').className.includes('is-shake')), 'and THE MACHINE SHAKES (never colour alone)');
    ok(await t.p.evaluate(k => !document.querySelectorAll('.br-lit')[k].classList.contains('is-on') && getComputedStyle(document.querySelectorAll('.br-sink-red')[k]).opacity === '1', wrongK), 'the taken key burns RED (its own colour off: never mistaken for the Bitcoin orange)');
    await tapAt(t, 195, 80); s = await st(t); ok(s.phase === 'locked' && s.mode === 'run', 'a touch right after the ending does nothing (no accidental new code)');
    await sleep(100); await shot(t, 'game-09a-wrong-key-390');
    await sleep(700); s = await st(t); ok(s.shown === -1, 'then every key goes dark');
    await shot(t, 'game-09-denied-390');
    await tapKey(t, 2); s = await st(t); ok(s.model.flick === true, 'a tap on a key after the ending flickers LOCKED on the glass');
    await until(t, "window.__breachLab.mode() === 'locked'", 7000);
    {
      const seq = (await t.p.evaluate(() => window.__loss)).filter(k => k.startsWith('end:')), one = seq.filter(k => k.startsWith('end:1:')), flashes = one.filter((k, i) => k.split(':')[2] === '1' && (i === 0 || one[i - 1].split(':')[2] === '0')).length;
      ok(flashes >= 2 && flashes <= 3 && one.some(k => k.includes(':t:')) && one.every(k => k.endsWith(':run')), `THE LOSS, STAGE 1: ACCESS DENIED alone on the glass, FLASHING ${flashes} times (on / off, torn as it comes on)`);
      const last = seq[seq.length - 1], cut = seq.findIndex(k => k.startsWith('end:2:'));
      ok(cut > 0 && seq.slice(cut).every(k => k.startsWith('end:2:') && k.endsWith(':locked')) && seq.slice(0, cut).every(k => k.startsWith('end:1:')) && last.startsWith('end:2:'), 'STAGE 2 only after it: THE LOCKED SCREEN (never the two on the glass together)');
      s = await st(t); ok(s.model.stage === 2 && s.model.layer === 1 && /^\d\d:\d\d:\d\d$/.test(s.model.count) && !('tear' in s.model), `three tiers: LOCKED OUT · LAYER 01 · ${s.model.points} POINTS · ${s.model.count}`);
    }
    await newCode(t);
    // ---- ONE RETURN: a reload replays the round; a second = LOCKED OUT
    await tapAt(t, 195, 780); await until(t, "window.__breachLab.state().phase === 'input'", 8000);
    await tapKey(t, code[0]); await sleep(120);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready')", 20000);
    s = await st(t); ok(s.phase === 'line' && s.round === 0 && s.returns === 1 && s.idx === 0, `a RELOAD mid-round = the one free return: the round replays from its line (${s.phase}, returns ${s.returns})`);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready')", 20000);
    s = await st(t); const left = await t.p.evaluate(() => window.__breachLab.saved());
    ok(s.mode === 'locked' && left && left.end === 'left' && s.model.kind === 'end', `a SECOND leave in the same run = LOCKED OUT — the reload lands on THE LOCKED SCREEN, from the saved result (${s.mode} ${left && left.end})`);
    // a hidden page counts too
    await newCode(t); await tapAt(t, 195, 780); await until(t, "window.__breachLab.state().phase === 'input'", 8000);
    const hide = h => t.p.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await hide(true); s = await st(t); ok(s.phase === 'away' && s.shown === -1, 'a HIDDEN page = a leave (away; every key dark)');
    await sleep(300); await hide(false); s = await st(t); ok(s.phase === 'line' && s.round === 0, 'back = the round replays from its line');
    await hide(true); s = await st(t); ok(s.phase === 'locked' && s.end === 'left', 'hidden a second time = LOCKED OUT');
    // ---- THE TUNING PANEL: a 3-layer code (3 + 4 + 5), won
    await until(t, "!document.querySelector('.br-again').hidden", 9000);
    const tune = await t.p.evaluate(() => { const r = document.querySelector('.br-tune').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.height, getComputedStyle(document.querySelector('.br-tune')).borderRadius]; });
    ok(tune[2] <= 32 && parseFloat(tune[3]) <= 4, `the TUNE button: small + square-cornered (${tune[2]} px, ${tune[3]})`);
    await tapAt(t, tune[0], tune[1]); await sleep(200);
    ok(await t.p.evaluate(() => !!document.querySelector('.br-panel')), 'TUNE opens the panel'); await shot(t, 'game-10-panel-390');
    await t.p.evaluate(() => { const i = document.querySelector('.br-p-num'); i.value = '3'; i.dispatchEvent(new Event('change')); });
    ok(await t.p.evaluate(() => JSON.parse(localStorage.getItem('breach-lab-cfg')).layers === 3), 'THE LAST LAYER (3) is kept on this phone — ONE number');
    ok(await t.p.evaluate(() => [...document.querySelectorAll('.br-p-log li')].length >= 3 && /LAYER \d\d · \d+ taps · \d+ pts/.test(document.querySelector('.br-p-log li').textContent)), 'THE RUN LOG lists the runs (date · layer · taps · points · settings)');
    await t.p.evaluate(() => [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === 'NEW CODE').click());
    ok(await t.p.evaluate(() => !document.querySelector('.br-panel') && window.__breachLab.cfg().max === 5 && window.__breachLab.cfg().layers === 3), 'NEW CODE: the panel closes, the new code ends at LAYER 03 (5 symbols)');
    await tapAt(t, 195, 780);
    for (let round = 0; round < 3; round++) { await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, 9000); await play(round); }
    s = await st(t); ok(s.phase === 'granted' && s.score === 12 && s.shown === -1 && s.model.kind === 'granted', `the whole (3-layer) code = ACCESS GRANTED (${s.phase}, ${s.score} taps)`);
    await sleep(800); await shot(t, 'game-11-granted-390');
    ok(await t.p.evaluate(() => (JSON.parse(localStorage.getItem('breach-lab-log')).at(-1) || {}).points === 100), 'the whole code = 100 points in THE RUN LOG');
    await until(t, "window.__breachLab.mode() === 'win'", 4000); s = await st(t); ok(s.view === 'in', 'then THE FILE: the view moves in to the monitor');
    await t.p.evaluate(() => localStorage.removeItem('breach-lab-cfg'));
    if (WIN) {   // the owner's whole code: 15 layers, 150 taps
      await until(t, "window.__breachLab.win().at >= window.__breachLab.win().T.done", 20000); await tapAt(t, 195, 60);
      await newCode(t); await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready')", 20000);
      await tapAt(t, 195, 780); const t0 = Date.now();
      for (let round = 0; round < 15; round++) { await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, playMs(lengthOf(round)) + LINE_MS + 5000); if (round === 9 || round === 13) await shot(t, `game-12-layer${round + 1}-390`); await play(round, 160); }
      s = await st(t); ok(s.phase === 'granted' && s.score === 150, `THE WHOLE CODE (the owner's numbers): ACCESS GRANTED, 150 taps in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
      await sleep(1500); await shot(t, 'game-12-granted-150-390');
    }
    ok(!t.errs.length && !t.bad.length, `no page error, no 404 (${[...t.errs, ...t.bad].slice(0, 2).join(' | ') || '—'})`);
    // ---- ZERO SERVER CALLS: the page's own files
    const own = ['/breach-lab', '/assets/favicon-64.png', '/css/breach-lab.css', ...['lab', 'frames', 'fit', 'engine', 'status', 'screen', 'font', 'tones', 'panel', 'sfx', 'sfx-set', 'win', 'files', 'days', 'credits'].map(m => `/js/games/breach/${m}.js`), '/js/core/week.js',
      '/assets/breach/off.webp', '/assets/breach/empty.webp', ...F.lit.map((l, i) => `/assets/breach/lit-${i}.webp`), ...Object.keys(SET).filter(k => k !== 'v').map(k => `/${SET[k].src}`), ...[1, 2, 3, 4, 5, 6].map(n => `/assets/breach/file-${n}.webp`)];
    const other = [...new Set(t.reqs)].filter(q => !own.includes(q));
    ok(other.length === 0 && !t.reqs.some(q => q.startsWith('/api/')), `ZERO SERVER CALLS: its own ${new Set(t.reqs).size} files only${other.length ? ' — also ' + other.join(', ') : ''}`);
    await t.close();
  }

  if (!ONLY || ONLY === 'endings') {
    const t = await open(390, 844, `?seed=${SEED}`), code = codeOf(SEED);
    await t.ctx.overridePermissions(BASE, ['clipboard-read', 'clipboard-write']); await t.cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    // ---- THE GRACE in the page: a tap ~100 ms before the last key goes out = the first answer (judged at the playback's end)
    await tapAt(t, 195, 780); await until(t, "window.__breachLab.state().phase === 'play'", 5000);
    let s = await st(t);
    const end = s.at + playMs(3), from = graceOf({ round: 0, at: s.at, cfg: CONFIG }).from;
    await t.p.evaluate(target => new Promise(r => { const f = () => (performance.timeOrigin + performance.now() >= target ? r() : requestAnimationFrame(f)); f(); }), end - 110);
    await tapKey(t, code[0]); s = await st(t);
    const held = s.phase === 'input' && s.idx === 1 && s.last === end;
    ok(held, `THE GRACE: a tap in the last key's last ${end - from} ms (the touch at ~${end - 110 - end} ms) = the first answer, judged at the playback's end (${s.phase}, ${s.idx} good, the clock from ${s.last - end} ms)`);
    // ---- THE LOCKED SCREEN (LOSS) from a saved result: the slot, the countdown, dead keys
    await tune(t, 'SHOW LOCKED (LOSS)'); await sleep(900); s = await st(t);
    ok(s.mode === 'locked' && s.view === 'locked' && s.model.kind === 'end' && s.model.stage === 2 && s.model.layer === 7 && /^\d\d:\d\d:\d\d$/.test(s.model.count), `SHOW LOCKED (LOSS): LOCKED OUT · LAYER 07 · ${s.model.points} POINTS · the countdown ${s.model.count}, from the saved result`);
    const saved = await t.p.evaluate(() => JSON.parse(localStorage.getItem('breach-lab-done')));
    ok(saved && saved.end === 'wrong' && !('taps' in saved), 'the locked screen\'s whole source = the saved result (no taps in it)');
    const box = await t.p.evaluate(() => { const k = [...document.querySelectorAll('.br-sink')].map(e => e.getBoundingClientRect()), sl = document.querySelector('.br-slot').getBoundingClientRect(); return { keyBottom: Math.max(...k.map(r => r.bottom)), slotTop: sl.top, slotOn: document.querySelector('.br-slot').classList.contains('is-on') }; });
    ok(box.slotOn && box.keyBottom <= box.slotTop + 1, `THE SLOT for P4's daily buttons: the machine moved up clear of it (the keys end at ${box.keyBottom.toFixed(0)}, the slot starts at ${box.slotTop.toFixed(0)})`);
    await shot(t, 'end-01-locked-loss-390');
    const L = fitOf(390, 844 - 76, F), lk = i => [L.left + (F.keys[i].x + F.keys[i].w / 2) * L.k, L.top + (F.keys[i].y + F.keys[i].h / 2) * L.k];
    await tapAt(t, ...lk(4)); s = await st(t); ok(s.model.flick === true && s.shown === -1, 'a DEAD key: a tap only flickers LOCKED on the glass (no light, no sound, no run)');
    await sleep(80); await shot(t, 'end-02-locked-flicker-390');
    ok(await t.p.evaluate(() => [...document.querySelectorAll('.br-lit')].every(l => !l.classList.contains('is-on'))), 'every key stays dark');
    // ---- THE FILE picker + SHOW LOCKED (WIN)
    await tune(t);
    await t.p.evaluate(() => { [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === 'FILE 3').click(); [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === 'CLOSE').click(); });
    await tune(t, 'SHOW LOCKED (WIN)'); await until(t, "window.__breachLab.mode() === 'locked' && window.__breachLab.model() && window.__breachLab.model().kind === 'file'", 5000);
    await until(t, "!!window.__breachLab.model().pid", 5000); s = await st(t);
    ok(s.model.n === 3 && s.model.of === 6 && s.model.coords.join(' ') === `00°00'00"N 000°00'00"W` && /^\d\d:\d\d:\d\d$/.test(s.model.count), `SHOW LOCKED (WIN): FILE ${s.model.n} / ${s.model.of}, the stand-in coordinates + the countdown — the picture on the glass`);
    {      // (P3b) the layout the screen draws with: the picture across the glass, ONE readable line under it, the countdown the biggest thing
      const kL = fitOf(390, 844 - 76, F).k, Lw = fileLayout(SCREEN.w, SCREEN.h, kL, 22, true);
      ok(Lw.photo.w >= SCREEN.w * 0.9 && Lw.photo.w * Lw.photo.h >= SCREEN.w * SCREEN.h * 0.48 && Lw.line && Lw.line.p * kL >= COORD_MIN && Lw.count.p > Lw.line.p * 2 && Lw.photo.y + Lw.photo.h <= Lw.line.y && Lw.line.y + Lw.line.h <= Lw.count.yt, `THE LOCKED WIN at 390 pt: the picture ${(Lw.photo.w * kL).toFixed(0)} × ${(Lw.photo.h * kL).toFixed(0)} px (${(Lw.photo.w * Lw.photo.h / SCREEN.w / SCREEN.h * 100).toFixed(0)} % of the glass), the coordinates' dots ${(Lw.line.p * kL).toFixed(2)} px (the line: ${COORD_MIN}), the countdown's ${(Lw.count.p * kL).toFixed(2)} px`);
      const small = fitOf(375, 667 - 76, F).k, Ls = fileLayout(SCREEN.w, SCREEN.h, small, 22, true);
      ok(!Ls.line && Ls.count && Ls.photo.h > Lw.photo.h, `where the line could not be read (375 × 667: ${(Math.min(SCREEN.w * 0.96 / 131, 99) * small).toFixed(2)} px dots) THE COUNTDOWN WINS: no coordinates line, a taller picture`);
    }
    await shot(t, 'end-03-locked-win-390');
    await tapEl(t, '.br-gcopy'); await sleep(200);
    ok((await t.p.evaluate(() => navigator.clipboard.readText())) === `00°00'00"N 000°00'00"W` && (await st(t)).model.copied, 'the coordinates on the glass COPY (COPIED on the glass)');
    const glass = [L.left + (SCREEN.x + SCREEN.w * 0.25) * L.k, L.top + (SCREEN.y + SCREEN.h * 0.25) * L.k];
    await tapAt(t, ...glass); await sleep(1300); s = await st(t);
    ok(s.mode === 'win' && s.view === 'in', 'a tap on the picture opens the file full screen again (no typing: the final picture)');
    await shot(t, 'end-04-file-again-390');
    const cf = await t.p.evaluate(() => { const e = document.querySelector('.br-close'), r = e.getBoundingClientRect(), c = getComputedStyle(e); return { hidden: e.hidden, text: e.textContent, h: r.height, w: r.width, x: r.left + r.width / 2, y: r.top + r.height / 2, bottom: r.bottom, radius: c.borderRadius, font: parseFloat(c.fontSize), color: c.color }; });
    ok(!cf.hidden && cf.text === 'CLOSE FILE' && cf.h <= 36 && cf.h + 10 >= 44 && parseFloat(cf.radius) <= 4 && cf.font >= 14 && cf.bottom < 844 && /196, 255, 217/.test(cf.color), `CLOSE FILE under the loaded file: small (${cf.w.toFixed(0)} × ${cf.h} px, a 44 px tap area), square-cornered, the terminal's green, ${cf.font} px letters`);
    await tapAt(t, cf.x, cf.y); await sleep(900); s = await st(t); ok(s.mode === 'locked' && s.view === 'locked' && s.model.kind === 'file', 'CLOSE FILE: back to THE LOCKED WIN');
    await tapAt(t, ...glass); await sleep(1300); await tapAt(t, 195, 60); await sleep(900); s = await st(t); ok(s.mode === 'locked' && s.view === 'locked', 'and a tap ANYWHERE (off the coordinates) closes it too');
    // ---- WIN NOW: the whole win, step by step
    await tune(t, 'WIN NOW'); s = await st(t);
    ok(s.phase === 'granted' && s.model.kind === 'granted' && !(await t.p.evaluate(() => (JSON.parse(localStorage.getItem('breach-lab-log') || '[]')).length)), 'WIN NOW: ACCESS GRANTED (a shortcut — never in THE RUN LOG)');
    await until(t, "window.__breachLab.mode() === 'win'", 4000);
    const T = await t.p.evaluate(() => window.__breachLab.win().T);
    ok(await t.p.evaluate(() => document.querySelector('.br-close').hidden), 'no CLOSE FILE while the file is still loading');
    ok(T.type < T.scramble && T.scramble < T.enter && T.enter < T.reveal && T.reveal < T.done, `THE FILE's order: the cursor → the symbols type (${T.type} ms) → the scramble (${T.scramble}) → Enter (${T.enter}) → the picture loads (${T.reveal}–${T.done})`);
    await until(t, "window.__breachLab.win().at >= window.__breachLab.win().T.done + 200", 20000);
    const filed = await t.p.evaluate(() => JSON.parse(localStorage.getItem('breach-lab-done')));
    ok(filed.end === 'granted' && filed.points === 100 && filed.file && filed.file.n === 3 && /^assets\/breach\/file-3\.webp$/.test(filed.file.img), 'the win\'s file = files.js\'s answer (FILE 3 — the picker), saved for THE LOCKED SCREEN');
    await t.p.evaluate(() => { document.querySelector('.br-live').textContent = ''; });
    await tapEl(t, '.br-copy'); await sleep(200);
    ok((await t.p.evaluate(() => document.querySelector('.br-live').textContent)) === 'Coordinates copied.' && (await t.p.evaluate(() => navigator.clipboard.readText())) === `00°00'00"N 000°00'00"W`, 'a tap on the coordinates copies them (one line, ready for a map)');
    ok(await t.p.evaluate(() => !document.querySelector('.br-close').hidden), 'CLOSE FILE shows once the picture has loaded');
    await shot(t, 'end-05-file-done-390');
    await tapAt(t, 195, 60); await sleep(900); s = await st(t); ok(s.mode === 'locked' && s.model.kind === 'file', 'then out to THE LOCKED WIN');
    ok(!t.errs.length && !t.bad.length, `no page error, no 404 (${[...t.errs, ...t.bad].slice(0, 2).join(' | ') || '—'})`);
    await t.close();
  }

  if (ONLY === 'shots') {
    // ---- THE OWNER's PICTURES (never a check): every P3 screen at 390 / 402 / 430 pt (3x) — a round change with the status line, the
    // wrong key, the loss + the countdown, both locked screens, the win step by step; the six files at phone size (390)
    for (const [w, h] of [[390, 844], [402, 874], [430, 932]]) {
      const t = await open(w, h, `?seed=${SEED}`, 3), code = codeOf(SEED), tag = `${w}`;
      const keyMid = i => { const f = fitOf(w, h, F), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };
      await tapAt(t, w / 2, h - 60); await sleep(350); await shot(t, `${tag}-01-boot`);
      await until(t, "window.__breachLab.state().phase === 'input'", 8000);
      for (let i = 0; i < 3; i++) { await tapAt(t, ...keyMid(code[i])); await sleep(220); }
      await sleep(250); await shot(t, `${tag}-02-layer-clear`);
      await until(t, "window.__breachLab.state().phase === 'line' && window.__breachLab.model().text.length > 6", 4000); await shot(t, `${tag}-03-line-typing-layer02`);
      await until(t, "window.__breachLab.state().phase === 'input'", 8000);
      await tapAt(t, ...keyMid((code[0] + 2) % 6)); await sleep(30); await shot(t, `${tag}-04-wrong-key`);
      await sleep(900); await shot(t, `${tag}-05-access-denied`);
      await sleep(2000); await shot(t, `${tag}-06-locked-out`);
      await until(t, "window.__breachLab.mode() === 'locked'", 8000); await sleep(700); await shot(t, `${tag}-07-locked-loss-countdown`);
      await tune(t, 'SHOW LOCKED (LOSS)'); await sleep(900); await shot(t, `${tag}-08-show-locked-loss`);
      await tune(t, 'SHOW LOCKED (WIN)'); await until(t, "window.__breachLab.model() && !!window.__breachLab.model().pid", 6000); await sleep(800); await shot(t, `${tag}-09-show-locked-win`);
      await tune(t, 'WIN NOW'); const t0 = Date.now();
      const T = await (async () => { await until(t, "window.__breachLab.mode() === 'win'", 4000); return t.p.evaluate(() => window.__breachLab.win().T); })();
      const atWin = async (ms, name) => { await until(t, `window.__breachLab.win().at >= ${ms}`, 20000); await shot(t, `${tag}-${name}`); };
      await atWin(-300, '10-win-zoom'); await atWin(T.type - 200, '11-win-cursor'); await atWin(T.type + 700, '12-win-symbols-typing');
      await atWin(T.scramble + 500, '13-win-scramble'); await atWin(T.enter + 200, '14-win-enter'); await atWin(T.reveal + 1600, '15-win-loading'); await atWin(T.done + 300, '16-win-file');
      void t0;
      if (w === 390) for (let n = 1; n <= 6; n++) {
        await tune(t); await t.p.evaluate(k => { [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === `FILE ${k}`).click(); [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === 'CLOSE').click(); }, n);
        await tune(t, 'SHOW LOCKED (WIN)'); await until(t, "window.__breachLab.model() && !!window.__breachLab.model().pid", 6000); await sleep(300);
        const L = fitOf(w, h - 76, F); await tapAt(t, L.left + (SCREEN.x + SCREEN.w * 0.25) * L.k, L.top + (SCREEN.y + SCREEN.h * 0.5) * L.k);
        await sleep(1700); await shot(t, `390-file-${n}`);
      }
      ok(!t.errs.length && !t.bad.length, `${tag}: the shots taken, no page error`);
      await t.close();
    }
  }

  if (ONLY === 'keys') {
    // ---- THE KEYS, for the owner (never a check): every key dark, then each key lit (held, ?keys), at 390 / 402 / 430 pt (3x) —
    // `--tag before|after`: P3b's before / after of the re-render (the sheets are put together from these)
    const tag = arg('--tag') || 'after';
    for (const [w, h] of [[390, 844], [402, 874], [430, 932]]) {
      const t = await open(w, h, '?keys', 3);
      await sleep(300); await shot(t, `keys-${tag}-${w}-unlit`);
      for (let k = 0; k < 6; k++) { await finger(t, 1, ...mid(t, k)); await sleep(160); await shot(t, `keys-${tag}-${w}-lit-${k}`); await finger(t, 1); await sleep(650); }
      ok(!t.errs.length && !t.bad.length, `${w}: the keys' pictures taken (${tag})`);
      await t.close();
    }
  }

  if (ONLY === 'video') {
    // ---- THE RECORDINGS (for the owner — never a check), silent (a screencast carries no sound): at 390 / 402 / 430 pt — a real run,
    // LAYER 01 → 03, then a WRONG key → ACCESS DENIED → THE LOCKED SCREEN; then WIN NOW → THE FILE. Needs an ffmpeg: FFMPEG=<path>
    for (const [w, h] of [[390, 844], [402, 874], [430, 932]]) {
      const t = await open(w, h, `?seed=${SEED}`, 2), code = codeOf(SEED), file = join(OUT || '.', `breach-p3-${w}.webm`);
      const keyMid = i => { const f = fitOf(w, h, F), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };
      const rec = await t.p.screencast({ path: file, ffmpegPath: process.env.FFMPEG || 'ffmpeg', fps: 30 });
      await sleep(800); await tapAt(t, w / 2, h - 60);
      for (let round = 0; round < 3; round++) {
        await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, 15000);
        await sleep(350);
        for (let i = 0; i < lengthOf(round); i++) { await finger(t, 1, ...keyMid(code[i])); await sleep(120); await finger(t, 1); await sleep(230); }
      }
      await until(t, "window.__breachLab.state().round === 3 && window.__breachLab.state().phase === 'input'", 15000);
      await sleep(500); for (let i = 0; i < 2; i++) { await finger(t, 1, ...keyMid(code[i])); await sleep(120); await finger(t, 1); await sleep(230); }
      await finger(t, 1, ...keyMid((code[2] + 2) % 6)); await finger(t, 1);
      await until(t, "window.__breachLab.mode() === 'locked'", 9000); await sleep(1800);
      await tune(t, 'WIN NOW'); await until(t, "window.__breachLab.mode() === 'win' && window.__breachLab.win().at >= window.__breachLab.win().T.done + 1500", 25000);
      await tapAt(t, w / 2, 60); await sleep(1800);
      await rec.stop(); await t.close();
      ok(true, `the recording: ${file}`);
    }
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
