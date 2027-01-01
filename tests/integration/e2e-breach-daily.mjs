// BREACH P4b — THE DAILY GOES LIVE, end to end on the emulators (the REAL dailies screen + the REAL /api; docs/breach.md "THE DAILY ON THE PHONE"):
//   sched   THE GO-LIVE (in-process, the server's own set by the clock): Sun Dec 20 HIGH RISE · Mon Dec 21 3:59 am still Sunday's · 4:00 am BREACH ·
//           Tue HIGH RISE · Wed BREACH — never both, never one twice running; the countdown helper = the next BREACH day
//   loss    a phone plays BREACH from its ticket: THE INTRO (its first open on the day — TAP TO SKIP) → the terminal → TOUCH TO BEGIN → LAYERS 01 + 02
//           played back by real touches → a WRONG key at 03 → ACCESS DENIED → THE LOCKED TERMINAL from the SERVER's numbers (LAYER 03, its points) +
//           the dailies' two buttons over the dark band under the keys (SHARE · BACK TO THE DAILIES — no pills) · the server's log = the phone's (the
//           checkpoints) · nothing of the run kept on the phone · BACK TO THE DAILIES → the ticket ADMITTED → TAP IT → THE LOCKED TERMINAL in a
//           full-screen sheet (the same numbers, the keys dead) → × closes it (its game unmounted) · a second open: no intro
//   return  THE FREE RETURN through the server: a reload mid-run → START → AWAY → back: the round replays (one return used); a second → LOCKED OUT
//   win     the WHOLE code (15 layers, 150 taps, a human rhythm — never THE HOLD) → ACCESS GRANTED → THE FILE from the SERVER (the stand-in set,
//           sealed with a throwaway key: kit/breach-standin-files.mjs) → CLOSE FILE → THE LOCKED WIN (the file on the glass) + the buttons; the
//           ticket's sheet shows the SAME file · the share card = BREACH · ACCESS GRANTED · 100 POINTS · the day — nothing else
//   nokey   a full crack whose answer carries no file (no key on the server yet): ACCESS GRANTED · 100 POINTS · FILE UNAVAILABLE — never an error
//   unlock  a released hold's file (START names its day): FILE UNLOCKED on the glass once, then the file, CLOSE FILE → today's terminal
//   perf    THE 60 FPS CHECK: frames while a code plays + is tapped back under 4× CPU
//   THE FABLE REVIEW (Dec 20): late (a GO whose answer was LOST, asked again ~10 s on: LAYER 01 from its line at the cost of the return — never
//           LOCKED OUT unseen; two touches in the same instant: the log keeps the judge's floor) · hang (a checkpoint that hangs: the ping lands by
//           itself + supersedes it — the next layer's checkpoint is never stuck behind it) · slow (a slow line: the wait line on the glass,
//           the intro steps aside) · sizes (THE LOCKED TERMINAL + its two buttons at 375 / 390 / 402 / 430 pt, Safari's bars + full screen) ·
//           looks: + the ticket's AMBER iris by night + by day (the computed paint; --shots: beside the day's other tickets at 390 / 402 / 430)
//   load    THE LOAD FIX (Jan 1 2027): the daily's load never waits forever (kit/breach-load-rig.mjs forces each stall after the city is up): no decode
//           ever settles -> ready, and it plays · no frame from the stage's arrival -> ready, a touch does nothing, the first real frames run the
//           whole warm-up, then it opens · a picture that is gone -> "Can't load the picture…", the intro steps aside · a picture 22 s late -> ONE
//           row in /admin's errors with the step it waited at, then the game opens all the same
// The server:  node tests/integration/kit/breach-standin-files.mjs  (two env lines) then
//   DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=breach BREACH_FILES_DIR=… BREACH_FILES_KEY=… node scripts/serve.mjs <port> --emu
//   node tests/integration/e2e-breach-daily.mjs "<chromium>" --base http://localhost:<port> [--shots <dir>] [--only loss,win,…]
// (DAILY_TEST_PAIR=off — open on HIGH RISE's days too · DAILY_TEST_OFF=breach — BREACH open before its go-live day: this runs on ANY date — TESTS ARE NEVER DATE-BOUND)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.DAILY_TEST = '1';
delete process.env.DAILY_TEST_OFF;
delete process.env.DAILY_TEST_PAIR;   // (THIS process checks the REAL schedule — the server under test opens BREACH every day)
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { dailyTestMode, DAILY_MODE_FIX } from './kit/daily-mode.mjs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { openDailies, clearSwitchCache, liveFor } from '../../api/_lib/dailies.js';
import { streakDay } from '../../js/core/streak.js';
import { turnAt } from '../../js/core/week.js';
import { nextAltDay, BREACH_SWITCH } from '../../js/core/alt-pairs.js';
import { FRAMES as F } from '../../js/games/breach/frames.js';
import { fitOf } from '../../js/games/breach/fit.js';
import { CONFIG, lengthOf, playMs } from '../../js/games/breach/engine.js';
import { parseLog } from '../../js/games/breach/daily.js';
import { readFileSync } from 'node:fs';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';
import { RIG, READY, OPEN, whole } from './kit/breach-load-rig.mjs';
const INTRO_WAIT = Number((/waitMs: (\d+)/.exec(readFileSync(new URL('../../js/games/breach/daily-run.js', import.meta.url), 'utf8')) || [])[1]) || 2500;   // (daily-run.js#INTRO.waitMs — the module itself needs a DOM)

const argv = process.argv.slice(2);
const exe = argv[0];
const arg = k => (i => (i < 0 ? null : argv[i + 1]))(argv.indexOf(k));
const BASE = arg('--base') || 'http://localhost:5173';
const SHOTS = arg('--shots');
const ONLY = (arg('--only') || '').split(',').filter(Boolean);
const want = k => !ONLY.length || ONLY.includes(k);
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0, n = 0;
const ok = (c, what) => { n++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-breach-daily', 82, () => n, { part: ONLY.length > 0 });   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const WEEK_AGO = Date.now() - 30 * 86_400_000;

// ================================================================ sched — THE GO-LIVE (the server's own set, by the clock — in-process)
if (want('sched')) {
  const at = (d, hm) => Date.parse(`2026-12-${d}T${hm}:00-05:00`);
  const setAt = async t => { clearSwitchCache(); await openDailies(t); return liveFor(streakDay(t)); };
  const s20 = await setAt(at('20', '12:00')), s359 = await setAt(at('21', '03:59')), s4 = await setAt(at('21', '04:00')), s22 = await setAt(at('22', '12:00')), s23 = await setAt(at('23', '12:00'));
  ok(BREACH_SWITCH === 'd20261221', `the go-live in code: BREACH_SWITCH ${BREACH_SWITCH} (Mon Dec 21)`);
  ok(s20.includes('highrise') && !s20.includes('breach'), `Sun Dec 20: HIGH RISE, no BREACH — ${s20.join(' · ')}`);
  ok(s359.includes('highrise') && !s359.includes('breach'), `3:59 am Mon (still Sunday's day): ${s359.join(' · ')}`);
  ok(s4.includes('breach') && !s4.includes('highrise') && s4.length === s20.length, `4:00 am Mon Dec 21: BREACH in HIGH RISE's slot — ${s4.join(' · ')}`);
  ok(s22.includes('highrise') && !s22.includes('breach'), `Tue Dec 22: HIGH RISE — ${s22.join(' · ')}`);
  ok(s23.includes('breach') && !s23.includes('highrise'), `Wed Dec 23: BREACH — ${s23.join(' · ')}`);
  const nx = nextAltDay('breach', at('21', '09:00'));
  ok(nx.day === 'd20261223' && nx.at === turnAt('d20261223'), `on a BREACH day the countdown counts to the NEXT BREACH day's 4 am (Wed Dec 23), never to 4 am tomorrow`);
  await openDailies(Date.now());
}

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'], protocolTimeout: 600000 });
const errors = [];
/** a fresh phone with a profile older than today (its dailies count) → { p, cdp, pid, slot, … } */
async function phone(name, { w = 390, h = 844 } = {}) {
  const ctx = await browser.createBrowserContext();
  const p = await noticeSeen(await ctx.newPage());
  p.on('pageerror', e => errors.push(`${name} pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|WebGL|GPU stall|409|status of 4/i.test(m.text())) errors.push(`${name}: ${m.text()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const slot = `b${(Date.now() % 1679616).toString(36)}${name}`.replace(/[^a-z0-9]/gi, '').slice(0, 8);   // (a slot is ≤ 8 letters — identity.js#resolveSlot)
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'e2e-breach-daily'));
  await p.evaluate((s, nm) => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: nm, color: 'cyan', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot, `BR${name.toUpperCase()}`);
  await p.reload();
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 40000 }, slot);
  if (!(await dailyTestMode(p))) { console.log(`FATAL ${DAILY_MODE_FIX}`); process.exit(2); }
  const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  await ref(`ppriv/${pid}/at`).set(WEEK_AGO);
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, pid, slot, w, h, fingers: new Map(), close: () => ctx.close() };
}
let touchId = 1;
async function finger(t, x, y) {
  const q = { x, y, id: touchId++ };
  await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q] });
  await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [q] });
}
const mid = (t, i) => { const f = fitOf(t.w, t.h, F, { top: 0, bottom: 0 }), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };
const tapKey = (t, k) => finger(t, ...mid(t, k));
const until = (t, js, ms = 20000) => t.p.waitForFunction(js, { timeout: ms, polling: 'raf' });
const H = "window.__breachDaily && window.__breachDaily.hook()";
const st = t => t.p.evaluate(h => { const L = eval(h); if (!L) return null; const s = L.state(); return { phase: s.phase, round: s.round, idx: s.idx, end: s.end, returns: s.returns, code: s.code.slice(), mode: L.mode(), model: L.model(), saved: L.saved() }; }, H);
const shot = async (t, name) => { if (SHOTS) await t.p.screenshot({ path: join(SHOTS, `${name}.png`) }); };
const api = (t, body) => t.p.evaluate(b => import('/js/profile/api.js').then(m => m.api('daily', b)), body);
const screen = t => t.p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
const ticket = t => t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"]'); return e ? { st: (e.className.match(/is-(waiting|progress|done)/) || [])[1], text: e.innerText.replace(/\s+/g, ' ').trim(), stamp: !!e.querySelector('.dy-stamp'), art: !!e.querySelector('.dy-art .br-iris') } : null; });
const waitInput = (t, round) => until(t, `(L => L && L.state().round === ${round} && L.state().phase === 'input')(${H})`, playMs(lengthOf(round)) + CONFIG.lineMs + CONFIG.clearMs + CONFIG.bootMs + 8000);
async function playRound(t, round, gap = 330) { const s = await st(t); for (let i = s.idx; i < lengthOf(round); i++) { await tapKey(t, s.code[i]); await sleep(gap); } }
/** PLAY on BREACH's ticket → the run screen (the intro, if it plays, skipped by a tap — `skip`) */
async function openRun(t, { skip = true } = {}) {
  await screen(t);
  await until(t, "!!document.querySelector('.dy-ticket[data-id=\"breach\"] .dy-play, .dy-ticket[data-id=\"breach\"]')", 20000);
  await t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"] .dy-play') || document.querySelector('.dy-ticket[data-id="breach"]'); e.click(); });
  await until(t, '!!window.__breachDaily && !!window.__breachDaily.hook()', 30000);
  const intro = await t.p.evaluate(() => !!document.querySelector('.br-intro'));
  if (intro && skip) { await sleep(600); await finger(t, t.w / 2, t.h / 2); }
  await until(t, "!!document.querySelector('.br-daily .br-stage.is-ready[data-load-step=ready]') && !document.querySelector('.br-intro')", 30000);
  return intro;
}
/** the dock (SHARE · BACK TO THE DAILIES) as laid */
const dock = t => t.p.evaluate(() => { const b = document.querySelector('.br-dock'); if (!b || b.hidden) return null; const btns = [...b.querySelectorAll('button')].map(x => { const r = x.getBoundingClientRect(), cs = getComputedStyle(x); return { t: x.innerText.trim(), x: r.left, y: r.top, w: r.width, h: r.height, rad: parseFloat(cs.borderTopLeftRadius) || 0, main: x.classList.contains('btn-main') || /main/.test(x.className) }; }); return { btns, bottom: b.getBoundingClientRect().bottom, vh: innerHeight }; });

try {
  // ================================================================ loss
  if (want('loss')) {
    const t = await phone('a');
    const tk = await ticket(t).catch(() => null);
    await screen(t); await until(t, "!!document.querySelector('.dy-ticket[data-id=\"breach\"]')", 20000);
    const tk0 = await ticket(t);
    ok(tk0 && tk0.art, `BREACH's ticket wears THE EYE IN THE PYRAMID (its iris a disc + a dark slit) — ${tk0 && tk0.text}`);
    await shot(t, 'ticket-night-390');
    void tk;
    const intro = await openRun(t);
    ok(intro, 'THE INTRO plays on the first open of a BREACH day (skipped here by a tap: TAP TO SKIP)');
    const s0 = await st(t);
    ok(s0.phase === 'idle' && s0.mode === 'run' && s0.model.kind === 'idle', 'the terminal: SYSTEM LOCKED · TOUCH TO BEGIN (no TUNE, no NEW CODE)');
    const ui = await t.p.evaluate(() => ({ tune: !!document.querySelector('.br-daily .br-tune'), again: !!document.querySelector('.br-daily .br-again'), mark: !!document.querySelector('.br-daily .br-mark') }));
    ok(!ui.tune && !ui.again && !ui.mark, 'nothing of the lab\'s or the playtest\'s on the daily (no TUNE, no NEW CODE, no PLAYTEST mark)');
    await finger(t, t.w / 2, t.h * 0.93);
    await waitInput(t, 0); await playRound(t, 0);
    await waitInput(t, 1); await playRound(t, 1);
    await waitInput(t, 2);
    const s2 = await st(t);
    await tapKey(t, (s2.code[0] + 1) % 6);
    await until(t, `(L => L && L.model().kind === 'end' && L.model().stage === 1)(${H})`, 4000);
    ok(true, 'a wrong key at LAYER 03: ACCESS DENIED on the glass');
    await until(t, `(L => L && L.mode() === 'locked')(${H})`, 15000);
    const s3 = await st(t);
    const e = await api(t, { action: 'ended', game: 'breach' });
    ok(s3.saved && !s3.saved.own && s3.saved.layer === 3 && s3.saved.points === e.run.points && s3.saved.end === 'wrong', `THE LOCKED TERMINAL draws the SERVER's numbers: LAYER ${s3.saved && s3.saved.layer} · ${s3.saved && s3.saved.points} POINTS (the server: LAYER ${e.run.layer} · ${e.run.points})`);
    ok(s3.model.kind === 'end' && s3.model.stage === 2 && /^\d\d:\d\d:\d\d$/.test(s3.model.count), `LOCKED OUT · LAYER · POINTS · the countdown to the next BREACH (${s3.model.count})`);
    const d = await dock(t);
    ok(d && d.btns.length === 2 && d.btns[0].t === 'SHARE' && d.btns[1].t === 'BACK TO THE DAILIES' && d.btns.every(b => b.h >= 44 && b.rad < b.h / 2 - 2), `the dailies' two buttons over the dark band under the keys: ${d && d.btns.map(b => `${b.t} ${Math.round(b.w)}×${Math.round(b.h)}`).join(' · ')} — no pills`);
    ok(d && d.bottom <= d.vh, 'the buttons sit inside the visible screen');
    const rec = await val(`dly/breach/${e.day}/p/${t.pid}`);
    const mine = await t.p.evaluate(h => eval(h).run().ev.length, H);
    ok(rec && rec.e && (parseLog(rec.ev) || []).length === mine, `the server's log = the phone's (${mine} events — the checkpoints) and the run is finished there`);
    const keep = await t.p.evaluate(() => ({ local: Object.keys(localStorage).filter(k => /breach/i.test(k)), session: Object.keys(sessionStorage).filter(k => /breach/i.test(k)) }));
    ok(!keep.local.length && !keep.session.length, `nothing of the run kept on the phone (localStorage [${keep.local}] · sessionStorage [${keep.session}])`);
    await shot(t, 'loss-locked-390');
    // the keys are dead: a tap flickers LOCKED
    await tapKey(t, 2); await sleep(60);
    ok((await st(t)).model.flick === true, 'a dead key: LOCKED flickers on the glass');
    // BACK TO THE DAILIES → the ticket ADMITTED
    await t.p.evaluate(() => [...document.querySelectorAll('.br-dock button')].find(b => /BACK TO THE DAILIES/.test(b.innerText)).click());
    await until(t, "!document.querySelector('.br-daily') && !!document.querySelector('.dy-ticket[data-id=\"breach\"]')", 15000);
    await sleep(900);
    const tk1 = await ticket(t);
    ok(tk1 && tk1.st === 'done' && tk1.stamp, `BACK TO THE DAILIES → the ticket ADMITTED (${tk1 && tk1.text})`);
    // TAP THE TICKET → the full-screen locked terminal in a sheet
    await t.p.evaluate(() => document.querySelector('.dy-ticket[data-id="breach"]').click());
    await until(t, "!!document.querySelector('.sh.br-end-sheet .br-daily .br-stage.is-ready[data-load-step=ready]')", 30000);
    await sleep(500);
    const sh = await t.p.evaluate(() => { const s = document.querySelector('.sh.br-end-sheet'), p = s.querySelector('.sh-panel').getBoundingClientRect(); return { full: p.width >= innerWidth - 1 && p.height >= innerHeight - 1, x: !!s.querySelector('.sh-x'), btns: [...s.querySelectorAll('.br-dock button')].map(b => b.innerText.trim()) }; });
    ok(sh.full && sh.x && sh.btns.join('|') === 'SHARE|BACK TO THE DAILIES', `TAP THE TICKET: THE LOCKED TERMINAL full screen in THE SHEET (its × to close) + ${sh.btns.join(' · ')}`);
    await shot(t, 'ticket-sheet-loss-390');
    await t.p.evaluate(() => document.querySelector('.sh.br-end-sheet .sh-x').click());
    await until(t, "!document.querySelector('.sh.br-end-sheet')", 5000);
    ok(true, '× closes it (its terminal unmounted with it)');
    await t.close();
  }

  // ================================================================ return — THE FREE RETURN through the server
  if (want('return')) {
    const t = await phone('r');
    await openRun(t);
    await finger(t, t.w / 2, t.h * 0.93);
    await waitInput(t, 0); await playRound(t, 0);
    await waitInput(t, 1);
    await t.p.reload();   // (the first leave — THE FREE RETURN)
    await t.p.waitForFunction(() => !document.getElementById('boot') && !!window.__arcade, { timeout: 40000 });
    const again = await openRun(t, { skip: false });
    ok(!again, 'THE INTRO only once a BREACH day: never on the reload / the free return');
    await sleep(400);
    const s1 = await st(t);
    ok(s1.returns === 1 && s1.round === 1 && s1.mode === 'run' && !s1.end, `a reload mid-run = THE FREE RETURN: back in LAYER 02, its round replayed (returns ${s1.returns})`);
    await waitInput(t, 1);
    await t.p.reload();   // (the page goes: its LEAVE told with keepalive — the second = LOCKED OUT on the server's own log)
    await t.p.waitForFunction(() => !document.getElementById('boot') && !!window.__arcade, { timeout: 40000 });
    await screen(t);
    await until(t, "(e => !!e && /is-done/.test(e.className))(document.querySelector('.dy-ticket[data-id=\"breach\"]'))", 20000);
    const rec = await val(`dly/breach/${streakDay(Date.now())}/p/${t.pid}`), ev = parseLog(rec.ev) || [];
    ok(rec.e && ev.filter(x => x.t === 'leave').length === 2 && ev.filter(x => x.t === 'back').length === 1, `the server's log: ONE return told (b), then a second leave = LOCKED OUT — no second free return (${rec.ev.replace(/k\d\.\d+,?/g, '').replace(/,+/g, ',')})`);
    await t.p.evaluate(() => document.querySelector('.dy-ticket[data-id="breach"]').click());
    await until(t, "!!document.querySelector('.sh.br-end-sheet .br-daily .br-stage.is-ready[data-load-step=ready]')", 30000);
    const s2 = await st(t);
    ok(s2.saved && s2.saved.end === 'left' && s2.model.kind === 'end', `its ticket: LOCKED OUT (${s2.saved && s2.saved.end}, LAYER ${s2.saved && s2.saved.layer}) on the terminal`);
    await t.close();
  }

  // ================================================================ offline — THE GO + THE SIGNAL GATE (the fresh-eyes review: one try must hold offline)
  if (want('offline')) {
    const t = await phone('o');
    await openRun(t);
    const s0 = await st(t);
    ok(s0.phase === 'idle', 'before the first touch the phone holds NO code (START hands none — THE GO does, once the server recorded the start)');
    await t.cdp.send('Network.enable');
    await t.cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await finger(t, t.w / 2, t.h * 0.93);
    await until(t, `(L => L && L.model().kind === 'idle' && /NO SIGNAL/.test(L.model().note || ''))(${H})`, 15000);
    ok((await st(t)).phase === 'idle', 'offline at the first touch: NO SIGNAL. TOUCH AGAIN — no code, no run');
    await t.cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await finger(t, t.w / 2, t.h * 0.93);
    await waitInput(t, 0);
    await t.cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await playRound(t, 0);
    await until(t, `(L => L && L.model().kind === 'signal')(${H})`, 12000);
    const lost = await st(t);
    ok(lost.phase === 'away' && lost.round === 1, `offline after LAYER 01: SIGNAL LOST before LAYER 02's code plays (the run AWAY — the engine's own leave)`);
    await shot(t, 'signal-lost-390');
    await sleep(2500);
    ok((await st(t)).phase === 'away', 'still offline: the next code never plays');
    await t.cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await waitInput(t, 1);
    const back = await st(t);
    ok(back.returns === 1 && back.round === 1, `the signal back: LAYER 02 replays from its line — THE FREE RETURN spent (returns ${back.returns})`);
    let rec = null;
    for (let i = 0; i < 40; i++) { rec = await val(`dly/breach/${streakDay(Date.now())}/p/${t.pid}`); if (rec && /,b\d+/.test(rec.ev)) break; await sleep(250); }
    const ev = parseLog(rec.ev) || [];
    ok(ev[0].t === 'start' && ev.filter(x => x.t === 'tap').length >= 3 && ev.some(x => x.t === 'leave') && ev.some(x => x.t === 'back'), `the server holds LAYER 01's taps, the leave + the return (${ev.map(x => x.t[0]).join('')})`);
    await t.close();
  }

  // ================================================================ late — THE FABLE REVIEW: THE LATE GO + THE JUDGE's FLOOR ON THE PHONE
  // a GO whose answer is LOST (the server recorded the start — the phone never heard), asked again ~10 s later: the start is 10 s old — past
  // LAYER 01's playback AND its tap clock. It used to end the run by the clock, unseen. Now: the engine's own leave (from the start) + return —
  // LAYER 01 plays whole from its line, the free return used. Then two touches at the SAME instant on LAYER 01's first two keys: the phone's
  // log never holds two good taps closer than the judge's floor (the server refused such a log — and every checkpoint after it)
  if (want('late')) {
    const t = await phone('g');
    await openRun(t);
    await t.p.evaluate(() => {
      const f0 = window.fetch; window.__goes = 0;
      window.fetch = async (u, o) => { const go = /\/api\/daily/.test(String(u)) && o && typeof o.body === 'string' && /"go":1/.test(o.body); const r = await f0(u, o); if (go && ++window.__goes === 1) throw new TypeError('the answer was lost'); return r; };
    });
    await finger(t, t.w / 2, t.h * 0.93);
    await until(t, `(L => L && L.model().kind === 'idle' && /NO SIGNAL/.test(L.model().note || ''))(${H})`, 15000);
    const day = streakDay(Date.now());
    const rec0 = await val(`dly/breach/${day}/p/${t.pid}`);
    ok(rec0 && /^s\d+$/.test(rec0.ev) && (await st(t)).phase === 'idle', `the first GO's answer was lost: the SERVER holds the start (${rec0 && rec0.ev}), the phone says NO SIGNAL. TOUCH AGAIN`);
    await sleep(CONFIG.bootMs + CONFIG.lineMs + playMs(lengthOf(0)) + CONFIG.tapMs + 400);      // (past LAYER 01's playback + its whole tap clock)
    await finger(t, t.w / 2, t.h * 0.93);
    await until(t, `(L => L && L.state().phase !== 'idle')(${H})`, 15000);
    const s1 = await st(t);
    ok(s1.phase === 'line' && s1.round === 0 && s1.returns === 1 && s1.end == null && s1.model.kind === 'run', `asked again ~10 s late: LAYER 01 from its LINE (${s1.phase}, returns ${s1.returns}) — never LOCKED OUT unseen, never a code half played`);
    await waitInput(t, 0);
    const c = (await st(t)).code;
    const [x0, y0] = mid(t, c[0]), [x1, y1] = mid(t, c[1]);
    const two = [{ x: x0, y: y0, id: touchId++ }, { x: x1 + (c[0] === c[1] ? 6 : 0), y: y1, id: touchId++ }];
    await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: two });      // (two thumbs in the SAME instant)
    await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(320); await tapKey(t, c[2]);
    await until(t, `(L => L && L.state().round >= 1)(${H})`, 8000);
    let rec = null;
    for (let i = 0; i < 40; i++) { rec = await val(`dly/breach/${day}/p/${t.pid}`); if (rec && (rec.ev.match(/k\d/g) || []).length >= 3) break; await sleep(250); }
    const ev = parseLog(rec.ev) || [], taps = ev.filter(e => e.t === 'tap');
    ok(ev.map(e => e.t[0]).join('').startsWith('slbttt') && taps.length >= 3, `the server holds the start, the leave, the return + LAYER 01's three taps (${ev.map(e => e.t[0]).join('')})`);
    ok(taps[1].at - taps[0].at >= 40, `two touches in the same instant: the phone's log dates them the judge's floor apart (${taps[1].at - taps[0].at} ms) — the checkpoint was TAKEN, not refused`);
    await t.close();
  }

  // ================================================================ hang — THE FABLE REVIEW: A CHECKPOINT THAT HANGS (never fails, never answers)
  // LAYER 01's cleared-layer checkpoint hangs on the line: SIGNAL LOST at the gate — the PING goes out by itself (never behind the hanging one),
  // lands, LAYER 02 replays (the free return). Its OWN cleared-layer checkpoint must then land at once — the ping SUPERSEDED the hanging try —
  // so LAYER 03 plays: a healthy line never costs the second leave
  if (want('hang')) {
    const t = await phone('h');
    await openRun(t);
    await t.p.evaluate(() => {
      const f0 = window.fetch; window.__hang = 0; window.__hung = 0;
      window.fetch = (u, o) => {
        const cp = /\/api\/daily/.test(String(u)) && o && typeof o.body === 'string' && /"action":"checkpoint"/.test(o.body) && !/"go":1/.test(o.body);
        if (cp && window.__hang > 0) { window.__hang--; window.__hung++; return new Promise((res, rej) => { if (o.signal) o.signal.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError'))); }); }
        return f0(u, o);
      };
    });
    await finger(t, t.w / 2, t.h * 0.93);
    await waitInput(t, 0);
    await t.p.evaluate(() => { window.__hang = 1; });
    await playRound(t, 0);
    await until(t, `(L => L && L.model() && L.model().kind === 'signal')(${H})`, 8000);
    const t0 = Date.now();
    ok(true, 'LAYER 01\'s checkpoint hangs: SIGNAL LOST at the gate (the code for LAYER 02 never plays unseen by the server)');
    await until(t, `(L => L && L.state().phase !== 'away')(${H})`, 8000);
    const back = Date.now() - t0, s1 = await st(t);
    ok(back < 3500 && s1.returns === 1 && s1.round === 1, `the PING lands by itself: back in ${back} ms (never behind the hanging checkpoint — that was ≈ 10 s and more), LAYER 02 from its line`);
    await waitInput(t, 1); await playRound(t, 1);
    await until(t, `(L => L && (L.state().round === 2 && (L.state().phase === 'play' || L.state().phase === 'input') || L.state().phase === 'away' || L.state().phase === 'locked'))(${H})`, 15000);
    const s2 = await st(t), hung = await t.p.evaluate(() => window.__hung);
    ok(hung === 1 && s2.round === 2 && s2.returns === 1 && s2.end == null && s2.model.kind === 'run', `LAYER 02 cleared while the first checkpoint STILL hangs: its own checkpoint landed at once — LAYER 03 plays (${s2.phase}, returns ${s2.returns}) — never a second SIGNAL LOST on a healthy line`);
    await t.close();
  }

  // ================================================================ slow — THE FABLE REVIEW: A SLOW LINE (the intro never blocks; the glass never sits black + wordless)
  if (want('slow')) {
    const t = await phone('s');
    await screen(t);
    await until(t, "!!document.querySelector('.dy-ticket[data-id=\"breach\"]')", 20000);
    await t.cdp.send('Network.enable');
    await t.cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 60_000, uploadThroughput: 30_000 });      // (≈ 480 kbit/s: the pictures take a while)
    await t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"] .dy-play') || document.querySelector('.dy-ticket[data-id="breach"]'); e.click(); });
    await until(t, "!!document.querySelector('.br-daily .br-stage')", 60000);
    const w0 = await t.p.evaluate(() => { const p = document.querySelector('.br-daily .br-wait'), r = p && p.getBoundingClientRect(); return { ready: !!document.querySelector('.br-daily .br-stage.is-ready[data-load-step=ready]'), wait: p ? p.textContent : null, seen: !!p && r.width > 0 && r.height > 0 }; });
    ok(w0.ready || (w0.seen && /Powering up/.test(w0.wait)), `a slow line, the pictures still loading: the glass says "${w0.wait}" (never a black, wordless screen)`);
    await sleep(INTRO_WAIT + 900);
    const i1 = await t.p.evaluate(() => { const v = document.querySelector('.br-intro'); return { there: !!v, out: !v || v.classList.contains('is-out'), playing: !!v && !v.paused && v.readyState >= 3 }; });
    ok(i1.out || i1.playing, `THE INTRO never blocks: ${i1.there ? (i1.playing ? 'it plays' : 'stepping aside') : 'it stepped aside'} within ${INTRO_WAIT} ms`);
    await t.cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await until(t, "!!document.querySelector('.br-daily .br-stage.is-ready[data-load-step=ready]') && !document.querySelector('.br-intro')", 90000);
    const w1 = await t.p.evaluate(() => !!document.querySelector('.br-daily .br-wait'));
    ok(!w1 && (await st(t)).phase === 'idle', 'the machine ready: the wait line gone, SYSTEM LOCKED · TOUCH TO BEGIN');
    await t.close();
  }

  // ================================================================ load — THE LOAD FIX: never "Powering up…" for ever
  if (want('load')) {
    const rows = async () => Object.values((await val('errlog')) || {}).filter(e => /BREACH not ready/.test(e.m || ''));
    const before = (await rows()).reduce((s, e) => s + (e.n || 1), 0);
    const forced = async (name, force, check) => {
      const t = await phone(name);
      await screen(t); await until(t, "!!document.querySelector('.dy-ticket[data-id=\"breach\"]')", 20000);
      await t.p.evaluate(`(${RIG})(${JSON.stringify(force)})`);
      await t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"] .dy-play') || document.querySelector('.dy-ticket[data-id="breach"]'); e.click(); });
      // (never a wait on the page's own frames: one of these has none)
      const poll = async (js, ms) => { const end = Date.now() + ms; for (;;) { if (await t.p.evaluate(js).catch(() => false)) return true; if (Date.now() > end) return false; await sleep(50); } };
      await poll("!!document.querySelector('.br-daily .br-stage')", 30000);
      await check({ page: t.p, read: () => t.p.evaluate('window.__rig.read()'), until: poll, sleep }, t);
      await t.close();
    };
    await Promise.all([
      forced('la', { hang: 'all' }, async (x, t) => {
        const w = await whole(x), r = await x.read();
        ok(!w && r.hung >= 27, `no decode ever settles: the daily opens all the same (${w || `${r.late.length} pictures taken as they are`})`);
        await finger(t, t.w / 2, t.h / 2); await x.until("!document.querySelector('.br-intro')", 5000);
        await finger(t, t.w / 2, t.h * 0.93);
        ok(await x.until(`(L => L && L.state().phase !== 'idle')(${H})`, 15000), '… and it plays: the first touch starts the run');
      }),
      forced('lb', { noFrames: 'stage' }, async (x, t) => {
        const up = await x.until(READY, 14000), r = await x.read();
        ok(up && !r.open && !r.seen, `no frame ever fires: READY, the picture unseen, the game not open yet (${r.step})`);
        await finger(t, t.w / 2, t.h / 2); await finger(t, t.w / 2, t.h * 0.93); await sleep(300);
        ok((await st(t)).phase === 'idle', '… a touch on a game nobody can see starts nothing (one try a day)');
        await t.p.evaluate('window.__rig.thaw()');
        const w = await whole(x);
        ok(!w, `… the first real frames run the whole warm-up, then it opens (${w || `${(await x.read()).warm} warm frames before the picture`})`);
      }),
      forced('lc', { gone: 'lit-2' }, async x => {
        const said = await x.until("/load the picture/.test(window.__rig.read().wait)", 14000);
        await sleep(600);
        ok(said && await x.until("!document.querySelector('.br-intro')", 3000), 'a picture that is gone: "Can\'t load the picture…", the intro out of the way (onFail)');
      }),
      forced('ld', { slow: 'lit-2', slowMs: 24000 }, async x => {
        await x.until("/^pictures: lit-2$/.test(window.__rig.read().step)", 14000);
        let l = []; for (let i = 0; i < 120 && !l.length; i++) { l = (await rows()).filter(() => true); if (l.reduce((s, e) => s + (e.n || 1), 0) <= before) l = []; if (!l.length) await sleep(250); }
        ok(l.length && l.some(e => /^breach load: BREACH not ready after 20 s, waiting at pictures: lit-2$/.test(e.m)), `a picture over 20 s late: /admin's errors name the step (${l.map(e => e.m).join(' | ') || 'no row'})`);
        const w = await whole(x);
        await sleep(2500);
        const all = (await rows()).reduce((s, e) => s + (e.n || 1), 0);
        ok(!w && all === before + 1, `… it was still waited for: the daily opens (${w || 'whole'}), ONE row for the load (${all - before})`);
      }),
    ]);
  }

  // ================================================================ sizes — THE FABLE REVIEW: THE LOCKED TERMINAL + its two buttons at EVERY phone size
  // (375 / 390 / 402 / 430 pt — Safari WITH its bars + full screen): the buttons whole on screen, 44 px tall or more, never on the glass (the
  // result + the countdown), the corner buttons never on the glass; with --shots: a picture a size (locked-<w>x<h>.png)
  if (want('sizes')) {
    for (const [w, h] of [[375, 548], [390, 650], [402, 690], [430, 746], [375, 667], [390, 844], [402, 874], [430, 932]]) {
      const t = await phone(`z${w}${h}`.slice(0, 6), { w, h });
      await openRun(t);
      await finger(t, t.w / 2, t.h * 0.93);
      await waitInput(t, 0); await playRound(t, 0);
      await waitInput(t, 1);
      await tapKey(t, ((await st(t)).code[0] + 1) % 6);
      await until(t, `(L => L && L.mode() === 'locked' && L.model() && L.model().stage === 2)(${H})`, 20000);
      await sleep(700);
      const d = await dock(t), fit = fitOf(w, h, F, { top: 0, bottom: 0 });
      const glass = { top: fit.top + 538 * fit.k, bottom: fit.top + 1166 * fit.k, left: fit.left + 632 * fit.k, right: fit.left + 1470 * fit.k };      // (the tube's glass in the master: x 632–1470, y 538–1166)
      const keysBottom = fit.top + Math.max(...F.keys.map(k => k.y + k.h)) * fit.k;
      const corner = await t.p.evaluate(() => [...document.querySelectorAll('.dy-run > .dy-back, .corner-btn, .cb, [data-corner]')].map(e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom }; }).filter(r => r.r > r.x));
      const whole = d && d.btns.length === 2 && d.btns.every(b => b.x >= 0 && b.x + b.w <= w + 0.5 && b.y + b.h <= h + 0.5 && b.h >= 44);
      const offGlass = d && d.btns.every(b => b.y >= glass.bottom) && corner.every(c => c.b <= glass.top || c.y >= glass.bottom || c.r <= glass.left || c.x >= glass.right);
      const cover = d ? Math.max(0, keysBottom - Math.min(...d.btns.map(b => b.y))) : -1;
      ok(whole && offGlass, `${w} × ${h}: SHARE + BACK TO THE DAILIES whole on screen (${d && d.btns.map(b => `${Math.round(b.w)}×${Math.round(b.h)}`).join(' · ')}), nothing on the glass — over the dead keys' foot by ${Math.round(cover)} px`);
      await shot(t, `locked-${w}x${h}`);
      await t.close();
    }
  }

  // ================================================================ win — the whole code, THE FILE from the server
  if (want('win')) {
    const t = await phone('w');
    await openRun(t);
    await finger(t, t.w / 2, t.h * 0.93);
    for (let r = 0; r < CONFIG.layers; r++) { await waitInput(t, r); await playRound(t, r, 300); }
    await until(t, `(L => L && L.model() && L.model().kind === 'granted')(${H})`, 8000);
    ok(true, 'the whole code: ACCESS GRANTED');
    await until(t, `(L => L && L.mode() === 'win')(${H})`, 30000);
    const w = await st(t);
    ok(w.saved && w.saved.file && /^data:image\/webp;base64,/.test(w.saved.file.img) && w.saved.file.coords.join(' ') === '00°00\'00"N 000°00\'00"W', `THE FILE from the SERVER (a data URL — never a file a link can fetch): FILE ${w.saved && w.saved.file && w.saved.file.n} / ${w.saved && w.saved.file && w.saved.file.of}`);
    await until(t, `(L => L && L.win().T && L.win().at >= L.win().T.done)(${H})`, 20000);
    await shot(t, 'win-file-390');
    await t.p.evaluate(() => document.querySelector('.br-close') && document.querySelector('.br-close').click());
    await until(t, `(L => L && L.mode() === 'locked' && L.model() && L.model().kind === 'file')(${H})`, 8000);
    const L2 = await st(t), d = await dock(t);
    ok(L2.model.kind === 'file' && L2.model.n === w.saved.file.n && d && d.btns.length === 2, `CLOSE FILE → THE LOCKED WIN (the file on the glass, FILE ${L2.model.n}) + the two buttons`);
    await sleep(1300);      // (the file's cross-fade back to the glass has settled — the owner's picture)
    await shot(t, 'win-locked-390');
    const e = await api(t, { action: 'ended', game: 'breach' });
    ok(e.run.granted && e.run.points === 100 && e.run.file && e.run.file.n === w.saved.file.n, 'the server: a judged full crack — 100 POINTS, the same file on every reopen');
    const sh = await api(t, { action: 'today', share: true });
    const keys = Object.keys((sh.share || {}).breach || {}).sort().join(',');
    ok(keys === 'granted,layer,points', `the share inputs are the run's numbers only (${keys}) — never the code, the taps, a place or a file`);
    const card = await t.p.evaluate(async () => { const S = await import('/js/games/breach/daily-share.js'); const I = S.brInputs({ layer: 15, points: 100, granted: true, day: 'd20261221', code: [1, 2], taps: 150, coords: 'x', file: 'y' }); return { keys: Object.keys(I).sort().join(','), five: S.fiveLine({ inputs: I }), line: S.shareLine(I) }; });
    ok(card.keys === 'day,granted,layer,points' && card.line === 'BREACH · ACCESS GRANTED · 100 POINTS · neonspeakeasy.com', `THE SHARE CARD's inputs drop everything else (${card.keys}) — "${card.line}"`);
    if (SHOTS) {
      for (const look of ['night', 'day']) {
        const b64 = await t.p.evaluate(async lk => { const S = await import('/js/games/breach/daily-share.js'); return S.renderShare({ inputs: { layer: 15, points: 100, granted: true, day: 'd20261221' }, look: lk }).toDataURL('image/png'); }, look);
        await import('node:fs').then(fs => fs.writeFileSync(join(SHOTS, `share-win-${look}.png`), Buffer.from(b64.split(',')[1], 'base64')));
        const b65 = await t.p.evaluate(async lk => { const S = await import('/js/games/breach/daily-share.js'); return S.renderShare({ inputs: { layer: 7, points: 41, granted: false, day: 'd20261221' }, look: lk }).toDataURL('image/png'); }, look);
        await import('node:fs').then(fs => fs.writeFileSync(join(SHOTS, `share-loss-${look}.png`), Buffer.from(b65.split(',')[1], 'base64')));
      }
    }
    // the ticket's sheet: the same file
    await t.p.evaluate(() => [...document.querySelectorAll('.br-dock button')].find(b => /BACK TO THE DAILIES/.test(b.innerText)).click());
    await until(t, "!document.querySelector('.br-daily') && !!document.querySelector('.dy-ticket[data-id=\"breach\"]')", 15000);
    await sleep(900);
    await t.p.evaluate(() => document.querySelector('.dy-ticket[data-id="breach"]').click());
    await until(t, "!!document.querySelector('.sh.br-end-sheet .br-daily .br-stage.is-ready[data-load-step=ready]')", 30000);
    await sleep(800);
    const sw = await st(t);
    ok(sw.mode === 'locked' && sw.model.kind === 'file' && sw.model.n === w.saved.file.n, `TAP THE TICKET after a win: THE LOCKED WIN in its sheet — the SAME file (FILE ${sw.model.n})`);
    await shot(t, 'ticket-sheet-win-390');
    await t.p.evaluate(() => document.querySelector('.sh.br-end-sheet .sh-x').click());
    await until(t, "!document.querySelector('.sh.br-end-sheet')", 5000);
    // ---- nokey + held: the same ticket, its answer WITHOUT the file (no key on the server yet / a HELD run) — a calm line, never an error
    for (const [kind, note] of [['nokey', 'FILE UNAVAILABLE'], ['held', 'FILE UNDER REVIEW']]) {
      await t.p.evaluate(k => {
        if (!window.__brFetch0) window.__brFetch0 = window.fetch;
        window.fetch = async (u, o) => { const r = await window.__brFetch0(u, o); if (!String(u).includes('/api/daily') || !o || !/"ended"/.test(String(o.body))) return r; const j = await r.clone().json(); if (j && j.run) { delete j.run.file; if (k === 'held') j.run.held = true; } return new Response(JSON.stringify(j), { status: r.status, headers: { 'content-type': 'application/json' } }); };
      }, kind);
      await t.p.evaluate(() => document.querySelector('.dy-ticket[data-id="breach"]').click());
      await until(t, "!!document.querySelector('.sh.br-end-sheet .br-daily .br-stage.is-ready[data-load-step=ready]')", 30000);
      await until(t, `(L => L && L.model() && L.model().kind === 'won')(${H})`, 8000);
      const mk = (await st(t)).model;
      ok(mk.kind === 'won' && mk.points === 100 && mk.note === note && /^\d\d:\d\d:\d\d$/.test(mk.count), `${kind === 'nokey' ? 'NO KEY on the server' : 'a HELD crack'}: ACCESS GRANTED · 100 POINTS · ${mk.note} · the countdown — never an error screen`);
      await shot(t, `ticket-${kind}-390`);
      await t.p.evaluate(() => document.querySelector('.sh.br-end-sheet .sh-x').click());
      await until(t, "!document.querySelector('.sh.br-end-sheet')", 5000);
    }
    await t.p.evaluate(() => { if (window.__brFetch0) window.fetch = window.__brFetch0; });
    await t.close();
  }

  // ================================================================ unlock — A RELEASED FILE's one-time moment (START names its day; `ended` on it)
  if (want('unlock')) {
    const t = await phone('u');
    const old = 'd20261101';
    await t.p.evaluate(od => {
      const f0 = window.fetch; window.__brF0 = f0; window.__brSeen = [];
      window.fetch = async (u, o) => { window.__brSeen.push(String(o && o.body || u).slice(0, 80));
        const body = o && typeof o.body === 'string' ? o.body : '';
        if (String(u).includes('/api/daily') && /"start"/.test(body) && /"breach"/.test(body)) { const r = await f0(u, o), j = await r.clone().json(); if (j && j.run) j.run.unlocked = [od]; return new Response(JSON.stringify(j), { status: r.status, headers: { 'content-type': 'application/json' } }); }
        if (String(u).includes('/api/daily') && /"ended"/.test(body) && body.includes(od)) {
          const b = await (await f0('/assets/breach/standin.webp')).blob(), img = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
          return new Response(JSON.stringify({ day: od, done: 100, run: { v: 1, layer: 15, points: 100, end: 'granted', granted: true, at: Date.now() - 86400e3 * 3, file: { n: 2, of: 6, coords: ['00°00\'00"N', '000°00\'00"W'], img }, unlocked: true }, now: Date.now() }), { status: 200, headers: { 'content-type': 'application/json' } });
        }
        return f0(u, o);
      };
    }, old);
    await openRun(t);
    await until(t, `(L => L && L.model() && L.model().kind === 'unlocked')(${H})`, 15000);
    ok(true, 'A RELEASED FILE: FILE UNLOCKED on the glass, once');
    await shot(t, 'unlock-moment-390');
    await until(t, `(L => L && L.mode() === 'win')(${H})`, 8000);
    await until(t, `(L => L && L.win().T && L.win().at >= L.win().T.done)(${H})`, 20000);
    ok(await t.p.evaluate(h => eval(h).win().on, H), 'then the file itself, full screen (its whole sequence)');
    await t.p.evaluate(() => document.querySelector('.br-close') && document.querySelector('.br-close').click());
    await until(t, `(L => L && L.mode() === 'run' && L.model() && L.model().kind === 'idle')(${H})`, 8000);
    ok(true, 'CLOSE FILE → back to today\'s terminal (TOUCH TO BEGIN) — today\'s run untouched');
    await t.close();
  }

  // ================================================================ intro — THE INTRO lands on the game's framing (Safari with its bars + full screen)
  if (want('intro')) {
    for (const [w, h, name] of [[390, 650, '390-safari'], [402, 690, '402-safari'], [430, 746, '430-safari'], [390, 844, '390-full'], [402, 874, '402-full'], [430, 932, '430-full']]) {
      const t = await phone(`i${w % 10}${h % 10}`, { w, h });
      await screen(t); await until(t, "!!document.querySelector('.dy-ticket[data-id=\"breach\"]')", 20000);
      await t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"] .dy-play') || document.querySelector('.dy-ticket[data-id="breach"]'); e.click(); });
      await until(t, "(v => !!v && v.readyState >= 2)(document.querySelector('.br-intro'))", 20000);
      await until(t, "!!document.querySelector('.br-daily .br-stage.is-ready[data-load-step=ready]')", 30000);
      const box = await t.p.evaluate(async () => { const v = document.querySelector('.br-intro'); v.pause(); v.currentTime = Math.max(0, v.duration - 0.34); await new Promise(r => v.addEventListener('seeked', r, { once: true })); const r = v.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      const fit = await t.p.evaluate(() => window.__breachDaily.hook().fit());
      ok(Math.abs(box.x - fit.left) < 1 && Math.abs(box.y - fit.top) < 1 && Math.abs(box.w - fit.w) < 1.5 && Math.abs(box.h - fit.h) < 1.5, `${name}: the clip lies EXACTLY on the master's framing (${box.w.toFixed(0)}×${box.h.toFixed(0)} at ${box.x.toFixed(0)},${box.y.toFixed(0)})`);
      if (SHOTS) await t.p.screenshot({ path: join(SHOTS, `intro-land-${name}.png`) });
      await t.p.evaluate(() => { const v = document.querySelector('.br-intro'); v.style.visibility = 'hidden'; document.querySelector('.br-intro-veil').style.visibility = 'hidden'; });
      await sleep(200);
      if (SHOTS) await t.p.screenshot({ path: join(SHOTS, `intro-live-${name}.png`) });
      await t.close();
    }
  }

  // ================================================================ looks — the ticket by DAY (real size) + ☰ CREDITS's BREACH lines (from the go-live)
  if (want('looks')) {
    const t = await phone('k');
    await t.p.evaluate(() => { localStorage.setItem('ns:look', 'day'); });
    await t.p.reload(); await t.p.waitForFunction(() => !document.getElementById('boot') && !!window.__arcade, { timeout: 40000 });
    await screen(t); await until(t, "!!document.querySelector('.dy-ticket[data-id=\"breach\"]') && document.body.dataset.look === 'day'", 20000);
    await sleep(600);
    const tk = await ticket(t);
    ok(tk && tk.art, 'by DAY: BREACH\'s ticket wears the eye in the pyramid (HIGH RISE\'s teal)');
    if (SHOTS) { const r = await t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"]'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); await sleep(300); await t.p.screenshot({ path: join(SHOTS, 'ticket-day-390.png'), clip: r }); }
    await t.p.evaluate(() => import('/js/games/kit/look.js').then(m => m.saveLook('night')));
    await until(t, "document.body.dataset.look === 'night'", 8000); await sleep(500);
    if (SHOTS) { const r = await t.p.evaluate(() => { const q = document.querySelector('.dy-ticket[data-id="breach"]').getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); await t.p.screenshot({ path: join(SHOTS, 'ticket-night-real-390.png'), clip: r }); }
    // THE FABLE REVIEW — THE TICKET'S EYE IS AMBER (the owner, Dec 20): the iris = ticket-art.js#BREACH_IRIS by night + by day, the triangle + the
    // lids still the pair's blue ink — read from the REAL ticket's computed paint; with --shots: the ticket beside the day's other tickets at
    // 390 / 402 / 430 pt (3×) + its art alone, enlarged
    {
      const hex = c => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? '#' + [1, 2, 3].map(i => (+m[i]).toString(16).padStart(2, '0')).join('') : String(c); };
      const paint = () => t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"] .dy-art'); const cs = x => getComputedStyle(x); return { iris: cs(e.querySelector('.br-iris circle')).fill, slit: cs(e.querySelector('.br-iris path')).stroke, tube: cs(e.querySelector('.t path')).stroke, hr: cs(document.querySelector('.dy-ticket[data-id="highrise"]') || e).getPropertyValue('--tk').trim(), tk: cs(e).getPropertyValue('--tk').trim() }; });
      const IRIS = await t.p.evaluate(() => import('/js/daily/ticket-art.js').then(m => ({ iris: m.BREACH_IRIS, ink: m.TICKET_INK.breach })));
      for (const look of ['day', 'night']) {
        await t.p.evaluate(l => import('/js/games/kit/look.js').then(m => m.saveLook(l)), look);
        await until(t, `document.body.dataset.look === '${look}'`, 8000); await sleep(400);
        const P = await paint();
        ok(hex(P.iris) === IRIS.iris[look] && hex(P.tube) === IRIS.ink[look] && hex(P.slit) === '#04121a', `by ${look.toUpperCase()}: the iris AMBER (${hex(P.iris)}), the triangle + the lids the pair's blue (${hex(P.tube)}), the slit dark (${hex(P.slit)})`);
        if (SHOTS) for (const w of [390, 402, 430]) {
          await t.p.setViewport({ width: w, height: w === 390 ? 844 : w === 402 ? 874 : 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
          await sleep(500);
          const r = await t.p.evaluate(() => { const all = [...document.querySelectorAll('.dy-ticket')]; all[0].scrollIntoView({ block: 'start' }); window.scrollBy(0, -8); const a = all[0].getBoundingClientRect(), b = all[all.length - 1].getBoundingClientRect(); return { x: 0, y: Math.max(0, a.top - 8), width: innerWidth, height: b.bottom - a.top + 16 }; });
          await sleep(250);
          await t.p.screenshot({ path: join(SHOTS, `tickets-${look}-${w}.png`), clip: r, captureBeyondViewport: true });
          const q = await t.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="breach"]'); e.scrollIntoView({ block: 'center' }); const k = e.getBoundingClientRect(); return { x: k.left, y: k.top, width: k.width, height: k.height }; });
          await sleep(200);
          await t.p.screenshot({ path: join(SHOTS, `ticket-${look}-${w}.png`), clip: q });
          const g = await t.p.evaluate(() => { const k = document.querySelector('.dy-ticket[data-id="breach"] .dy-art svg').getBoundingClientRect(); return { x: k.left - 8, y: k.top - 8, width: k.width + 16, height: k.height + 16 }; });
          await t.p.screenshot({ path: join(SHOTS, `ticket-art-${look}-${w}.png`), clip: g });
        }
        await t.p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      }
    }
    const cr = await t.p.evaluate(async () => {
      const m = await import('/js/ui/credits.js'), lines = m.CREDITS.filter(c => c.game === 'breach').map(c => `${c.title} ${c.by}`);
      const before = m.shownFor('breach', 'd20261220'), after = m.shownFor('breach', 'd20261221');
      const n0 = Date.now; Date.now = () => Date.parse('2026-12-21T12:00:00-05:00');
      try { m.openCredits(); } finally { Date.now = n0; }
      await new Promise(r => setTimeout(r, 600));
      const g = [...document.querySelectorAll('.cr-group')].find(x => x.querySelector('.cr-head').textContent === 'BREACH');
      if (g) g.scrollIntoView({ block: 'start' });
      return { lines, before, after, shown: g ? g.innerText : '' };
    });
    ok(!cr.before && cr.after && /Copernicus Sentinel data \(2024, 2026\)/.test(cr.shown) && /Grok Imagine/.test(cr.shown) && /ElevenLabs/.test(cr.shown) && /VT323/.test(cr.shown), `☰ CREDITS: the BREACH group from the go-live (${cr.lines.length} lines — ElevenLabs, Grok Imagine, the photos' generic credits, VT323), never before`);
    ok(!/\d+°\d+/.test(cr.shown), 'nothing naming a place or a coordinate');
    await sleep(300);
    await shot(t, 'credits-390');
    await t.close();
  }

  // ================================================================ perf — THE 60 FPS CHECK (4× CPU: a mid-range phone) while a code plays + is tapped back
  if (want('perf')) {
    const t = await phone('p');
    await openRun(t);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.p.evaluate(() => { window.__brF = []; let last = 0; const f = ts => { if (last) window.__brF.push(ts - last); last = ts; window.__brRaf = requestAnimationFrame(f); }; window.__brRaf = requestAnimationFrame(f); });
    await finger(t, t.w / 2, t.h * 0.93);
    for (let r = 0; r < 4; r++) { await waitInput(t, r); await playRound(t, r, 360); }
    const F2 = await t.p.evaluate(() => { cancelAnimationFrame(window.__brRaf); return window.__brF; });
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const sorted = F2.slice().sort((a, b) => a - b), p95 = sorted[Math.floor(sorted.length * 0.95)], long = F2.filter(x => x > 20).length / F2.length;
    ok(F2.length > 300 && p95 < 20 && long < 0.05, `60 fps at 4× CPU through four layers: ${F2.length} frames, p95 ${p95.toFixed(1)} ms, ${(long * 100).toFixed(1)} % over 20 ms`);
    await t.close();
  }
} catch (e) {
  bad++; console.log('FAIL (threw)', e && e.stack || e);
} finally {
  for (const x of errors) { bad++; console.log('FAIL', x); }
  await browser.close();
  await deleteApp(fb().app).catch(() => {});
  console.log(`\n${n - bad >= 0 ? n - bad : 0} / ${n} OK${bad ? ` — ${bad} FAILED` : ''}`);
  process.exit(bad ? 1 : 0);
}
