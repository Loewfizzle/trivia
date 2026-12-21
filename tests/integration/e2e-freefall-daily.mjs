// FREEFALL DAILY A — THE FREEFALL DAILY end to end on the emulators (the REAL app: the dailies screen's run → js/games/freefall/daily-run.js
// → the real FREEFALL stage): a real phone (Chromium, 390 × 844, touch) STARTS the daily with a real drag, the stage's own hand plays ('play':
// a bounce a floor, then its gap), the page is HIDDEN mid-try for 6 s (THE PAUSE: the dark cover, the clock stands, nothing falls), comes BACK
// (the hold's START — leg 1 AT the hold's tick after a 3 · 2 · 1, the tower as it was), plays on, goes onto red → the end card's floors = the
// phone's run = the SERVER's replay of both legs (the record + the day's score); TRY AGAIN × 2 (try 2 + try 3 — the day's best on the card,
// ADMITTED after the 3rd); the shots at 390 / 402 / 430 / 1440 in BOTH looks.
// FREEFALL DAILY B: GOES LIVE BY ITSELF (the server's own set at 3:59 / 4:00 am on the row's liveFrom) · the six-ticket TODAY · the ticket's states ·
// NOTHING IN HTML CHANGES IN A FALL (a MutationObserver over the whole run) · the end card: the logo, TODAY'S BEST, SHARE, no scroll at 375 / 390 / 430
// in both looks · SHARE TODAY's text + FREEFALL's card · the ticket's tap = the day's card.
//   DAILY_TEST=1 node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-freefall-daily.mjs "<browser>" [--base http://localhost:<port>] [--shots <dir>]
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.DAILY_TEST = '1';
delete process.env.DAILY_TEST_OFF;
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { holdFrames, framesQueued } from './kit/frames.mjs';
import { endsOf, endsOk } from './kit/daily-ends.mjs';
import { dailyTestMode, DAILY_MODE_FIX } from './kit/daily-mode.mjs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';
import { openDailies, clearSwitchCache } from '../../api/_lib/dailies.js';
import { DAILIES } from '../../js/config.js';
import { judgeRun } from '../../js/games/freefall/replay.js';
import { ffScore, ffFloors, TRIES } from '../../js/games/freefall/legs.js';
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';

const argv = process.argv.slice(2);
const exe = argv[0];
const BASE = (i => (i < 0 ? 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const SHOTS = (i => (i < 0 ? join(process.cwd(), 'shots-freefall-daily') : argv[i + 1]))(argv.indexOf('--shots'));
mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0;
let made = 0;
const ok = (c, what) => { made++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-freefall-daily', 72, () => made);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const day = streakDay(Date.now());
const WEEK_AGO = Date.now() - 30 * 86_400_000;
const RUN = 'window.__ffDailyRun', ST = 'window.__ffDaily';

// ================================================================ GOES LIVE BY ITSELF (the server's own set, by the clock — in-process) + open for this run (the owner's schedule path)
const ROW = DAILIES.find(d => d.id === 'freefall');
{
  await ref('progress/dlive/freefall').remove(); clearSwitchCache();
  const [y, m, d] = [ROW.liveFrom.slice(1, 5), ROW.liveFrom.slice(5, 7), ROW.liveFrom.slice(7, 9)], at = hm => Date.parse(`${y}-${m}-${d}T${hm}:00-05:00`);
  const before = await openDailies(at('03:59')); clearSwitchCache();
  const after = await openDailies(at('04:00')); clearSwitchCache();
  ok(!before.includes('freefall') && after.includes('freefall'), `GOES LIVE BY ITSELF at ${ROW.liveFrom}'s 4 am Eastern: 3:59 → ${before.join(' · ')} · 4:00 → ${after.join(' · ')}`);
  for (const g of ['drop', 'jaywalk', 'highrise', 'freefall']) await ref(`progress/dlive/${g}`).set({ from: dayOf(dayNum(day) - 1), at: Date.now(), by: 'e2e-freefall-daily' });
  clearSwitchCache();
  await openDailies(Date.now());
}

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
/** a phone on the app, its look fixed (night / day), a member of a month (its result COUNTS) */
async function phone(look, tag) {
  const ctx = await browser.createBrowserContext(), p = await noticeSeen(await ctx.newPage());
  p.on('pageerror', e => errors.push(`pageerror (${tag}): ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|REFUSED/i.test(m.text())) errors.push(`${tag}: ${m.text()}`); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const slot = `${tag}${Date.now() % 100000}`;
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s[0]}:profile`, JSON.stringify({ name: s[2], color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); localStorage.setItem('ns:look', s[1]); } catch { /* fine */ } }, [slot, look, tag.toUpperCase()]);
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'e2e-freefall-daily'));
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 60000 }, slot);
  const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  await ref(`ppriv/${pid}/at`).set(WEEK_AGO);
  const cdp = await p.createCDPSession();
  /** a REAL finger: down, across by `dx` px, up — the first one of a try is its START */
  const drag = async (dx = 30, y = 560) => {
    const pt = x => ({ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(195)] });
    for (let k = 1; k <= 3; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(195 + dx * k / 3)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const setVis = hidden => p.evaluate(h => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(60); } return false; };
  const shot = name => p.screenshot({ path: join(SHOTS, `${look}-${name}.png`) });
  const openRun = async () => { await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'freefall' } }))); return waitFor(`!!${RUN} && !!${ST} && !!document.querySelector('.dy-run .ff-stage')`, 40000); };
  return { ctx, p, pid, drag, setVis, waitFor, shot, openRun };
}
/** play until the floor reaches `f` (the stage's own hand: 'play'), or the try ends */
const playTo = (P, f, ms = 60000) => P.waitFor(`(${ST}.auto = 'play', ${ST}.state().floor >= ${f} || ${ST}.state().over)`, ms);
/** end the try: onto the red (the stage's own hand) */
const endTry = async (P, ms = 40000) => { await P.p.evaluate(`${ST}.auto = 'red'`); return P.waitFor(`${ST}.state().over`, ms); };
const cardFloors = P => P.waitFor("(() => { const c = document.querySelector('.dy-run .dy-ff-end'); return !!c && c.dataset.floors != null; })()", 40000);

try {
  // ======================================================== NIGHT — THE TRY WITH A PAUSE + TRY AGAIN × 2
  const N = await phone('night', 'fdn');
  if (!(await dailyTestMode(N.p))) { console.log(`FATAL ${DAILY_MODE_FIX}`); process.exit(2); }
  const listedNow = () => N.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'today' })).then(r => r.dailies.map(d => d.id)));
  let listed = await listedNow();
  for (let i = 0; i < 45 && !listed.includes('freefall'); i++) { await sleep(1000); listed = await listedNow(); }   // (the server's 30 s schedule cache)
  const six = listed.filter(x => x !== 'test');
  // (THE LOCKDOWN PASS — NO RED IS EVER CARRIED: the exact list was DATE-BOUND — GLOW WORDS / COAST CLEAR alternate by weekday, SIDEWAYS joins
  //  from Dec 14, DAILY_TEST_PAIR=off lists both halves — so it was red on some days; the check's point holds on every day: FREEFALL is live, last)
  ok(six.includes('freefall') && six[six.length - 1] === 'freefall' && six.includes('password'), `FREEFALL's daily is LIVE — the last of the day's list: ${six.join(' · ')}`);
  const ticket = () => N.p.evaluate(() => { const t = document.querySelector('.dy-ticket[data-id="freefall"]'); return t ? { st: (t.className.match(/is-(waiting|progress|between|done)/) || [])[1], text: t.innerText.replace(/\s+/g, ' ').trim(), mark: !!t.querySelector('.dy-art .mk-svg'), stamp: !!t.querySelector('.dy-stamp') } : null; });
  const screen = async () => { await N.p.evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })).then(() => import('/js/store.js')).then(m => m.setState({ daily: { v: 'screen', tab: 'today' } }))); await N.waitFor("!!document.querySelector('.dy-ticket[data-id=\"freefall\"]')", 20000); await sleep(500); };
  await screen();
  const tk0 = await ticket();
  ok(tk0 && tk0.st === 'waiting' && /FREEFALL Three tries\. PLAY/.test(tk0.text) && tk0.mark, `its ticket: the mark, the hook, PLAY (${tk0 && tk0.text})`);
  // (THE LID PASS — NO RED IS EVER CARRIED: "six segments" was THE SERVER-REVIEW PASS's retired cap (MAX_ROWS = 6 gone — the meter follows the
  //  day's own list): red whenever more than six dailies are live on the test server. One segment per listed daily, whatever the day)
  { const g = await N.p.evaluate(() => ({ l: document.querySelector('.dy-sweep-l').textContent, n: document.querySelectorAll('.dy-seg').length }));
    ok(g.l === 'THE GAUNTLET' && g.n === listed.length, `THE GAUNTLET: its name, one segment per daily (${g.n} — ${listed.length} listed)`); }
  await N.shot('00-today');
  ok(await N.openRun(), 'THE RUN: the dailies screen\'s overlay → the real FREEFALL stage');
  await sleep(3000);
  await N.shot('01-welcome');
  await N.drag();
  ok(await N.waitFor(`${RUN}.state() === 'count' || ${RUN}.state() === 'live'`, 20000), 'the first drag = START → the 3 · 2 · 1');
  await sleep(900);
  await N.shot('02-count');
  ok(await N.waitFor(`${RUN}.state() === 'live'`, 15000), 'GO: live');
  const leg0 = await N.p.evaluate(`${RUN}.leg()`);
  ok(leg0 && /\/w\/[^/]+\/0\/0$/.test(leg0.path) && leg0.T === 0 && leg0.holds === 3 && leg0.tri === 0, `START: try 0 · leg 0 (${leg0 && leg0.path}), tick 0, 3 pauses`);
  // NOTHING IN HTML CHANGES IN A FALL (THE GL HUD): every node, attribute + text in the whole run, from the GO — the reader's line alone excepted
  const watchDom = () => N.p.evaluate(() => {
    const st = document.querySelector('.dy-run'), out = window.__ffMut = { n: 0, what: [] };
    const sr = n => !!(n && (n.nodeType === 1 ? n : n.parentElement) && (n.nodeType === 1 ? n : n.parentElement).closest('.ff-banner-live'));
    window.__ffMo = new MutationObserver(L => { for (const m of L) { if (sr(m.target)) continue; out.n++; if (out.what.length < 10) out.what.push(`${m.type}:${m.target.nodeType === 1 ? m.target.className : m.target.parentElement && m.target.parentElement.className}${m.attributeName ? `@${m.attributeName}` : ''}`); } });
    window.__ffMo.observe(st, { subtree: true, childList: true, attributes: true, characterData: true });
  });
  const domSince = () => N.p.evaluate(() => { window.__ffMo.disconnect(); return window.__ffMut; });
  ok(await N.p.evaluate("(() => { const e = document.querySelector('.dy-ff-line'); return !!e && e.hidden && !e.querySelector('b').textContent; })()"), 'the welcome\'s words are gone before the fall');
  await playTo(N, 3);   // (the opening hint — FIX A's S12 — goes with the first turn: watched from floor 3, as FIX D's own test)
  await watchDom();
  ok(await playTo(N, 14), 'the stage\'s own hand plays (a bounce a floor, then its gap)');
  const mut0 = await domSince();
  ok(mut0.n === 0, `NOTHING IN HTML CHANGES IN A FALL: ${mut0.n} page changes in the run's overlay (${mut0.what.join(' · ') || 'none'})`);
  await N.shot('03-playing');
  await sleep(1200);
  const n0 = await val(leg0.path), c0 = Object.values((n0 && n0.c) || {});
  ok(c0.length >= 3 && c0.every(c => c.at >= n0.go && c.at <= n0.z && /^[.+!0-9a-z-]+$/.test(c.s)), `the log's chunks on leg 0's node, server-stamped inside its window (${c0.length} chunks)`);
  // ---- HIDDEN mid-try 6 s: THE PAUSE (the clock stands — nothing falls)
  const before = await N.p.evaluate(`({ floor: ${ST}.state().floor, t: ${ST}.state().t, log: ${ST}.log().length })`);
  await N.setVis(true);
  ok((await N.p.evaluate(`${RUN}.state()`)) === 'held' && (await N.p.evaluate(`${ST}.state().held`)), 'hidden: the try is HELD (the engine\'s hold logged)');
  await sleep(6000);
  const during = await N.p.evaluate(`({ floor: ${ST}.state().floor, t: ${ST}.state().t, over: ${ST}.state().over })`);
  ok(!during.over && during.floor === before.floor && during.t <= before.t + 4, `six seconds hidden: nothing fell, nothing ended (${JSON.stringify(during)})`);
  // ---- BACK: the hold's START — leg 1 AT the hold's tick, after a 3 · 2 · 1 on the dark cover
  // (THE WAKE WITHOUT FRAMES, Dec 16 — docs/games/passes/freefall-wake.md: back on screen the browser draws NO frame — THE PAUSE's way back,
  //  its 3 · 2 · 1 and the run after it go on from the clock alone; the frames come back once the try is live again)
  await holdFrames(N.p, true);
  await N.setVis(false);
  ok(await N.waitFor(`!!${RUN}.leg() && /\\/0\\/1$/.test(${RUN}.leg().path)`, 20000), 'BACK: the hold\'s START — leg 1');
  await sleep(700);
  await N.shot('04-back-count');
  const leg1 = await N.p.evaluate(`${RUN}.leg()`), afterB = await N.p.evaluate(`({ floor: ${ST}.state().floor, t: ${ST}.state().t, held: ${ST}.state().held, counting: ${ST}.state().counting })`);
  ok(leg1.holds === 2 && leg1.T === during.t, `leg 1: 2 pauses left, it goes on AT the hold's tick (${leg1.T})`);
  ok(afterB.floor === before.floor && afterB.held && afterB.counting, `the tower as it was (${afterB.floor} floors), held under the 3 · 2 · 1`);
  const s0 = await val(leg0.path);
  ok(Number.isFinite(s0.e) && s0.x === 'hold', 'leg 0 CLOSED by the server (THE UNDO GUARD — no queued chunk lands after the hold)');
  ok(await N.waitFor(`${RUN}.state() === 'live' && !${ST}.state().held`, 15000), 'the count ends: live again');
  const wl0 = await N.p.evaluate(`${ST}.state().t`); await sleep(1200);
  const wl1 = await N.p.evaluate(`(s => ({ t: s.t, over: s.over }))(${ST}.state())`), wq = await framesQueued(N.p);
  await holdFrames(N.p, false);
  ok(wq >= 1 && (wl1.over || wl1.t - wl0 >= 50), `THE WAKE WITHOUT FRAMES: the pause's way back, the 3 · 2 · 1 and the fall after it with NO frame drawn (${wq} asked for, none ran — tick ${wl0} → ${wl1.t} in 1.2 s)`);
  ok(await playTo(N, before.floor + 5), 'played on after the pause');
  // ---- THE END: onto the red → `e` + FINISH → the SERVER's floors on the end card
  ok(await endTry(N), 'onto the red: the try is over');
  ok(await cardFloors(N), 'the end card: the server\'s answer');
  await sleep(900);
  await N.shot('05-end');
  const end = await N.p.evaluate(`(() => { const c = document.querySelector('.dy-run .dy-ff-end'); return { floors: Number(c.dataset.floors), left: Number(c.dataset.left), text: c.innerText, phone: ${ST}.result(), log: ${ST}.log(), seed: ${ST}.state().seed }; })()`);
  const J = judgeRun({ seed: end.seed, mode: 'daily', log: end.log });
  ok(J.ok && J.floor === end.phone.floor && J.holds === 1, `REPLAY = LIVE: the phone's log (moves + the hold) judged = the phone's run (${J.floor} floors, ${J.holds} hold)`);
  const rec = await val(`dly/freefall/${day}/p/${N.pid}`), r = await val(`dly/freefall/${day}/r/${N.pid}`);
  ok(rec && rec.t && rec.t[0] && rec.t[0].e && rec.t[0].f === end.phone.floor && rec.t[0].h === 1, `THE SERVER's replay of both legs = the phone's (${rec && rec.t && rec.t[0].f} floors, ${rec && rec.t && rec.t[0].h} hold — ${rec && rec.t && rec.t[0].why})`);
  ok(r === ffScore(end.phone.floor, end.phone.tick), 'the day\'s score = floors → the earlier tick');
  ok(end.floors === end.phone.floor && end.left === TRIES - 1 && /FLOOR/.test(end.text) && /TRY AGAIN/.test(end.text) && /2 TRIES LEFT/.test(end.text) && /BACK TO THE DAILIES/.test(end.text), `the end card: the SERVER's ${end.floors} floors, TRY AGAIN · 2 TRIES LEFT, BACK TO THE DAILIES`);
  const fits = P => P.p.evaluate(() => { const c = document.querySelector('.dy-run .dy-ff-end'), r = c.getBoundingClientRect(), bs = [...c.querySelectorAll('.btn, .ff-ec-logo-img, .dy-stamp, .dy-jw-note')].map(e => e.getBoundingClientRect()); return { ok: c.scrollHeight <= c.clientHeight + 1 && bs.every(b => b.top >= 0 && b.bottom <= innerHeight + 0.5 && b.left >= 0 && b.right <= innerWidth + 0.5) && document.documentElement.scrollHeight <= innerHeight + 1, sh: c.scrollHeight, ch: c.clientHeight, last: Math.round(Math.max(...bs.map(b => b.bottom))), H: innerHeight, w: r.width }; });
  const endSizes = async (P, tag) => {
    for (const [w, hh, mob] of [[375, 667, true], [390, 844, true], [402, 874, true], [430, 932, true], [1440, 900, false]]) {
      await P.p.setViewport({ width: w, height: hh, deviceScaleFactor: mob ? 2 : 1, isMobile: true, hasTouch: true }); await sleep(700); await P.shot(`${tag}-${w}`);
      const f = await fits(P); ok(f.ok, `the end card fits ${w} × ${hh}, no scroll (its last piece ends at ${f.last} of ${f.H})`);
    }
  };
  const parts = await N.p.evaluate("(() => { const c = document.querySelector('.dy-run .dy-ff-end'); return { logo: !!c.querySelector('.ff-ec-logo-img'), share: !!c.querySelector('.dy-ff-share'), kick: c.querySelector('.dy-jw-kick').textContent, note: c.querySelector('.dy-jw-note').textContent }; })()");
  ok(parts.logo && parts.share && parts.kick === 'DAILY · TRY 1 OF 3' && /^TODAY'S BEST · \d+ FLOORS?$|^NEW DAILY BEST$/.test(parts.note), `the end card: the logo · SHARE · ${parts.kick} · ${parts.note}`);
  await endSizes(N, '06-end');
  await N.p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await sleep(500);
  // ---- TRY AGAIN × 2: try 2 · try 3 (ADMITTED)
  const tryOnce = async (n, floors) => {
    await N.p.evaluate(() => { const b = document.querySelector('.dy-run .dy-ff-again'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); b.click(); });
    ok(await N.waitFor(`${RUN}.state() === 'idle' && !document.querySelector('.dy-run .dy-ff-end') && !${ST}.state().started`, 15000), `TRY AGAIN: the stage back at its opening (try ${n})`);
    await sleep(600);
    await N.drag();
    ok(await N.waitFor(`!!${RUN}.leg() && ${RUN}.leg().tri === ${n - 1} && /\\/${n - 1}\\/0$/.test(${RUN}.leg().path)`, 20000), `try ${n}: a FRESH try — its own leg 0`);
    ok(await N.waitFor(`${RUN}.state() === 'live'`, 15000), `try ${n}: live`);
    await playTo(N, floors);
    ok(await endTry(N), `try ${n} over`);
    ok(await cardFloors(N), `try ${n}: the end card`);
    await sleep(700);
    return N.p.evaluate(`(() => { const c = document.querySelector('.dy-run .dy-ff-end'); return { floors: Number(c.dataset.floors), left: Number(c.dataset.left), text: c.innerText, phone: ${ST}.result() }; })()`);
  };
  const t2 = await tryOnce(2, end.phone.floor + 4);
  ok(t2.floors === t2.phone.floor && t2.left === 1 && /1 TRY LEFT/.test(t2.text), `try 2: the server's ${t2.floors} floors = the phone's; 1 TRY LEFT`);
  const best2 = Math.max(end.floors, t2.floors);
  ok(new RegExp(`TODAY'S BEST · ${best2} FLOOR|NEW DAILY BEST`).test(t2.text), `the day's best so far on the card (${best2})`);
  await N.shot('07-try2-end');
  const t3 = await tryOnce(3, 3);
  ok(t3.floors === t3.phone.floor && t3.left === 0 && !/TRY AGAIN/.test(t3.text) && /BACK TO THE DAILIES/.test(t3.text), `try 3: the server's ${t3.floors} floors; no TRY AGAIN`);
  ok(await N.p.evaluate("!!document.querySelector('.dy-run .dy-ff-end .dy-stamp')"), 'the 3rd try: ADMITTED');
  { const E = await endsOf(N.p, '.dy-run .dy-ff-end'); ok(endsOk(E), `THE END: SHARE, then BACK TO THE DAILIES, the same place + size (${JSON.stringify(E && [E.s, E.k])})`); }
  const dayBest = Math.max(end.floors, t2.floors, t3.floors);
  ok(ffFloors(await val(`dly/freefall/${day}/r/${N.pid}`)) === dayBest, `the day's score = the BEST of the three (${dayBest} floors)`);
  await endSizes(N, '08-admitted');
  await N.p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  // ---- the server's share inputs = the three tries; FREEFALL's own card; the ticket ADMITTED + its tap = the day's card
  const sh = await N.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'today', share: true })).then(r => r.share.freefall));
  ok(sh && sh.t.join() === [end.floors, t2.floors, t3.floors].join() && Math.max(...sh.t) === sh.t[sh.b], `the server's share inputs: ${JSON.stringify(sh)}`);
  await screen();
  const tkD = await ticket();
  ok(tkD.st === 'done' && tkD.stamp && new RegExp(`${dayBest} FLOOR`).test(tkD.text), `the ticket: ADMITTED · ${tkD.text}`);
  await N.shot('09-ticket-done');
  await N.p.evaluate(() => { const t = document.querySelector('.dy-ticket[data-id="freefall"]'); t.click(); });
  ok(await N.waitFor("!!document.querySelector('.dy-end-body[data-state=\"end\"] img.dy-end-drop')", 15000), 'the ticket\'s tap: the day\'s card (a still), never RESTING');
  await sleep(600);
  await N.shot('10-ticket-tap');
  const fourth = await N.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'start', game: 'freefall' })).then(() => 'ran', e => e && e.code));
  ok(fourth === 'no_tries', `a 4th START: refused (${fourth})`);
  // ---- the between-tries ticket's words are the unit's; here: nothing the page wrote says SWEEP
  ok(!(await N.p.evaluate("/\\bSWEEP\\b|\\bSWEPT\\b/i.test(document.body.innerText)")), 'no SWEEP / SWEPT on the dailies screen');
  await N.ctx.close();

  // ======================================================== DAY — the look's shots (the welcome, the count, play, the pause, the end card)
  const Y = await phone('day', 'fdd');
  ok(await Y.openRun(), 'DAY: the run');
  await sleep(1500);
  await Y.shot('01-welcome');
  await Y.drag();
  ok(await Y.waitFor(`${RUN}.state() === 'live'`, 20000), 'DAY: START → live');
  await playTo(Y, 6);
  await Y.shot('03-playing');
  await Y.setVis(true); await sleep(1500); await Y.setVis(false);
  ok(await Y.waitFor(`!!${RUN}.leg() && /\\/0\\/1$/.test(${RUN}.leg().path)`, 20000), 'DAY: the pause → leg 1');
  await sleep(600);
  await Y.shot('04-back-count');
  ok(await Y.waitFor(`${RUN}.state() === 'live'`, 15000), 'DAY: the count ends — live');
  ok(await endTry(Y), 'DAY: over');
  ok(await cardFloors(Y), 'DAY: the end card');
  await sleep(900);
  await Y.shot('05-end');
  await endSizes(Y, '06-end');
  const dEnd = await Y.p.evaluate(`(() => { const c = document.querySelector('.dy-run .dy-ff-end'); return { floors: Number(c.dataset.floors), phone: ${ST}.result(), look: document.body.dataset.look }; })()`);
  ok(dEnd.floors === dEnd.phone.floor && dEnd.look === 'day', `DAY: the server's ${dEnd.floors} floors = the phone's (look ${dEnd.look})`);
  await Y.ctx.close();
} catch (e) { bad++; console.log('FATAL', e && e.stack || e); }
finally {
  for (const g of ['drop', 'jaywalk', 'highrise', 'freefall']) await ref(`progress/dlive/${g}`).remove().catch(() => {});
  await browser.close();
  await deleteApp(fb().app).catch(() => {});
}
ok(!errors.length, `no page errors${errors.length ? ` (${errors.slice(0, 4).join(' · ')})` : ''}`);
console.log(bad ? `${bad} FAILED` : 'ALL GREEN');
process.exit(bad ? 1 : 0);
