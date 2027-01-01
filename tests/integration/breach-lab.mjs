// BREACH P2 + P3 — THE LAB PLAYS, in a real browser (docs/breach.md "THE LAB"; the page: /breach-lab — js/games/breach/lab.js).
//   node tests/integration/breach-lab.mjs "<chromium>" [<shots folder>] [--base http://localhost:5173] [--only fast|seed|game|endings|room|plasma|perf|sizes|shots|p3c|video|keys] [--old] [--win] [--deep=12]
//   P3b: ROOM = THE ROOM WAKES UP (each stage by TUNE's LAYER jump + by real play: what is lit, FAIR — the big moves only between rounds,
//   nothing over a key's glass or the tube's text — the eye opens ONCE, reduced motion, the endings) · PERF also measures the DEEPEST stage ·
//   KEYS = the owner's before / after pictures of the keys (--tag before|after).
//   P3: GAME follows the owner's order (the boot, the LINE typing, the beat, the playback) + THE GRACE · ENDINGS = the loss on the glass →
//   THE LOCKED SCREEN from the saved result (dead keys flicker LOCKED, no button band), TUNE's SHOW LOCKED (LOSS / WIN), WIN NOW step by step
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
import { CONFIG, codeOf, playMs, lengthOf, dailySeedOf, isDailySeed } from '../../js/games/breach/engine.js';
import { SCREEN, fileLayout, COORD_MIN } from '../../js/games/breach/screen.js';
import { SET } from '../../js/games/breach/sfx-set.js';
import { graceOf } from '../../js/games/breach/engine.js';
import { lookAt, SIGN_GROUPS, stageOf, EYE_STEP } from '../../js/games/breach/room.js';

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
  await p.waitForFunction("!!document.querySelector('#app .br-stage.is-ready[data-load-step=ready]')", { timeout: 30000 });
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

  // THE FABLE REVIEW — THE LAB NEVER PLAYS A REAL DAY'S CODE (the owner, Dec 20 — engine.js "THE SEED SPACES"): a day's (marked) seed asked by
  // ?seed= — as it is, negative, as hex — is REFUSED: the lab's own random code plays; a kept run planted on one is dropped; the checks' own
  // seed still plays its code
  if (!ONLY || ONLY === 'seed') {
    const day = dailySeedOf(20261221), dayCode = codeOf(day).join('');
    for (const q of [String(day), String(day - 2 ** 32), `0x${day.toString(16)}`]) {
      const t = await open(390, 844, `?seed=${q}`);
      const r = await t.p.evaluate(() => ({ seed: window.__breachLab.run().seed, code: window.__breachLab.state().code.join(''), mark: document.querySelector('.br-stage').dataset.seed || '' }));
      ok(r.mark === 'refused' && r.seed !== day && !isDailySeed(r.seed) && r.code !== dayCode, `?seed=${q} (a day's code): REFUSED — the lab plays its own code (seed ${r.seed})`);
      await t.close();
    }
    const t = await open(390, 844, '');
    const own = await t.p.evaluate(() => window.__breachLab.run().seed);
    await t.p.evaluate(d => sessionStorage.setItem('breach-lab-run', JSON.stringify({ seed: d, over: {}, ev: [{ t: 'start', at: Math.round(performance.timeOrigin + performance.now()) }] })), day);
    await t.p.reload({ waitUntil: 'load' });
    await t.p.waitForFunction("!!document.querySelector('#app .br-stage.is-ready[data-load-step=ready]')", { timeout: 30000 });
    const k = await t.p.evaluate(() => ({ seed: window.__breachLab.run().seed, phase: window.__breachLab.state().phase }));
    ok(!isDailySeed(own) && !isDailySeed(k.seed) && k.seed !== day && k.phase === 'idle', `a kept run PLANTED on a day's seed is dropped: a fresh code of the lab's own (seed ${k.seed}, ${k.phase})`);
    await t.close();
    const u = await open(390, 844, `?seed=${SEED}`);
    const g = await u.p.evaluate(() => ({ code: window.__breachLab.state().code.join(''), mark: document.querySelector('.br-stage').dataset.seed || '' }));
    ok(g.code === codeOf(SEED).join('') && g.mark === '', 'the checks\' own seed still plays its code');
    await u.close();
  }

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
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready[data-load-step=ready]')", 20000);
    s = await st(t); ok(s.phase === 'line' && s.round === 0 && s.returns === 1 && s.idx === 0, `a RELOAD mid-round = the one free return: the round replays from its line (${s.phase}, returns ${s.returns})`);
    await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready[data-load-step=ready]')", 20000);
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
      await newCode(t); await t.p.reload({ waitUntil: 'load' }); await until(t, "!!document.querySelector('.br-stage.is-ready[data-load-step=ready]')", 20000);
      await tapAt(t, 195, 780); const t0 = Date.now();
      for (let round = 0; round < 15; round++) { await until(t, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, playMs(lengthOf(round)) + LINE_MS + 5000); if (round === 9 || round === 13) await shot(t, `game-12-layer${round + 1}-390`); await play(round, 160); }
      s = await st(t); ok(s.phase === 'granted' && s.score === 150, `THE WHOLE CODE (the owner's numbers): ACCESS GRANTED, 150 taps in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
      await sleep(1500); await shot(t, 'game-12-granted-150-390');
    }
    ok(!t.errs.length && !t.bad.length, `no page error, no 404 (${[...t.errs, ...t.bad].slice(0, 2).join(' | ') || '—'})`);
    // ---- ZERO SERVER CALLS: the page's own files
    const own = ['/breach-lab', '/assets/favicon-64.png', '/css/breach-lab.css', ...['lab', 'frames', 'fit', 'engine', 'status', 'screen', 'font', 'tones', 'panel', 'sfx', 'sfx-set', 'win', 'files', 'days', 'room', 'plasma'].map(m => `/js/games/breach/${m}.js`), '/js/core/week.js', '/js/core/alt-pairs.js',
      '/assets/breach/off.webp', '/assets/breach/empty.webp', ...F.lit.map((l, i) => `/assets/breach/lit-${i}.webp`), ...[...F.room.signs, ...F.room.cables, ...F.room.eye, F.room.eyeGlow].map(l => `/${l.src}`), `/${F.room.dim}`, ...Object.keys(SET).filter(k => k !== 'v').map(k => `/${SET[k].src}`), '/assets/breach/standin.webp'];   // (P4a — THE SECRET FILES: the lab's ONE stand-in picture; the six photos are the server's alone)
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
    // ---- THE LOCKED SCREEN (LOSS) from a saved result: NO BUTTON BAND (P3c), the countdown, dead keys
    await tune(t, 'SHOW LOCKED (LOSS)'); await sleep(900); s = await st(t);
    ok(s.mode === 'locked' && s.view === 'locked' && s.model.kind === 'end' && s.model.stage === 2 && s.model.layer === 7 && /^\d\d:\d\d:\d\d$/.test(s.model.count), `SHOW LOCKED (LOSS): LOCKED OUT · LAYER 07 · ${s.model.points} POINTS · the countdown ${s.model.count}, from the saved result`);
    const saved = await t.p.evaluate(() => JSON.parse(localStorage.getItem('breach-lab-done')));
    ok(saved && saved.end === 'wrong' && !('taps' in saved), 'the locked screen\'s whole source = the saved result (no taps in it)');
    const box = await t.p.evaluate(() => { const k = [...document.querySelectorAll('.br-sink')].map(e => e.getBoundingClientRect()), z = getComputedStyle(document.querySelector('.br-zoom')).transform; return { keyBottom: Math.max(...k.map(r => r.bottom)), slot: !!document.querySelector('.br-slot'), still: z === 'none' || z === 'matrix(1, 0, 0, 1, 0, 0)', dock: window.__breachLab.dock() }; });
    const fl = fitOf(390, 844, F), collars = fl.top + Math.max(...F.keys.map(k => k.y + k.h)) * fl.k;      // (the hook starts 6 px under the keys' COLLARS — the sinks are their glass, a little higher)
    ok(!box.slot && box.still && Math.abs(box.dock.top - 6 - collars) < 1 && box.dock.top > box.keyBottom && box.dock.h > 12, `NO BUTTON BAND (P3c): no slot, the machine stays where the game had it; P4's hook = the ${box.dock.h.toFixed(0)} px under the keys (from ${box.dock.top.toFixed(0)})`);
    await shot(t, 'end-01-locked-loss-390');
    const L = fitOf(390, 844, F), lk = i => [L.left + (F.keys[i].x + F.keys[i].w / 2) * L.k, L.top + (F.keys[i].y + F.keys[i].h / 2) * L.k];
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
      const kL = fitOf(390, 844, F).k, Lw = fileLayout(SCREEN.w, SCREEN.h, kL, 22, true);
      ok(Lw.photo.w >= SCREEN.w * 0.9 && Lw.photo.w * Lw.photo.h >= SCREEN.w * SCREEN.h * 0.48 && Lw.line && Lw.line.p * kL >= COORD_MIN && Lw.count.p > Lw.line.p * 2 && Lw.photo.y + Lw.photo.h <= Lw.line.y && Lw.line.y + Lw.line.h <= Lw.count.yt, `THE LOCKED WIN at 390 pt: the picture ${(Lw.photo.w * kL).toFixed(0)} × ${(Lw.photo.h * kL).toFixed(0)} px (${(Lw.photo.w * Lw.photo.h / SCREEN.w / SCREEN.h * 100).toFixed(0)} % of the glass), the coordinates' dots ${(Lw.line.p * kL).toFixed(2)} px (the line: ${COORD_MIN}), the countdown's ${(Lw.count.p * kL).toFixed(2)} px`);
      const small = fitOf(375, 667, F).k, Ls = fileLayout(SCREEN.w, SCREEN.h, small, 22, true);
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
    ok(filed.end === 'granted' && filed.points === 100 && filed.file && filed.file.n === 3 && /^assets\/breach\/standin\.webp$/.test(filed.file.img), 'the win\'s file = files.js\'s answer (FILE 3 — the picker; P4a: the lab\'s stand-in picture), saved for THE LOCKED SCREEN');
    await t.p.evaluate(() => { document.querySelector('.br-live').textContent = ''; });
    await tapEl(t, '.br-copy'); await sleep(200);
    ok((await t.p.evaluate(() => document.querySelector('.br-live').textContent)) === 'Coordinates copied.' && (await t.p.evaluate(() => navigator.clipboard.readText())) === `00°00'00"N 000°00'00"W`, 'a tap on the coordinates copies them (one line, ready for a map)');
    ok(await t.p.evaluate(() => !document.querySelector('.br-close').hidden), 'CLOSE FILE shows once the picture has loaded');
    await shot(t, 'end-05-file-done-390');
    await tapAt(t, 195, 60); await sleep(900); s = await st(t); ok(s.mode === 'locked' && s.model.kind === 'file', 'then out to THE LOCKED WIN');
    ok(!t.errs.length && !t.bad.length, `no page error, no 404 (${[...t.errs, ...t.bad].slice(0, 2).join(' | ') || '—'})`);
    await t.close();
  }

  if (!ONLY || ONLY === 'room') {
    // ---- THE ROOM WAKES UP (P3b): every stage through TUNE's LAYER jump, then by real play; what is lit; FAIR; the eye; reduced motion
    const t = await open(390, 844, `?seed=${SEED}`), code = codeOf(SEED);
    const room = () => t.p.evaluate(() => window.__breachLab.room());
    const css = (sel, prop, all) => t.p.evaluate((q, pr, a) => { const e = [...document.querySelectorAll(q)].map(n => getComputedStyle(n)[pr]); return a ? e : e[0]; }, sel, prop, all);
    let r = await room();
    ok(r.stage === 0 && !r.signs.length && !r.cables && !r.dust && !r.dim && !r.eye, 'before a run the room is QUIET (nothing lit)');
    ok((await css('.br-rm-sign', 'opacity', true)).every(v => v === '0') && (await css('.br-rm-cable', 'opacity', true)).every(v => v === '0') && (await css('.br-rm-eye', 'opacity', true)).every(v => v === '0') && (await css('.br-rm-dim', 'opacity')) === '0', 'every room layer is dark (opacity 0)');
    // the stages by LAYER (the pure table = the owner's: 1–2 · 3–6 · 7–9 · 10–12 · 13–15)
    ok([1, 2, 3, 6, 7, 9, 10, 12, 13, 15].map(stageOf).join('') === '0011223344' && [2, 3, 4, 5, 6, 15].map(l => lookAt(l).signs).join('') === '012344', 'the stages: 1–2 quiet · 3–6 signs + cables · 7–9 sparks + dust · 10–12 lights fail · 13–15 the eye; one more sign group a layer from 3, all four from 6');
    for (const layer of [1, 4, 8, 11, 14]) {
      await t.p.evaluate(n => window.__breachLab.jump(n), layer);
      let s = await st(t); r = await room();
      const want = lookAt(layer), signs = SIGN_GROUPS.slice(0, want.signs).flat().sort().join(' ');
      ok(s.phase === 'line' && s.round === layer - 1 && s.model.layer === layer && r.stage === want.stage && r.between === true, `LAYER jump → ${String(layer).padStart(2, '0')}: its line begins at once, the room at stage ${want.stage} (${['quiet', 'signs', 'sparks', 'fail', 'eye'][want.stage]}), between rounds`);
      ok(r.signs.slice().sort().join(' ') === signs && r.cables === want.cables && r.dust === want.dust && r.dim === want.dim && r.eye === want.eye, `LAYER ${layer}: signs [${signs || '—'}] · cables ${want.cables} · dust ${want.dust} · lights failing ${want.dim} · the eye ${want.eye}`);
      // the burst is ON only now (the line phase) …
      const burst = await t.p.evaluate(() => ({ go: document.querySelectorAll('.br-rm-spk.is-go').length, glitch: document.querySelector('.br-tube').classList.contains('is-glitch'), dimAnim: getComputedStyle(document.querySelector('.br-rm-dim')).animationName, cabAnim: getComputedStyle(document.querySelector('.br-rm-cable')).animationName }));
      ok(burst.go === (want.sparks ? (want.dim ? 2 : 1) : 0) && burst.glitch === want.glitch && (want.dim ? burst.dimAnim === 'br-rm-fail' : burst.dimAnim === 'none') && (want.cables ? burst.cabAnim === 'br-rm-surge' : burst.cabAnim === 'none'), `LAYER ${layer}, between rounds: sparks ${burst.go} burst(s) · the flicker ${burst.dimAnim} · the glitch ${burst.glitch} · the cables ${burst.cabAnim}`);
      if (layer === 8) { await sleep(260); await shot(t, 'room-sparks-390'); }
      if (layer === 14) { await sleep(EYE_STEP * 2 + 100); await shot(t, 'room-eye-opening-390'); }
      // … and GONE when the code plays: only the gentle loops stay
      await until(t, "window.__breachLab.state().phase === 'play' && window.__breachLab.shown() >= 0", 6000);
      const calm = await t.p.evaluate(() => ({ r: window.__breachLab.room(), go: document.querySelectorAll('.br-rm-spk.is-go').length, glitch: document.querySelector('.br-tube').classList.contains('is-glitch'), dimAnim: getComputedStyle(document.querySelector('.br-rm-dim')).animationName, dim: Number(getComputedStyle(document.querySelector('.br-rm-dim')).opacity), cabAnim: getComputedStyle(document.querySelector('.br-rm-cable')).animationName, fall: getComputedStyle(document.querySelector('.br-rm-fall')).animationName,
        sparkOn: [...document.querySelectorAll('.br-rm-flash, .br-rm-sp')].some(e => Number(getComputedStyle(e).opacity) > 0.01), tear: Number(getComputedStyle(document.querySelector('.br-rm-tear')).opacity) }));
      ok(!calm.r.between && calm.go === 0 && !calm.glitch && calm.dimAnim === 'none' && calm.fall === 'none' && !calm.sparkOn && calm.tear === 0 && (want.cables ? calm.cabAnim === 'br-rm-pulse' : calm.cabAnim === 'none'), `LAYER ${layer}, THE CODE PLAYS: no spark, no flicker, no glitch, no falling dust — the cables ${calm.cabAnim === 'none' ? 'dark' : 'only pulse'}${want.dim ? `, the shade steady at ${calm.dim.toFixed(2)}` : ''}`);
      if (want.dim) ok(calm.dim > 0.25 && calm.dim < 0.5, `LAYER ${layer}: the brown-out STAYS in play (a steady ${calm.dim.toFixed(2)} — never a flash)`);
      await sleep(900);
      // (P3c: the lit signs glow as THE PLASMA — the rendered green pictures are its mask, hidden under it while it runs; without WebGL they show)
      const lit = await t.p.evaluate(() => ({ signs: [...document.querySelectorAll('.br-rm-sign')].map(e => [e.dataset.id, e.classList.contains('is-on'), Number(getComputedStyle(e).opacity)]), plasma: document.querySelector('.br-rm').classList.contains('is-plasma'), on: window.__breachLab.plasma().on, eye: [...document.querySelectorAll('.br-rm-eye')].map(e => Number(getComputedStyle(e).opacity)) }));
      const groupsLit = want.signs;
      ok(lit.signs.every(([id, on, o]) => on === signs.split(' ').includes(id) && (lit.plasma ? o < 0.02 : on ? o > 0.98 : o < 0.02)) && (!lit.plasma || lit.on.every((v, g) => (g < groupsLit ? v > 0.9 : v < 0.02))), `LAYER ${layer}: the lit signs are ON (${lit.signs.filter(v => v[1]).length} of 7${lit.plasma ? ` — as THE PLASMA, its pairs ${lit.on.map(v => v.toFixed(2)).join(' ')}` : ''}), the rest dark`);
      if (want.eye) { await sleep(EYE_STEP * 5); ok((await css('.br-rm-eye', 'opacity', true)).every(v => Number(v) > 0.98), 'THE CARVED EYE IS OPEN: all five frames on'); }
      else ok(lit.eye.every(o => o < 0.02), `LAYER ${layer}: the eye is shut`);
      await until(t, "window.__breachLab.state().phase === 'input'", 12000);
      await shot(t, `room-layer${String(layer).padStart(2, '0')}-390`);
    }
    // ---- the eye opens ONCE: LAYER 14 → 15 by real play: no second opening, it stays open
    {
      for (let i = 0; i < lengthOf(13); i++) { await tapKey(t, code[i]); await sleep(170); }
      await until(t, "window.__breachLab.state().round === 14 && window.__breachLab.state().phase === 'line'", 6000);
      const log = await t.p.evaluate(() => window.__breachLab.roomLog());
      ok(log.filter(e => e.eye).length === 1 && (await room()).eye, `the eye opens ONCE a run (eye-opens once: ${log.filter(e => e.eye).length}) and stays open on LAYER 15`);
    }
    // ---- … and by the REAL path: LAYER 12's last tap -> the eye starts in the BREATH (the clear), LAYER 13's line never opens it again
    {
      await t.p.evaluate(() => window.__breachLab.jump(12)); await until(t, "window.__breachLab.state().phase === 'input'", 15000);
      ok(!(await room()).eye, 'LAYER 12: the eye is still shut');
      for (let i = 0; i < lengthOf(11); i++) { await tapKey(t, code[i]); if (i < lengthOf(11) - 1) await sleep(170); }
      const c = await t.p.evaluate(() => ({ phase: window.__breachLab.state().phase, r: window.__breachLab.room(), n: window.__breachLab.roomLog().filter(e => e.eye).length }));
      ok(c.phase === 'clear' && c.r.eye && c.n === 1 && c.r.stage === 3 && !c.r.between, 'the last tap of LAYER 12: the eye begins to open in the BREATH (its sound is 3.4 s) — nothing else changes yet');
      await until(t, "window.__breachLab.state().round === 12 && window.__breachLab.state().phase === 'line'", 4000);
      const d2 = await t.p.evaluate(() => ({ r: window.__breachLab.room(), n: window.__breachLab.roomLog().filter(e => e.eye).length }));
      ok(d2.n === 1 && d2.r.eye && d2.r.stage === 4, 'LAYER 13\'s line: stage 4, and NO second opening (eye-opens once)');
      await until(t, "window.__breachLab.state().phase === 'play' && window.__breachLab.shown() >= 0", 6000);
      ok((await css('.br-rm-eye', 'opacity', true)).every(v => Number(v) > 0.98), 'the eye is fully open by the first key (its five frames + its own light)');
    }
    // ---- FAIR: nothing of the room lies on a key's glass or the tube — the shade's holes, the dust's drift, the sparks' reach (390 / 402 / 430)
    const holes = await t.p.evaluate(async F => {
      const im = document.querySelector('.br-rm-dim'), c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const a = (x, y) => g.getImageData(Math.round(x / F.w * c.width), Math.round(y / F.h * c.height), 1, 1).data[3];
      const GL = { x: 0.085, y: 0.06 };
      return { keys: F.keys.map(k => Math.max(a(k.x + k.w / 2, k.y + k.h / 2), a(k.x + k.w * (GL.x + 0.02), k.y + k.h * (GL.y + 0.015)), a(k.x + k.w * (1 - GL.x - 0.02), k.y + k.h * (1 - GL.y - 0.015)), a(k.x + k.w * (GL.x + 0.02), k.y + k.h / 2), a(k.x + k.w / 2, k.y + k.h * (1 - GL.y - 0.015)))), tube: Math.max(a(F.s.x + F.s.w / 2, F.s.y + F.s.h / 2), a(F.s.x + F.s.w * 0.12, F.s.y + F.s.h * 0.5), a(F.s.x + F.s.w * 0.5, F.s.y + F.s.h * 0.9)), metal: Math.min(a(F.keys[0].x - 40, F.keys[0].y - 60), a(F.w / 2, 300), a(F.keys[4].x + F.keys[4].w / 2, F.keys[4].y - 20)) };
    }, { w: F.w, h: F.h, keys: F.keys, s: SCREEN });
    ok(holes.keys.every(v => v <= 10) && holes.tube <= 8 && holes.metal >= 235, `THE LIGHTS FAILING never dim a key's glass (read at its very edge too) or the tube: the shade's alpha there ${Math.max(...holes.keys)} / ${holes.tube} of 255 (on the metal ${holes.metal})`);
    await t.close();
    for (const [w, h] of [[390, 844], [402, 874], [430, 932]]) {
      const q = await open(w, h, `?seed=${SEED}`);
      const g = await q.p.evaluate(() => {
        const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
        const k = [...document.querySelectorAll('.br-sink')].map(box), tube = box(document.querySelector('.br-tube'));
        return { keys: k, tube, motes: [...document.querySelectorAll('.br-rm-mote')].map(e => [...box(e), e.classList.contains('is-a') ? 52 : e.classList.contains('is-b') ? 42 : 20]), falls: [...document.querySelectorAll('.br-rm-fall')].map(box), spk: [...document.querySelectorAll('.br-rm-spk')].map(box) };
      });
      const hit = (a, b) => !(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]), solid = [...g.keys, g.tube];
      // (a mote's whole drift: at most 10 px sideways, 8 px up, 52 / 42 / 20 px down — css's br-rm-drift-a / b / c; a fall: 40 px up, 85 px down; a spark: 66 px out + its 13 px halo)
      const motes = g.motes.map(m => [m[0] - 10, m[1] - 8, m[2] + 10, m[3] + m[4]]), falls = g.falls.map(f => [f[0], f[1] - 40, f[2], f[3] + 85]), sparks = g.spk.map(p => [p[0] - 84, p[1] - 62, p[0] + 84, p[1] + 57]);
      ok(!motes.some(m => solid.some(b => hit(m, b))) && !falls.some(m => solid.some(b => hit(m, b))) && !sparks.some(m => solid.some(b => hit(m, b))), `${w} × ${h}: no dust mote, no falling dust, no spark ever crosses a key's glass or the tube (their whole paths)`);
      const big = await q.p.evaluate(() => [...document.querySelectorAll('.br-rm-mote')].map(e => e.getBoundingClientRect().width));
      ok(Math.min(...big) >= 11 && g.spk.every(p => p[0] > 0 && p[0] < w && p[1] > 0), `${w} × ${h}: every mote is ${Math.min(...big).toFixed(1)} px or more across, every spark plug on the screen (read unzoomed)`);
      await q.close();
    }
    // ---- by REAL PLAY: LAYER 02 → 03 lights the first signs + the cables, between rounds; an ending puts the room out / lights it whole
    {
      const u = await open(390, 844, `?seed=${SEED}`);
      const play = async round => { for (let i = 0; i < lengthOf(round); i++) { await tapKey(u, code[i]); await sleep(200); } };
      await tapAt(u, 195, 780);
      for (let round = 0; round < 2; round++) { await until(u, `window.__breachLab.state().round === ${round} && window.__breachLab.state().phase === 'input'`, 9000); ok((await u.p.evaluate(() => window.__breachLab.room())).stage === 0, `LAYER 0${round + 1}: quiet`); await play(round); }
      const inClear = await u.p.evaluate(() => ({ phase: window.__breachLab.state().phase, r: window.__breachLab.room() }));
      ok(inClear.phase === 'clear' && inClear.r.stage === 0 && !inClear.r.signs.length, 'the last tap of LAYER 02 changes nothing yet (the breath)');
      await until(u, "window.__breachLab.state().round === 2 && window.__breachLab.state().phase === 'line'", 4000);
      let r2 = await u.p.evaluate(() => window.__breachLab.room());
      ok(r2.stage === 1 && r2.signs.sort().join(' ') === 'ring triangle' && r2.cables && r2.between, 'LAYER 03\'s LINE: the first two signs light + the cables wake — between rounds');
      await until(u, "window.__breachLab.state().phase === 'input'", 9000);
      await tapKey(u, (code[0] + 1) % 6); await sleep(1200);
      r2 = await u.p.evaluate(() => window.__breachLab.room());
      ok(r2.stage === 0 && !r2.signs.length && !r2.cables && !r2.eye, 'a LOSS: the power goes down — the room goes quiet');
      await u.p.evaluate(() => window.__breachLab.jump(15)); await until(u, "window.__breachLab.state().phase === 'input'", 12000);
      for (let i = 0; i < lengthOf(14); i++) { await tapKey(u, code[i]); await sleep(150); }
      r2 = await u.p.evaluate(() => ({ s: window.__breachLab.state().phase, r: window.__breachLab.room() }));
      ok(r2.s === 'granted' && r2.r.full && r2.r.signs.length === 7 && r2.r.cables && r2.r.eye && !r2.r.dim, 'ACCESS GRANTED: every sign + every cable lit, the lights back, the eye open');
      // TUNE's own LAYER buttons (the owner's way in)
      await until(u, "window.__breachLab.mode() === 'win' && window.__breachLab.win().at >= window.__breachLab.win().T.done", 25000); await tapAt(u, 195, 60); await sleep(900);
      await tune(u); const n = await u.p.evaluate(() => { const b2 = [...document.querySelectorAll('.br-p-btn.is-layer')]; b2.find(e => e.textContent === '08').click(); return b2.length; });
      await sleep(150); const s8 = await st(u);
      ok(n === 15 && s8.phase === 'line' && s8.round === 7 && s8.mode === 'run' && !(await u.p.evaluate(() => document.querySelector('.br-panel'))), `TUNE → THE ROOM · JUMP TO LAYER: ${n} buttons (01 … 15); 08 opens LAYER 08's line at once`);
      ok(!(await u.p.evaluate(() => (JSON.parse(localStorage.getItem('breach-lab-log') || '[]')).length > 1)), 'a jumped run is never logged');
      ok(!u.errs.length && !u.bad.length, `no page error, no 404 (${[...u.errs, ...u.bad].slice(0, 2).join(' | ') || '—'})`);
      await u.close();
    }
    // ---- REDUCED MOTION: no flicker, no glitch, no particle — the stages come as calm fades; ACCESS DENIED stays (no flashing)
    {
      const v = await open(390, 844, `?seed=${SEED}`);
      await v.p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await v.p.evaluate(() => window.__breachLab.jump(14)); await sleep(200);
      const m = await v.p.evaluate(() => ({ r: window.__breachLab.room(), dim: getComputedStyle(document.querySelector('.br-rm-dim')).animationName, cab: getComputedStyle(document.querySelector('.br-rm-cable')).animationName, tube: getComputedStyle(document.querySelector('.br-tube')).animationName,
        parts: [...document.querySelectorAll('.br-rm-mote, .br-rm-fall, .br-rm-flash, .br-rm-sp, .br-rm-tear')].map(e => getComputedStyle(e)).every(c => c.animationName === 'none' && Number(c.opacity) === 0), signT: getComputedStyle(document.querySelector('.br-rm-sign')).transitionDuration }));
      ok(m.r.stage === 4 && m.r.eye && m.dim === 'none' && m.cab === 'none' && m.tube === 'none' && m.parts && parseFloat(m.signT) > 0.3, `REDUCED MOTION at the deepest stage: no flicker (${m.dim}), no pulse (${m.cab}), no glitch (${m.tube}), no dust / sparks — the signs + the eye still fade in (${m.signT})`);
      await until(v, "window.__breachLab.state().phase === 'input'", 12000);
      await v.p.evaluate(() => { window.__on = []; (function f() { const mm = window.__breachLab.model(); if (mm && mm.kind === 'end' && mm.stage === 1) window.__on.push(`${mm.on ? 1 : 0}${mm.tear ? 't' : ''}`); if (window.__breachLab.mode() !== 'locked') requestAnimationFrame(f); })(); });
      await tapKey(v, (code[0] + 1) % 6); await until(v, "window.__breachLab.mode() === 'locked'", 7000);
      const on = await v.p.evaluate(() => window.__on);
      ok(on.length > 10 && on.every(x => x === '1'), 'REDUCED MOTION: ACCESS DENIED stays on the glass, untorn (no flashing) — then the locked screen');
      await v.close();
    }
  }

  if (!ONLY || ONLY === 'plasma') {
    // ---- P3c — THE ENGRAVINGS RUN ON PLASMA + THE RED LAMP BREATHES: the plasma alive (WebGL) in place of the green signs; off at 01–02,
    // waking at 03 (a pair a layer), brighter + faster deeper; DIMMED while the code plays (never off — the lit key the brightest), back up
    // for your turn; THE SURGE as the eye opens (13), over before the code plays; its masks nothing over a key's glass or the tube; the
    // lamp's breath = one 2.5 s eased loop over the shade, fully dark <-> full glow; reduced motion: no flow + a steady lamp
    const t = await open(390, 844, `?seed=${SEED}`);
    const P = () => t.p.evaluate(() => window.__breachLab.plasma());
    let q = await P();
    ok(q.alive && await t.p.evaluate(() => document.querySelector('.br-rm').classList.contains('is-plasma')), 'THE PLASMA is alive (WebGL) — the rendered green signs are its mask, hidden under it');
    ok(q.want.on.every(v => v === 0) && q.on.every(v => v < 0.01), 'before a run: dark (LAYER 01–02\'s stage)');
    // the masks: every sign's middle is lit in its own group's channel; every key's glass + the tube's glass is 0 in every channel
    const probe = (x, y) => t.p.evaluate((a, b) => window.__breachLab.probe(a, b), x, y);
    const groupOf = id => SIGN_GROUPS.findIndex(g => g.includes(id));
    let signsOk = true;
    for (const sg of F.room.signs) { let best = 0; for (let dy = -0.3; dy <= 0.3; dy += 0.05) for (let dx = -0.3; dx <= 0.3; dx += 0.05) { const v = await probe(sg.x + sg.w * (0.5 + dx), sg.y + sg.h * (0.5 + dy)); best = Math.max(best, v[groupOf(sg.id)]); } if (best < 128) signsOk = false; }
    ok(signsOk, 'THE MASK: every sign\'s groove is lit in its own pair\'s channel (its brightness = the rendered lit sign\'s)');
    const glass = [SCREEN, ...F.keys.map(k => ({ x: k.x + k.w * 0.085, y: k.y + k.h * 0.06, w: k.w * 0.83, h: k.h * 0.88 }))];
    let clean = true;
    for (const g of glass) for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const v = await probe(g.x + g.w * i / 8 - (i === 8 ? 0.01 : 0), g.y + g.h * j / 8 - (j === 8 ? 0.01 : 0)); if (v.some(c => c > 0)) clean = false; }
    ok(clean, 'NOTHING over a key\'s glass or the tube\'s glass (81 points each, every channel 0)');
    // the stages
    await t.p.evaluate(() => window.__breachLab.jump(2)); await sleep(900); q = await P();
    ok(q.want.on.every(v => v === 0) && q.on.every(v => v < 0.01), 'LAYER 02: still dark');
    await t.p.evaluate(() => window.__breachLab.jump(3)); await sleep(1200); q = await P();
    ok(q.want.on.join('') === '1000' && q.on[0] > 0.7 && q.on[1] < 0.01, `LAYER 03: the first pair wakes (${q.on.map(v => v.toFixed(2)).join(' ')})`);
    const g3 = q.gain, sp3 = q.speed;
    await t.p.evaluate(() => window.__breachLab.jump(8)); await sleep(2600); q = await P();
    ok(q.want.on.join('') === '1111' && q.gain > g3 + 0.05 && q.speed > sp3 + 0.05, `LAYER 08: every pair, brighter (${g3.toFixed(2)} → ${q.gain.toFixed(2)}) + faster (${sp3.toFixed(2)} → ${q.speed.toFixed(2)})`);
    // FAIR: dimmed in the playback, back up for your turn — and its clock never stops (a flow, never a pulse with the code)
    await until(t, "window.__breachLab.state().phase === 'play'", 6000); await sleep(700); q = await P();
    const t0 = q.t;
    ok(q.dim < 0.78 && q.dim > 0.6, `the code plays: the plasma DIMMED a little (× ${q.dim.toFixed(2)}), never off`);
    await until(t, "window.__breachLab.state().phase === 'input'", 15000); await sleep(1200); q = await P();
    ok(q.dim > 0.95 && q.t > t0, `your turn: back up (× ${q.dim.toFixed(2)}); the colours flowed on through it (t ${t0.toFixed(2)} → ${q.t.toFixed(2)})`);
    // THE SURGE: the eye opens with LAYER 13's line — a swell, gone before the code plays
    await t.p.evaluate(() => window.__breachLab.jump(13));
    const surge = await t.p.evaluate(() => new Promise(done => { const seen = []; const f = () => { const q = window.__breachLab.plasma(), s = window.__breachLab.state(); seen.push({ ph: s.phase, g: q.gain * q.dim, t: q.t, sp: q.speed }); if (s.phase === 'play' && seen.filter(x => x.ph === 'play').length > 20) done(seen); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    const line = surge.filter(x => x.ph === 'line'), play = surge.filter(x => x.ph === 'play');
    const rate = a => (a[a.length - 1].t - a[0].t) / Math.max(1, a.length);
    const midLine = line.slice(Math.floor(line.length * 0.2), Math.floor(line.length * 0.5));
    ok(midLine.length > 3 && rate(midLine) > rate(play) * 1.3, `THE SURGE as the eye opens: the colours rush (${(rate(midLine) * 60).toFixed(2)} vs ${(rate(play) * 60).toFixed(2)} a second in the playback)`);
    const lastLine = line.slice(-6);
    ok(play.length && Math.abs(play[0].sp - lastLine[lastLine.length - 1].sp) < 0.05, 'the surge is OVER before the code plays (no step when the first key lights)');
    // the lamp
    const lamp = await t.p.evaluate(() => { const e = document.querySelector('.br-rm-lamp'), a = e.getAnimations()[0], cs = getComputedStyle(e); return { name: cs.animationName, dur: cs.animationDuration, ease: cs.animationTimingFunction, iter: cs.animationIterationCount, kf: a.effect.getKeyframes().map(k => [k.offset, k.opacity]), z: [...e.parentNode.children].indexOf(e) > [...e.parentNode.children].indexOf(document.querySelector('.br-rm-dim')) }; });
    ok(lamp.name === 'br-rm-lamp' && lamp.dur === '2.5s' && lamp.ease === 'ease-in-out' && lamp.iter === 'infinite' && JSON.stringify(lamp.kf) === JSON.stringify([[0, '0'], [0.5, '1'], [1, '0']]) && lamp.z, `THE RED LAMP BREATHES: ${lamp.dur} ${lamp.ease} — dark → full glow → dark, over the shade`);
    ok(!t.errs.length && !t.bad.length, `no page error (${t.errs.join(' | ')})`);
    await t.close();
    // reduced motion: the colours stand still (no flow, no surge); the lamp a steady soft glow
    const v = await open(390, 844, `?seed=${SEED}`);
    await v.p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await v.p.evaluate(() => window.__breachLab.jump(13)); await sleep(1500);
    const a = await v.p.evaluate(() => window.__breachLab.plasma()); await sleep(1000); const b2 = await v.p.evaluate(() => window.__breachLab.plasma());
    const lampR = await v.p.evaluate(() => { const cs = getComputedStyle(document.querySelector('.br-rm-lamp')); return { anim: cs.animationName, op: cs.opacity }; });
    ok(a.speed < 0.01 && Math.abs(b2.t - a.t) < 0.01 && b2.on.every(x => x > 0.9), `REDUCED MOTION: a still colour gradient (speed ${a.speed.toFixed(3)}, no flow), still lit`);
    ok(lampR.anim === 'none' && Number(lampR.op) === 0.6, 'REDUCED MOTION: the lamp a steady soft glow');
    await v.close();
  }

  if (ONLY === 'shots') {
    // ---- THE OWNER's PICTURES (never a check), P3b: at 390 / 402 / 430 pt (3x) — one shot a room stage (LAYERS 1, 4, 8, 11, 14, the code
    // playing: the calm look) + the bursts between rounds (the sparks, the flicker) + the eye opening (four frames) · the new loss (both
    // stages) · the new locked win · the file with CLOSE FILE. (The keys' before / after: --only keys.)
    for (const [w, h] of [[390, 844], [402, 874], [430, 932]]) {
      const t = await open(w, h, `?seed=${SEED}`, 3), code = codeOf(SEED), tag = `${w}`;
      const keyMid = i => { const f = fitOf(w, h, F), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };
      const jump = n => t.p.evaluate(k => window.__breachLab.jump(k), n);
      await sleep(400); await shot(t, `${tag}-00-idle`);
      for (const layer of [1, 4, 8, 11, 14]) {
        const L2 = String(layer).padStart(2, '0');
        await jump(layer);
        if (layer === 8) { await sleep(230); await shot(t, `${tag}-room-layer08-between-sparks`); }
        if (layer === 11) { await sleep(330); await shot(t, `${tag}-room-layer11-between-flicker`); }
        if (layer === 14) for (const [i, ms] of [[1, 200], [2, 330], [3, 330], [4, 600]]) { await sleep(ms); await shot(t, `${tag}-room-eye-opening-${i}`); }
        await until(t, "window.__breachLab.state().phase === 'play' && window.__breachLab.shown() >= 0", 8000); await sleep(120); await shot(t, `${tag}-room-layer${L2}-code-playing`);
        await until(t, "window.__breachLab.state().phase === 'input'", 15000); await sleep(250); await shot(t, `${tag}-room-layer${L2}-your-turn`);
      }
      // the loss, from LAYER 14: the wrong key -> STAGE 1 (ACCESS DENIED) -> STAGE 2 (the locked screen)
      // (the wrong key's red, FROZEN on every key at once beside a lit one — the owner's check: it must still read as RED against all six, and never as the lit Bitcoin's orange)
      if (w === 390) {
        const u = await open(w, h, '?keys', 3);
        await u.p.evaluate(() => { document.querySelectorAll('.br-sink').forEach((e, i) => { if (i !== 2) { e.classList.add('is-on', 'is-wrong'); e.style.animation = 'none'; } }); const l = document.querySelectorAll('.br-lit')[2]; l.classList.add('is-on'); });
        await sleep(300); await shot(u, 'probe-wrong-key-red-on-five-keys-beside-the-lit-bitcoin-390'); await u.close();
      }
      await tapAt(t, ...keyMid((code[0] + 2) % 6));
      await until(t, "(m => m.kind === 'end' && m.stage === 1 && m.on && !m.tear)(window.__breachLab.model())", 3000); await shot(t, `${tag}-loss-1-access-denied`);
      await until(t, "window.__breachLab.mode() === 'locked'", 8000); await sleep(1000); await shot(t, `${tag}-loss-2-locked`);
      await tune(t, 'SHOW LOCKED (LOSS)'); await sleep(1000); await shot(t, `${tag}-locked-loss`);
      await tune(t, 'SHOW LOCKED (WIN)'); await until(t, "window.__breachLab.model() && !!window.__breachLab.model().pid", 6000); await sleep(900); await shot(t, `${tag}-locked-win`);
      const L = fitOf(w, h, F); await tapAt(t, L.left + (SCREEN.x + SCREEN.w * 0.25) * L.k, L.top + (SCREEN.y + SCREEN.h * 0.25) * L.k);
      await sleep(1800); await shot(t, `${tag}-file-close-file`);
      await tapEl(t, '.br-close'); await sleep(1000); await shot(t, `${tag}-locked-win-after-close`);
      await tune(t, 'WIN NOW'); await until(t, "window.__breachLab.mode() === 'win' && window.__breachLab.win().at >= window.__breachLab.win().T.done + 300", 25000); await shot(t, `${tag}-win-file-loaded`);
      if (w === 390) for (let n = 1; n <= 6; n++) {
        await tapAt(t, w / 2, 60); await sleep(900);
        await tune(t); await t.p.evaluate(k => { [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === `FILE ${k}`).click(); [...document.querySelectorAll('.br-p-btn')].find(e => e.textContent === 'CLOSE').click(); }, n);
        await tune(t, 'SHOW LOCKED (WIN)'); await until(t, "window.__breachLab.model() && !!window.__breachLab.model().pid", 6000); await sleep(500); await shot(t, `390-locked-win-file-${n}`);
      }
      ok(!t.errs.length && !t.bad.length, `${tag}: the shots taken, no page error`);
      await t.close();
    }
  }

  if (ONLY === 'p3c') {
    // ---- THE OWNER's PICTURES of P3c (never a check): Safari WITH its bars + full screen at 390 / 402 / 430 pt (3x) — THE CARVED EYE whole
    // (closed at the start, open at LAYER 14) · THE PLASMA at LAYERS 04 / 08 / 13 (13: the SURGE as the eye opens, then the code playing —
    // dimmed — and your turn) · THE RED LAMP at its brightest + its darkest (its breath frozen there) · the locked loss with NO BUTTON BAND
    const SZ = process.env.P3C_SIZES ? JSON.parse(process.env.P3C_SIZES) : [[390, 650, 'safari'], [390, 844, 'full'], [402, 690, 'safari'], [402, 874, 'full'], [430, 746, 'safari'], [430, 932, 'full']];
    for (const [w, h, kind] of SZ) {
      const t = await open(w, h, `?seed=${SEED}`, 3), tag = `${w}-${kind}`;
      const jump = n => t.p.evaluate(k => window.__breachLab.jump(k), n);
      const lampAt = ms => t.p.evaluate(v => { const a = document.querySelector('.br-rm-lamp').getAnimations()[0]; a.pause(); a.currentTime = v; }, ms);
      const lampGo = () => t.p.evaluate(() => document.querySelector('.br-rm-lamp').getAnimations()[0].play());
      await sleep(500); await shot(t, `${tag}-eye-closed-idle`);
      await lampAt(1250); await sleep(120); await shot(t, `${tag}-lamp-bright`); await lampAt(0); await sleep(120); await shot(t, `${tag}-lamp-dark`); await lampGo();
      for (const layer of [4, 8, 13]) {
        const L2 = String(layer).padStart(2, '0');
        await jump(layer);
        if (layer === 13) { await sleep(700); await shot(t, `${tag}-plasma-13-surge-eye-opening`); }
        await until(t, "window.__breachLab.state().phase === 'play' && window.__breachLab.shown() >= 0", 8000); await sleep(150); await shot(t, `${tag}-plasma-${L2}-code-playing`);
        await until(t, "window.__breachLab.state().phase === 'input'", 15000); await sleep(600); await shot(t, `${tag}-plasma-${L2}-your-turn`);
        if (layer === 13) { const c = await t.p.evaluate(() => window.__breachLab.state().code); await tapKey(t, c[0]); await sleep(60); await shot(t, `${tag}-plasma-13-key-pressed`); }
      }
      await jump(14); await sleep(2600); await shot(t, `${tag}-eye-open-layer14`);
      await tune(t, 'SHOW LOCKED (LOSS)'); await sleep(1200); await shot(t, `${tag}-locked-loss-no-slot`);
      ok(!t.errs.length && !t.bad.length, `${tag}: the P3c shots taken, no page error (${t.errs.join(' | ')})`);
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
    // ---- THE RECORDINGS (for the owner — never a check), silent (a screencast carries no sound), P3b (P3c: + THE PLASMA waking pair by pair
    // + THE RED LAMP breathing — the file named breach-p3c-<w>.webm): a run THROUGH THE ROOM's STAGES by
    // TUNE's LAYER jump — LAYERS 1, 3, 5, 7, 10 (each: its line, its burst, its code playing), then 13 played to 14 (the eye opens), a
    // WRONG key -> the two-stage loss -> THE LOCKED SCREEN. Needs an ffmpeg: FFMPEG=<path>
    for (const [w, h] of (arg('--size') ? [[Number(arg('--size')), { 390: 844, 402: 874, 430: 932 }[arg('--size')]]] : [[390, 844], [402, 874], [430, 932]])) {
      const t = await open(w, h, `?seed=${SEED}`, 2), code = codeOf(SEED), file = join(OUT || '.', `breach-p3c-${w}.webm`);
      const keyMid = i => { const f = fitOf(w, h, F), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };
      const rec = await t.p.screencast({ path: file, ffmpegPath: process.env.FFMPEG || 'ffmpeg', fps: 30 });
      await sleep(900);
      for (const layer of [1, 3, 4, 6, 8, 10]) { await t.p.evaluate(n => window.__breachLab.jump(n), layer); await until(t, "window.__breachLab.state().phase === 'input'", 20000); await sleep(500); }
      await t.p.evaluate(() => window.__breachLab.jump(13)); await until(t, "window.__breachLab.state().phase === 'input'", 20000); await sleep(350);
      for (let i = 0; i < lengthOf(12); i++) { await finger(t, 1, ...keyMid(code[i])); await sleep(110); await finger(t, 1); await sleep(190); }
      await until(t, "window.__breachLab.state().round === 13 && window.__breachLab.state().phase === 'input'", 20000); await sleep(400);
      for (let i = 0; i < 3; i++) { await finger(t, 1, ...keyMid(code[i])); await sleep(110); await finger(t, 1); await sleep(210); }
      await finger(t, 1, ...keyMid((code[3] + 2) % 6)); await finger(t, 1);
      await until(t, "window.__breachLab.mode() === 'locked'", 9000); await sleep(2600);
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
    // ---- P3b: THE DEEPEST STAGE — LAYER 14 → 15 with EVERY room layer on (the signs, the cables' pulse, the dust, the brown-out, the eye
    // opening, the sparks + the flicker + the glitch between the rounds): the same phone, the CPU slowed 4 x, the same trace
    {
      const d = await open(390, 844, `?seed=${SEED}`, 3);
      await d.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await d.p.evaluate(() => { window.__ft = []; window.__slow = []; let l = 0; (function f(ts) { if (l) { window.__ft.push(ts - l); if (ts - l > 25) { const s = window.__breachLab.state(); window.__slow.push(`${(ts - l).toFixed(0)}ms@${s.phase}${s.round}+${Math.round(performance.timeOrigin + ts - s.at)}`); } } l = ts; requestAnimationFrame(f); })(); });
      await sleep(600);
      await d.p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', ...(process.env.BR_DEBUG ? ['disabled-by-default-devtools.timeline.stack'] : [])] });
      await d.p.evaluate(() => { window.__ft = []; window.__slow = []; window.__breachLab.jump(14); });
      await until(d, "window.__breachLab.state().round === 13 && window.__breachLab.state().phase === 'input'", 20000);
      for (let i = 0; i < lengthOf(13); i++) { await finger(d, 1, ...mid(d, code[i])); await sleep(90); await finger(d, 1); await sleep(200); }
      await until(d, "window.__breachLab.state().round === 14 && window.__breachLab.state().phase === 'play' && window.__breachLab.shown() >= 0", 15000); await sleep(1500);
      const tr = JSON.parse(new TextDecoder().decode(await d.p.tracing.stop())), ft2 = await d.p.evaluate(() => window.__ft), ev2 = tr.traceEvents || tr;
      if (process.env.BR_DEBUG) { const t00 = Math.min(...ev2.filter(e => e.ts).map(e => e.ts)); for (const e of ev2.filter(e => e.name === 'Layout' || e.name === 'ScheduleStyleRecalculation' && 0)) console.log('     layout at', ((e.ts - t00) / 1000).toFixed(0), 'ms', JSON.stringify(e.args).slice(0, 900)); }
      const lay = ev2.filter(e => e.name === 'Layout').length, dec = ev2.filter(e => /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name) && !(e.name === 'Decode Image' && e.args && e.args.imageType === 'png')).length;
      const so = ft2.slice().sort((x, y) => x - y), p95b = so[Math.floor(so.length * 0.95)], slowb = ft2.filter(v => v > 25).length, rs = await d.p.evaluate(() => ({ r: window.__breachLab.room(), q: window.__breachLab.quality() }));
      console.log(`     slow frames (deepest): ${(await d.p.evaluate(() => window.__slow)).join(' ') || '—'}`);
      console.log(`     perf (deepest stage): ${ft2.length} frames · median ${so[Math.floor(so.length / 2)].toFixed(1)} ms · p95 ${p95b.toFixed(1)} ms · over 25 ms: ${slowb} · Layout ${lay} · image decodes ${dec} · quality ${rs.q}`);
      ok(rs.r.stage === 4 && rs.r.eye && rs.r.dim && rs.r.dust && rs.r.cables && rs.r.signs.length === 7, 'THE DEEPEST STAGE is on: every sign, the cables, the dust, the brown-out, the eye open');
      ok(p95b <= 20 && slowb <= Math.max(2, ft2.length * 0.01), `60 fps at THE DEEPEST STAGE (LAYER 14 → 15, 390 × 844 @3x, CPU slowed 4 x): p95 ${p95b.toFixed(1)} ms; ${slowb} of ${ft2.length} frames over 25 ms`);
      ok(lay === 0 && dec === 0, `NO LAYOUT (${lay}) and NO IMAGE DECODE (${dec}) there — the room is classes on layers warmed before the stage answered`);
      ok(rs.q === 'full', 'at FULL quality: THE QUALITY STEP was not needed (the particles + the pulse stayed on)');
      await d.close();
    }
  }

  if (!ONLY || ONLY === 'sizes') {
    // (P3c THE FRAMING: + Safari WITH its bars — 375 × 548 · 390 × 650 · 402 × 690 · 430 × 746: the carved eye whole there too)
    for (const [w, h] of [[375, 667], [390, 844], [402, 874], [430, 932], [375, 548], [390, 650], [402, 690], [430, 746], [1440, 900]]) {
      const s = await open(w, h, `?seed=${SEED}`, w > 700 ? 1 : 3);
      const r = await s.p.evaluate(() => { const q = document.querySelector('.br-pic').getBoundingClientRect(), c = document.querySelector('.br-tube').getBoundingClientRect(), u = document.querySelector('.br-tune').getBoundingClientRect(); return { l: q.left, t: q.top, w: q.width, h: q.height, sx: document.documentElement.scrollWidth, sy: document.documentElement.scrollHeight, c: [c.left, c.top, c.width, c.height], u: [u.left, u.top, u.bottom, u.left, u.right] }; });
      const f = fitOf(w, h, F), u = f.k * F.pxu, cx = r.l + r.w / 2, cy = r.t + r.h / 2;
      ok(Math.abs(r.l - f.left) < 1 && Math.abs(r.t - f.top) < 1 && Math.abs(r.w - f.w) < 1, `${w} × ${h}: the page places the master where THE FIT says`);
      const m = { l: cx - 4.72 * u, r: cx + 4.72 * u, t: cy - 8.62 * u, b: cy + 9.95 * u };
      ok(m.l >= 0 && m.r <= w && m.t >= 0 && m.b <= h, `${w} × ${h}: the machine is whole on the screen`);
      const eye = await s.p.evaluate(() => { const e = document.querySelector('.br-rm-eye').getBoundingClientRect(); return { t: e.top, b: e.bottom, l: e.left, r: e.right }; });
      ok(eye.t + 33 * f.k >= 6 && eye.t >= -0.5 && eye.b <= h && eye.l >= 0 && eye.r <= w, `${w} × ${h}: THE CARVED EYE's whole box on the screen (${(eye.t + 33 * f.k).toFixed(1)} px of wall over its open lids)`);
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
