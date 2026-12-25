// THE BOOT HANG PASS — GROUP 0 (the owner's /admin, Dec 13 12:57 pm: "RULES REFUSED set dly/jaywalk/*/w/*/*/c/*" — an honest iPhone JAYWALK
// daily try had a proof chunk refused AFTER the lockdown rules were live). JAYWALK's DAILY on REAL pages against the REPO's rules (= the ones
// Ben publishes), on the LOCAL EMULATORS — NEVER THE LIVE SITE. Every page has a REFUSAL WATCH (kit/chunk-clock.mjs — the database socket's
// own answers, by CDP: a refused chunk leaves no trace on the node, only the socket sees it). Every case: 0 refusals on the try's c/ + `e`
// paths AND the node holds every hop the phone logged (the try's tail counts).
//   J1 THE HIDDEN END, the socket FROZEN (iOS: the app backgrounded — the WebSocket stops at once, a keepalive fetch still goes out): the try
//      ends on the hide (J3), the phone back 4 s later — THE CAUSE OF THE ROW (before the fix: FINISH reached the server first, the server
//      closed the try + wrote the node's `e`, the frozen last chunk landed after it → refused by `!e`, and the try was scored without it)
//   J2 THE HIDDEN END on a healthy socket (a quick app switch)
//   J3 LEAVING mid-try (☰ — the daily screen goes; the page stays): the same end through unmount
//   J4 NO SIGNAL 20 s mid-try (the database client's own goOffline), then the burst — the try plays on to its own end
//   J5 FAST TAPS (real CDP touches, ~12 a second for 3 s) + the JavaScript STOPPED 8 s (a locked phone's stall) at 4× CPU, then its end
//   J6 THE ROOM WINS mid-try (a host starts a game — the screens' roomWins: the server ends the try) — the last moves still land
// (J1 + J3 were RED on the code before THE BOOT HANG PASS: c/N refused by `!e`, the try scored on 19 of 30 hops)
//   DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-jaywalk-daily-clock.mjs "<browser>" [./shots-dir]   (E2E_BASE)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { createHarness } from './kit/harness.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { dailyTestMode, DAILY_MODE_FIX } from './kit/daily-mode.mjs';
import { refusalWatch, clockOf, nodeReport, RULES } from './kit/chunk-clock.mjs';
import { ref, val } from '../../api/_lib/fb.js';
import { streakDay } from '../../js/core/streak.js';
import { logFromChunks } from '../../js/games/jaywalk/replay.js';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';
await ref('testJwAntiCheat').set(false);   // (the bot is a course-reading script — THE HOLD + THE COPYCAT off on the emulators, as e2e-jaywalk-daily-run)

const H = await createHarness({ name: 'jaywalk-daily-clock', slot: 'jc', sizes: [[390, 844]] });
planned('e2e-jaywalk-daily-clock', 28, () => H.checks.length);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const { ok, log, sleep, browser, BASE } = H;
const day = streakDay(Date.now());
const ALLOW = clockOf(RULES.dly.jaywalk.$day.w.$uid.$try.c.$i['.write']);
const waitFor = (p, js, what, timeout = 20000) => p.waitForFunction(js, { timeout, polling: 100 }).catch(e => { throw new Error(`${what}: ${e.message}`); });
const api = (p, body) => p.evaluate(b => import('/js/profile/api.js').then(m => m.api('daily', b)), body);
const setVis = (p, hidden) => p.evaluate(hd => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hd ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => hd }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
const signal = (p, on) => p.evaluate(v => import('/js/firebase.js').then(f => (v ? f.goOnline() : f.goOffline())), on);   // (CDP's offline mode does not cut an open WebSocket)
const screen = p => p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
const tapSel = async (p, sel) => { const b = await p.$(sel); if (!b) throw new Error(`no ${sel}`); await b.tap(); };

async function openApp(slot, name) {
  const ctx = await browser.createBrowserContext();
  const page = await noticeSeen(await ctx.newPage());
  page.on('pageerror', e => H.errors.push(`${name} pageerror: ${e.message}`));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'e2e-jaywalk-daily-clock'));
  await page.evaluate((s, n) => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'orange', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot, name);
  await page.reload();
  await waitFor(page, `!document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem('na:${slot}:me') || 'null') || {}).pid`, `${name}: the title + a profile`, 45000);
  const pid = await page.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  const uid = await page.evaluate(() => window.__arcade.state.uid);
  const watch = await refusalWatch(page);
  return { ctx, page, pid, uid, watch, name };
}
/** TODAY → JAYWALK's PLAY / TRY AGAIN → TAP TO START → the run on its proof node, the bot on */
async function startTry(P, what) {
  await screen(P.page);
  await waitFor(P.page, `!!document.querySelector('.dy-ticket[data-id="jaywalk"] .dy-play')`, `${what}: the ticket`, 30000);
  await tapSel(P.page, '.dy-ticket[data-id="jaywalk"] .dy-play');
  await waitFor(P.page, `!!window.__jwGame && (window.__jwGame.state().waiting || window.__jwGame.state().mode === 'run')`, `${what}: the start line`, 30000);
  for (let k = 0; k < 6 && (await P.page.evaluate(() => window.__jwGame.state().waiting)); k++) {
    const at = await P.page.evaluate(() => { const e = document.querySelector('.jw-game .jw-play') || document.querySelector('.jw-game canvas.jw-canvas'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.55]; });
    await P.page.touchscreen.tap(...(at || [195, 520]));
    await waitFor(P.page, '!window.__jwGame.state().waiting', `${what}: the tap`, 4000).catch(() => {});
  }
  await waitFor(P.page, `window.__jwGame.state().mode === 'run' && window.__jwGame.state().proven && window.__jwGame.state().t > 2`, `${what}: the run on its proof node`, 30000);
  const i = await P.page.evaluate(() => (window.__daily2 && window.__daily2.state && window.__daily2.state().try) ?? null);
  const r = await val(`dly/jaywalk/${day}/p/${P.pid}`);
  const ti = r && r.n ? r.n - 1 : Number(i) || 0;
  return { i: ti, path: `dly/jaywalk/${day}/w/${P.uid}/${ti}` };
}
/** the phone's own errlog: the RULES REFUSED rows it reported (what /admin showed) */
const rowsOf = P => P.page.evaluate(() => (window.__errlog ? window.__errlog.seen() : []).map(String).filter(t => /RULES REFUSED/.test(t))).catch(() => ['(unreadable)']);
/** the try's checks: no refusal on its node, the node whole + on the clock, every hop the phone logged ON the node, the server closed it */
async function judge(P, T, what, logged) {
  await sleep(1500);
  const mine = P.watch.all.filter(x => x.path.replace(/^\//, '').startsWith(T.path));
  const node = await val(T.path);
  // (a refused copy of a chunk the node ALREADY holds with the same moves = the SDK's re-send after the dropped line (its first copy landed —
  //  the answer was lost): nothing refused of the try. Any other refusal = the try lost a write)
  const resent = mine.filter(x => /\/c\/\d+$/.test(x.path) && x.s != null && node && node.c && node.c[x.path.split('/').pop()] && node.c[x.path.split('/').pop()].s === x.s);
  const lost = mine.filter(x => !resent.includes(x));
  ok(lost.length === 0, `${what}: 0 refusals of a write the try needed (${lost.map(x => `${x.path.split('/').slice(-2).join('/')} ${x.why}`).join(' · ') || 'none'}${resent.length ? ` · ${resent.length} re-sent copy of a landed chunk` : ''})`);
  if (resent.length) { const q = await P.page.evaluate(() => (window.__errlog && window.__errlog.quiet().resent) || 0).catch(() => 0); ok(q >= resent.length, `${what}: the re-sent copy counted quietly ('resent' ${q}) — never the re-publish alarm`); }
  const R = nodeReport(node || {}, ALLOW);
  ok(R.whole && R.early.length === 0, `${what}: ${R.n} chunks, whole, none early on THE CHUNK CLOCK`);
  const onNode = node && node.c ? (logFromChunks(node.c) || []).length : 0;
  if (logged != null) ok(onNode === logged, `${what}: every hop the phone logged is on the node (${onNode} of ${logged}) — the try's tail counts`);
  const rec = await val(`dly/jaywalk/${day}/p/${P.pid}`);
  const t = rec && rec.t && rec.t[T.i];
  ok(!!(t && t.e), `${what}: the server closed the try (why ${t && t.why}, ${t && t.l} lanes)`);
  return { node, t };
}
const endBack = async P => { await waitFor(P.page, `!!document.querySelector('.dy-jw-end, .dy-ticket[data-id="jaywalk"]')`, 'back to a card / the ticket', 60000).catch(() => {}); };

await H.run(async () => { try { await clock(); } finally { await ref('progress/dlive/jaywalk').remove().catch(() => {}); } });   // (the schedule removed at the end — e2e-jaywalk-daily-run's way)
async function clock() {
  const A = await openApp('jc1', 'JAYCLOCK');
  if (!(await dailyTestMode(A.page))) { console.log(`FATAL ${DAILY_MODE_FIX}`); process.exit(2); }
  await ref(`progress/dlive/jaywalk`).set({ from: day, at: Date.now(), by: 'e2e-jaywalk-daily-clock' });
  let ids = [];
  for (let i = 0; i < 45 && !ids.includes('jaywalk'); i++) { ids = ((await api(A.page, { action: 'today' })).dailies || []).map(d => d.id); if (!ids.includes('jaywalk')) await sleep(1000); }
  ok(ids.includes('jaywalk'), `JAYWALK's daily is on today's list (${ids.join(' · ')})`);
  const B = await openApp('jc2', 'JAYCLOCK2');

  // ======================================================= J1 — THE HIDDEN END, the socket FROZEN (the row's cause)
  {
    const T = await startTry(A, 'J1');
    await A.page.evaluate(() => window.__jwGame.bot(true));
    await sleep(6000);
    await signal(A.page, false);                       // (iOS: the WebSocket stops the moment the app goes to the background …)
    await sleep(700);                                  // (… with a hop or two still on the phone)
    await setVis(A.page, true);                        // (J3: hiding ends the try — the last chunk + `e` queued, FINISH by keepalive fetch)
    const logged = await A.page.evaluate(() => window.__jwGame.state().hops);   // (the run stopped at the hide: its whole log)
    await sleep(4000);
    await signal(A.page, true); await setVis(A.page, false);
    await endBack(A);
    log(`J1: ${logged} hops logged on the phone`);
    await judge(A, T, 'J1 THE HIDDEN END (socket frozen)', logged);
    const rows = await rowsOf(A);
    ok(rows.length === 0, `J1: no RULES REFUSED row on the phone (${rows.join(' | ').slice(0, 200) || 'none'})`);
  }
  // ======================================================= J2 — THE HIDDEN END on a healthy socket
  {
    const T = await startTry(B, 'J2');
    await B.page.evaluate(() => window.__jwGame.bot(true));
    await sleep(5000);
    await setVis(B.page, true);
    const logged = await B.page.evaluate(() => window.__jwGame.state().hops);
    await sleep(1500); await setVis(B.page, false);
    await endBack(B);
    await judge(B, T, 'J2 THE HIDDEN END (healthy socket)', logged);
  }
  // ======================================================= J3 — LEAVING mid-try (the daily screen goes, the page stays)
  {
    const T = await startTry(A, 'J3');
    await A.page.evaluate(() => window.__jwGame.bot(true));
    await sleep(5000);
    await signal(A.page, false); await sleep(500);
    // (the hops read and the screen closed in ONE turn of the page — no frame between: the log the try ends with)
    const logged = await A.page.evaluate(() => import('/js/store.js').then(m => { const n = window.__jwGame.state().hops; m.setState({ daily: null }); return n; }));
    await sleep(3000); await signal(A.page, true);
    await judge(A, T, 'J3 LEAVING mid-try (socket frozen)', logged);
  }
  // ======================================================= J4 — NO SIGNAL 20 s mid-try, then the burst; the try plays on, ended by a hide
  {
    const T = await startTry(B, 'J4');
    await B.page.evaluate(() => window.__jwGame.bot(true));
    await sleep(4000);
    await signal(B.page, false); await sleep(20000); await signal(B.page, true);
    await sleep(5000);
    await setVis(B.page, true);
    const logged = await B.page.evaluate(() => window.__jwGame.state().hops);
    await sleep(1500); await setVis(B.page, false);
    await endBack(B);
    await judge(B, T, 'J4 NO SIGNAL 20 s, the burst, then the end', logged);
  }
  // ======================================================= J5 — FAST TAPS at 4× CPU + the page STOPPED 8 s (a locked phone's stall), then its end
  {
    const T = await startTry(B, 'J5');
    const cdp = await B.page.createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const at = await B.page.evaluate(() => { const e = document.querySelector('.jw-game .jw-play') || document.querySelector('.jw-game canvas.jw-canvas'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.6]; });
    for (let k = 0; k < 36 && !(await B.page.evaluate(() => window.__jwGame.state().over)); k++) { await B.page.touchscreen.tap(...at); await sleep(80); }
    await B.page.evaluate(() => window.__jwGame.bot(true));
    await sleep(1500);
    await cdp.send('Debugger.enable'); await cdp.send('Debugger.pause'); await sleep(8000); await cdp.send('Debugger.resume'); await cdp.send('Debugger.disable');
    await sleep(3000);
    await setVis(B.page, true);
    const logged = await B.page.evaluate(() => window.__jwGame.state().hops);
    await sleep(1500); await setVis(B.page, false);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await cdp.detach();
    await endBack(B);
    await judge(B, T, 'J5 FAST TAPS at 4× CPU + an 8-s stall', logged);
  }
  // ======================================================= J6 — THE ROOM WINS mid-try (A's 3rd try; a host starts a game)
  {
    const C = await openApp('jc3', 'JAYHOST');
    const code = await C.page.evaluate(() => import('/js/room.js').then(async m => { const { loadProfile } = await import('/js/identity.js'); await m.createRoom(loadProfile()); return window.__arcade.state.code; }));
    await waitFor(C.page, `!!window.__arcade.state.code && !!window.__arcade.state.meta`, 'J6: the host\'s room', 20000);
    await A.page.evaluate(c => import('/js/room.js').then(async m => { const { loadProfile } = await import('/js/identity.js'); await m.joinRoom(c, loadProfile()); }), code);
    await waitFor(A.page, `window.__arcade.state.code === ${JSON.stringify(code)} && !!window.__arcade.state.meta`, 'J6: A in the room', 20000);
    await screen(A.page);
    await waitFor(A.page, `!!document.querySelector('.dy-ticket[data-id="jaywalk"] .dy-play')`, 'J6: the ticket in the room', 20000);
    await A.page.evaluate(() => document.querySelector('.dy-ticket[data-id="jaywalk"] .dy-play').click());
    await waitFor(A.page, `!!window.__jwGame && (window.__jwGame.state().waiting || window.__jwGame.state().mode === 'run')`, 'J6: the start line', 30000);
    for (let k = 0; k < 6 && (await A.page.evaluate(() => window.__jwGame.state().waiting)); k++) {
      const at = await A.page.evaluate(() => { const e = document.querySelector('.jw-game .jw-play') || document.querySelector('.jw-game canvas.jw-canvas'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.55]; });
      await A.page.touchscreen.tap(...at); await sleep(500);
    }
    await waitFor(A.page, `window.__jwGame.state().mode === 'run' && window.__jwGame.state().proven && window.__jwGame.state().t > 2`, 'J6: the run', 30000);
    const rec0 = await val(`dly/jaywalk/${day}/p/${A.pid}`), T = { i: rec0.n - 1, path: `dly/jaywalk/${day}/w/${A.uid}/${rec0.n - 1}` };
    await A.page.evaluate(() => { window.__jwGame.bot(true); window.__jwHopsAt = []; const G = window.__jwGame; const t = setInterval(() => { try { window.__jwHopsAt.push(G.state().hops); } catch { clearInterval(t); } }, 50); });
    await sleep(5000);
    await C.page.evaluate(() => import('/js/host.js').then(m => m.startGame('overclock', {})));
    await waitFor(A.page, `!document.querySelector('.dy-run')`, 'J6: THE ROOM WINS', 20000);
    const logged = await A.page.evaluate(() => Math.max(...window.__jwHopsAt));
    let t = null;
    for (let k = 0; k < 30 && !(t && t.e); k++) { const r = await val(`dly/jaywalk/${day}/p/${A.pid}`); t = r && r.t && r.t[T.i]; if (!(t && t.e)) await sleep(500); }
    ok(t && t.why === 'room', `J6: the server ended the try as it stood (why ${t && t.why})`);
    await judge(A, T, 'J6 THE ROOM WINS', logged);
    await C.ctx.close();
  }
  log('J1–J6 done; refusals:', JSON.stringify(A.watch.all.concat(B.watch.all).map(x => [x.path, x.why])));
  const rows = (await rowsOf(A)).concat(await rowsOf(B));
  ok(rows.length === 0, `no RULES REFUSED row on either phone (${rows.join(' | ').slice(0, 300) || 'none'})`);
}
