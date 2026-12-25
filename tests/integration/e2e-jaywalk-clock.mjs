// JAYWALK — THE LOCKDOWN, Group 4 (Dec 15 — docs/games/passes/jaywalk-lockdown.md): THE CHUNK CLOCK (THE LOCKDOWN PASS, Dec 13 — a chunk's
// number can't run ahead of the time since its GO) + this pass's rules (C2 nothing after the end · D6 THE WRITE BOUND · B4 the stamp's mark)
// + C4 (the host's podium + the server's live check read THE REPLAY) vs REAL JAYWALK PAGES on SLOW PHONES — the LOCAL EMULATORS with the
// repo's rules file, NEVER THE LIVE SITE. SIDEWAYS — THE LOCKDOWN CHECK is the model (e2e-sideways-clock.mjs). Every page has a REFUSAL
// WATCH (kit/chunk-clock.mjs — the socket's own answers, by CDP); every proof node is read whole at its end and held against THE CHUNK CLOCK
// as the rules file writes it; the server's replay = the phone's own run = the podium; the run is COUNTED.
//   solo   S1 the planner at 4× CPU, NO SIGNAL 20 s mid-run · S2 the planner at 6× CPU, the phone LOCKED 60 s mid-run (hidden + its JavaScript
//          stopped — iOS's way) and woken (the catch-up: the blackout takes the kid — the run ends there)
//   match  three phones (ALICE 4× · BOB 6× · CHARLIE 4×), the planner on each; BOB's phone LOCKED 60 s mid-run and woken; the others played
//          on; then let go → the podium; THE SERVER's own match (jaywalkMatch) = the podium; the match COUNTED
//   daily  (a DAILY_TEST server — `DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs 5181 --emu`; `--base`): a try at 6× CPU, the planner, past index 100
//          → let go → the server closes it; its lanes = the phone's; the node inside THE WRITE BOUND (D6)
//   node tests/integration/e2e-jaywalk-clock.mjs "<chromium>" [outDir] --only=solo|match|daily [--base http://localhost:5181]
import { planned } from './kit/planned.mjs';
planned('e2e-jaywalk-clock', 15, () => BOOK.checks.length, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure)
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
const { mkdirSync, writeFileSync } = await import('node:fs');
const { createHarness } = await import('./kit/harness.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { clockOf, nodeReport, refusalWatch, RULES } = await import('./kit/chunk-clock.mjs');
const { dailyTestMode, DAILY_MODE_FIX } = await import('./kit/daily-mode.mjs');
const { verifyNode, jaywalkMatch, setAntiCheat } = await import('../../api/_lib/jaywalk.js');
setAntiCheat(false);   // (this script's own replays = the emulators' server, whose THE HOLD + THE COPYCAT are off below: the planners on one course make the SAME run)
const { logFromChunks } = await import('../../js/games/jaywalk/replay.js');
const { DAILY_CHUNKS, DAILY_CHUNK_MAX } = await import('../../js/games/jaywalk/tuning.js');
const { streakDay } = await import('../../js/core/streak.js');

const argv = process.argv.slice(2);
const ONLY = (argv.find(a => a.startsWith('--only=')) || '--only=solo').slice(7);
const BASE_I = argv.indexOf('--base'), DAILY_BASE = BASE_I < 0 ? 'http://localhost:5181' : argv[BASE_I + 1];
const OUTDIR = (argv[1] && !argv[1].startsWith('--') ? argv[1] : 'C:/Users/benja/Downloads/NEON/jaywalk-lockdown/clock-e2e').replace(/\\/g, '/');
mkdirSync(OUTDIR, { recursive: true });
guardUrl(process.env.E2E_BASE || 'http://localhost:5173', 'e2e-jaywalk-clock.mjs');
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = (path, q = '') => fetch(`${DB}/${path}.json?${NS}${q}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 200) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };
const T_START = Date.now();
const ALLOW_ROOM = clockOf(RULES.rooms.$code.jw.$match.$uid.c.$i['.write']), ALLOW_DAILY = clockOf(RULES.dly.jaywalk.$day.w.$uid.$try.c.$i['.write']);
const CHUNK_PATH = /\/(jw\/[^/]+\/[^/]+|jaywalk\/[^/]+\/w\/[^/]+\/[0-2])\/(c\/\d+|e)$/;

const BOOK = { checks: [], notes: [] };
const stamp = () => `[${((Date.now() - T_START) / 1000).toFixed(1)}s]`;
const ok = (c, what) => { BOOK.checks.push({ what, ok: !!c }); console.log(stamp(), c ? 'OK  ' : 'FAIL', what); return !!c; };
const note = (...a) => { const t = a.join(' '); BOOK.notes.push(t); console.log(stamp(), '    ·', t); };

const J = (p, js) => p.evaluate(js).catch(() => null);
const st = p => J(p, '(() => { const G = window.__jwGame; if (!G) return null; const s = G.state(); return { m: s.matchId, mode: s.mode, waiting: s.waiting, proven: s.proven, best: s.best, hops: s.hops, t: s.t }; })()');
const botOn = p => J(p, 'window.__jwGame.bot(true, { steady: true, horizon: 240, budget: 4000 })');
const botOff = p => J(p, 'window.__jwGame.bot(false)');
const cpu = async (p, rate) => { const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate }); return c; };
const hideShow = (p, hidden) => p.evaluate(hd => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hd ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => hd }); document.dispatchEvent(new Event('visibilitychange')); }, hidden).catch(() => {});
const signal = (p, on) => p.evaluate(v => import('/js/firebase.js').then(f => (v ? f.goOnline() : f.goOffline())), on);
/** THE LOCK as iOS does it: the page hidden, its JavaScript stopped (the debugger's pause — no frame, no timer, no socket answer handled) */
async function lockFor(p, ms, tag) {
  const bc = await p.createCDPSession();
  await hideShow(p, true);
  await bc.send('Debugger.enable'); await bc.send('Debugger.pause');
  note(`${tag} the phone LOCKED (hidden + its JavaScript stopped) for ${ms / 1000} s`);
  await sleep(ms);
  await bc.send('Debugger.resume'); await bc.send('Debugger.disable').catch(() => {});
  await hideShow(p, false);
  await bc.detach().catch(() => {});
  note(`${tag} … woken`);
}
async function tapStart(p) {
  for (let k = 0; k < 6 && (await J(p, 'window.__jwGame && window.__jwGame.state().waiting')); k++) {
    const at = await J(p, "(() => { const e = document.querySelector('.jw-game .jw-play') || document.querySelector('.jw-game canvas.jw-canvas'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.6]; })()");
    await p.touchscreen.tap(...(at || [195, 520]));
    await sleep(600);
  }
}
/** a node against THE CHUNK CLOCK + the page's refused proof writes → one check */
function clockCheck(label, node, allow, refused) {
  const r = nodeReport(node, allow);
  const at = x => { const a = r.ageAt(x); return a == null ? '' : ` ${x - 1}→${x} at ${(a / 1000).toFixed(1)} s`; };
  ok(!!node && r.n > 0 && r.whole && !r.early.length && !refused.length,
    `${label}: ${r.n} chunks, whole · none early${r.early.length ? ` — EARLY ${JSON.stringify(r.early.slice(0, 3))}` : ''} · refused on the socket ${refused.length}${refused.length ? ` ${JSON.stringify(refused.slice(0, 3))}` : ''} · the closest ${r.closest.i >= 0 ? `index ${r.closest.i}, ${(r.closest.ms / 1000).toFixed(1)} s inside` : '—'}${at(10)}${at(100)}${at(1000)}`);
  return r;
}
const counted = async (code, m, ms = 40000) => until(async () => { const r = await dbGet(`results/${code}_${m}`); return r && r.st === 'done' ? r : null; }, ms, 400);

// ============================================================================================================================ SOLO
async function soloRun({ key, label, rate, during }) {
  const W = [];
  const H = await createHarness({ name: `jwc-${key}`, slot: `jwc${key}${Date.now() % 10000}x`, hook: '__jwGame', sizes: [[390, 844]], out: `${OUTDIR}/`, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: async (p, i) => { W[i] = await refusalWatch(p); } });
  const tag = `[${label}]`;
  try {
    const host = await H.joinAll(1), code = H.code, uid = H.uids[0];
    const C = await cpu(host, rate);
    ok(await H.startGame(host, 'jaywalk', {}) !== false, `${tag} a solo run starts (${rate}× CPU)`);
    await until(() => J(host, 'window.__jwGame && (window.__jwGame.state().waiting || window.__jwGame.state().mode === \'run\')'), 60000, 300);
    await tapStart(host);
    const on = await until(async () => { const s = await st(host); return s && s.mode === 'run' && s.proven ? s : null; }, 60000, 300);
    ok(!!on, `${tag} TAP TO START → the run on its proof node`);
    if (!on) return;
    await botOn(host);
    const m = on.m, path = `rooms/${code}/jw/${m}/${uid}`;
    if (during) await during({ p: host, tag, path });
    // the planner on to 150 chunks (a chunk a second at most — a solo run's writer) or its own out
    const reached = await until(async () => { const s = await st(host), n = Object.keys((await dbGet(`${path}/c`, '&shallow=true')) || {}).length; return s && s.mode !== 'run' ? `out (${n} chunks)` : n >= 150 ? `150 chunks` : null; }, 6 * 60_000, 2000);
    note(`${tag} ${reached || 'the time box'} — ${JSON.stringify(await st(host))}`);
    await botOff(host);
    const end = await until(async () => { const s = await st(host); return s && s.mode !== 'run' ? s : null; }, 90_000, 500);
    ok(!!end, `${tag} the planner let go → the blackout takes the kid → the run's end`);
    const fin = await until(async () => { const g = await dbGet(`rooms/${code}/game`); return g && g.matchId === m && g.phase === 'final' ? g : null; }, 60_000, 400);
    await sleep(1500);
    const node = await dbGet(path), v = verifyNode({ code, matchId: m, node }), mine = fin && fin.results && fin.results[uid];
    ok(v.ok && !!mine && mine.l === v.result.lanes && end && end.best === v.result.lanes, `${tag} REPLAY = LIVE: the server's judge ${v.ok ? `${v.result.lanes} lanes${v.cut ? ' (CUT)' : ''}` : v.why} = the podium's ${mine && mine.l} = the phone's own ${end && end.best}`);
    clockCheck(`${tag} THE CHUNK CLOCK`, node, ALLOW_ROOM, W[0].on(CHUNK_PATH));
    ok(!!(await counted(code, m)), `${tag} COUNTED (results/${code}_${m} done)`);
    const pe = H.errors.filter(e => !/^check failed/.test(e));
    ok(!pe.length, `${tag} no page errors${pe.length ? ` — ${pe.slice(0, 3).join(' | ')}` : ''}`);
    await C.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => {});
  } catch (e) { ok(false, `${tag} FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}
async function partSolo() {
  await Promise.all([
    soloRun({ key: 's1', label: 'S1 the planner 4× · NO SIGNAL 20 s', rate: 4, during: async ({ p, tag, path }) => {
      await sleep(40_000);
      const n0 = Object.keys((await dbGet(`${path}/c`, '&shallow=true')) || {}).length;
      await signal(p, false); note(`${tag} NO SIGNAL at ${n0} chunks`);
      await sleep(20_000);
      const n1 = Object.keys((await dbGet(`${path}/c`, '&shallow=true')) || {}).length;
      await signal(p, true);
      const back = await until(async () => { const n = Object.keys((await dbGet(`${path}/c`, '&shallow=true')) || {}).length; return n > n1 + 5 ? n : null; }, 30000, 250);
      ok(n1 === n0 && !!back, `${tag} 20 s with no signal: nothing landed (${n0} → ${n1}), then the backlog (${back} chunks)`);
    } }),
    soloRun({ key: 's2', label: 'S2 the planner 6× · LOCKED 60 s', rate: 6, during: async ({ p, tag }) => { await sleep(45_000); await lockFor(p, 60_000, tag); } }),
  ]);
}

// ============================================================================================================================ MATCH
async function partMatch() {
  const W = [];
  const H = await createHarness({ name: 'jwc-match', slot: `jwcm${Date.now() % 10000}x`, hook: '__jwGame', sizes: [[390, 844]], out: `${OUTDIR}/`, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: async (p, i) => { W[i] = await refusalWatch(p); } });
  try {
    const host = await H.joinAll(3), code = H.code, P = H.pages, U = H.uids;
    const rates = [4, 6, 4], C = [];
    for (let i = 0; i < 3; i++) C[i] = await cpu(P[i], rates[i]);
    ok(await H.startGame(host, 'jaywalk', {}) !== false, `M — ALICE starts JAYWALK for three (CPU ${rates.join(' · ')}×)`);
    const go = await until(async () => { const s = await Promise.all(P.map(st)); return s.every(x => x && x.mode === 'run' && x.proven) ? s : null; }, 60_000, 300);
    ok(!!go, 'M — 3 · 2 · 1 · GO on all three: every run on its proof node');
    if (!go) return;
    const m = go[0].m;
    await Promise.all(P.map(botOn));
    await sleep(40_000);
    // BOB's phone LOCKED 60 s mid-run — the others play on; the host's podium waits for nobody wrongly
    const lk = lockFor(P[1], 60_000, 'M — BOB');
    const early = await until(async () => { const g = await dbGet(`rooms/${code}/game`); return g && g.phase === 'final' ? g : null; }, 30_000, 500);
    ok(!early, 'M — the podium never came while ALICE + CHARLIE were still in (THE REPLAY says their runs go on)');
    await lk;
    await sleep(30_000);
    await Promise.all(P.map(botOff));
    const fin = await until(async () => { const g = await dbGet(`rooms/${code}/game`); return g && g.matchId === m && g.phase === 'final' ? g : null; }, 120_000, 500);
    ok(!!fin, 'M — let go → the last out → the podium');
    await until(async () => { const t = await dbGet(`rooms/${code}/jw/${m}`); return t && U.every(u => t[u] && t[u].e) ? t : null; }, 60_000, 500);
    await sleep(3000);
    const tree = await dbGet(`rooms/${code}/jw/${m}`), g = await dbGet(`rooms/${code}/game`), srv = jaywalkMatch({ code, matchId: m, uids: U, nodes: tree }).game;
    const mine = await Promise.all(P.map(st));
    for (let i = 0; i < 3; i++) {
      const u = U[i], s = srv.results[u], pod = g.results && g.results[u], name = ['ALICE', 'BOB', 'CHARLIE'][i];
      ok(!!s && !s.bad && !!pod && pod.l === s.l && mine[i] && mine[i].best === s.l, `M — ${name} (${rates[i]}×${i === 1 ? ', locked 60 s' : ''}) REPLAY = LIVE: the server's ${s && s.l}${s && s.bad ? ` BAD ${s.bad}` : ''}${s && s.cut ? ' CUT' : ''} = the podium's ${pod && pod.l} = the phone's own ${mine[i] && mine[i].best}`);
      clockCheck(`M — ${name} THE CHUNK CLOCK`, tree[u], ALLOW_ROOM, W[i].on(CHUNK_PATH));
    }
    ok(!!(await counted(code, m)), `M — COUNTED (results/${code}_${m} done)`);
    const pe = H.errors.filter(e => !/^check failed/.test(e));
    ok(!pe.length, `M — no page errors${pe.length ? ` — ${pe.slice(0, 3).join(' | ')}` : ''}`);
  } catch (e) { ok(false, `M FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

// ============================================================================================================================ DAILY
async function partDaily() {
  const H = await createHarness({ name: 'jwc-daily', slot: 'jwcd', sizes: [[390, 844]], out: `${OUTDIR}/`, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'] });
  const day = streakDay(Date.now()), was = await dbGet('progress/dlive/jaywalk');   // (put back as it was at the end — another run may lean on it)
  try {
    const ctx = await H.browser.createBrowserContext(), page = await ctx.newPage(), slot = `jd${Date.now() % 10000}`;
    page.on('pageerror', e => H.errors.push(`pageerror: ${e.message}`));
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await page.goto(guardUrl(`${DAILY_BASE}/?emu&slot=${slot}`, 'e2e-jaywalk-clock'));
    await page.evaluate((s, n) => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'orange', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot, 'JWCLOCK');
    await page.reload();
    await until(() => J(page, `!document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem('na:${slot}:me') || 'null') || {}).pid`), 45000, 300);
    if (!(await dailyTestMode(page))) { ok(false, `D FATAL ${DAILY_MODE_FIX}`); return; }
    const pid = await page.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot), uid = await page.evaluate(() => window.__arcade.state.uid);
    const watch = await refusalWatch(page);
    await dbPut('progress/dlive/jaywalk', { from: day, at: Date.now(), by: 'e2e-jaywalk-clock' });
    await page.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
    const ticket = await until(() => J(page, `!!document.querySelector('.dy-ticket[data-id="jaywalk"] .dy-play')`), 60000, 500);
    ok(!!ticket, 'D — JAYWALK\'s ticket on TODAY');
    const b = await page.$('.dy-ticket[data-id="jaywalk"] .dy-play'); if (b) await b.tap();
    await until(() => J(page, '!!window.__jwGame && (window.__jwGame.state().waiting || window.__jwGame.state().mode === \'run\')'), 30000, 300);
    const C = await cpu(page, 6);
    await tapStart(page);
    const on = await until(async () => { const s = await st(page); return s && s.mode === 'run' && s.proven && s.t > 2 ? s : null; }, 30000, 300);
    ok(!!on, 'D — a try at 6× CPU on its proof node');
    if (!on) return;
    await botOn(page);
    const rec0 = await dbGet(`dly/jaywalk/${day}/p/${pid}`), ti = rec0 && rec0.n ? rec0.n - 1 : 0, path = `dly/jaywalk/${day}/w/${uid}/${ti}`;
    const far = await until(async () => { const s = await st(page), n = Object.keys((await dbGet(`${path}/c`, '&shallow=true')) || {}).length; return s && s.mode !== 'run' ? `out at ${n}` : n >= 110 ? `${n} chunks` : null; }, 5 * 60_000, 2000);
    note(`D — ${far || 'the time box'} — ${JSON.stringify(await st(page))}`);
    await botOff(page);
    const end = await until(async () => { const s = await st(page); return s && s.mode !== 'run' ? s : null; }, 90_000, 500);
    const t = await until(async () => { const r = await dbGet(`dly/jaywalk/${day}/p/${pid}`); return r && r.t && r.t[ti] && r.t[ti].e ? r.t[ti] : null; }, 60_000, 500);
    await sleep(1500);
    const node = await dbGet(path), lens = Object.values((node && node.c) || {}).map(c => c.s.length);
    ok(!!t && !t.bad && !!end && t.l === end.best, `D — REPLAY = LIVE: the server closed the try at ${t && t.l} lanes${t && t.bad ? ` BAD ${t.bad}` : ''} = the phone's own ${end && end.best} (${t && t.why})`);
    ok(lens.length <= DAILY_CHUNKS && Math.max(...lens) <= DAILY_CHUNK_MAX, `D — THE WRITE BOUND: ${lens.length} chunks (≤ ${DAILY_CHUNKS}) · the biggest ${Math.max(...lens)} characters (≤ ${DAILY_CHUNK_MAX})`);
    const mine = watch.all.filter(x => x.path.replace(/^\//, '').startsWith(path));
    clockCheck('D — THE CHUNK CLOCK', node, ALLOW_DAILY, mine);
    const onNode = node && node.c ? (logFromChunks(node.c) || []).length : 0;
    ok(end && onNode === end.hops, `D — every hop the phone logged is on the node (${onNode} of ${end && end.hops})`);
    await C.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => {});
    const pe = H.errors.filter(e => !/^check failed/.test(e));
    ok(!pe.length, `D — no page errors${pe.length ? ` — ${pe.slice(0, 3).join(' | ')}` : ''}`);
  } catch (e) { ok(false, `D FATAL ${e.stack || e.message}`); } finally { await (was ? dbPut('progress/dlive/jaywalk', was) : fetch(`${DB}/progress/dlive/jaywalk.json?${NS}`, { method: 'DELETE', headers: AUTH })).catch(() => {}); await H.browser.close().catch(() => {}); }
}

await dbPut('testJwAntiCheat', false);   // (the planner is a course-reading script — THE HOLD + THE COPYCAT off on the emulators, as the other JAYWALK E2Es)
try {
  if (ONLY === 'solo') await partSolo();
  else if (ONLY === 'match') await partMatch();
  else if (ONLY === 'daily') await partDaily();
  else throw new Error(`--only=${ONLY}?`);
} finally {
  await fetch(`${DB}/testJwAntiCheat.json?${NS}`, { method: 'DELETE', headers: AUTH }).catch(() => {});
  const pass = BOOK.checks.filter(c => c.ok).length;
  writeFileSync(`${OUTDIR}/${ONLY}.json`, JSON.stringify(BOOK, null, 1));
  console.log(`\n${ONLY}: ${pass} / ${BOOK.checks.length} checks passed`);
  process.exit(pass === BOOK.checks.length && BOOK.checks.length ? 0 : 1);
}
