// SIDEWAYS — THE WAKE WITHOUT FRAMES (ROOMS & MATCHES — BUG HUNT, Dec 22 2026 — docs/games/passes/rooms-bug-hunt.md; JAYWALK's: e2e-jaywalk-frames.mjs): a page ON
// SCREEN whose browser draws NO frame (kit/frames.mjs — a Chromebook after its lid opened, an iPhone on an unlock) still drives its run by the clock — on the
// LOCAL EMULATORS + scripts/serve.mjs --emu, NEVER THE LIVE SITE. Before the pass only the frame loop stepped a run: with no frame it never moved, ended or wrote.
//   thumb  a solo run by a REAL THUMB: held, a press lands on its own tick, the run ends, is written, the server's replay = the phone, the podium, reported
//   solo   a solo run by the test hand: frames come = the timer never steps it · held = it goes on, the page hidden + back = its 3 · 2 · 1 runs, it ends · left = no timer stays
//   match  M1 a GUEST's frames held · M2 the HOST's AND the guest's: the runs end, the room reaches the podium, the replay = the podium = the phones, counted ONCE
//   podium THE EMPTY PODIUM: a phone that waited on a live run with NO copy of the match shows the host's podium, like everyone else
//   daily  a try (a DAILY_TEST=1 DAILY_TEST_OFF=sideways server): held, it ends, the server closes it at the phone's corners
//   node tests/integration/e2e-sideways-frames.mjs "<chromium>" [outDir] [--only=thumb,solo,match,podium,daily]   (E2E_BASE)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';
const { createHarness } = await import('./kit/harness.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { holdFrames, framesQueued } = await import('./kit/frames.mjs');
const { planned } = await import('./kit/planned.mjs');
const { verifyRun, sidewaysMatch } = await import('../../api/_lib/sideways.js');
const { logFromChunks } = await import('../../js/games/sideways/proof.js');
const { streakDay } = await import('../../js/core/streak.js');

const argv = process.argv.slice(2);
const OUTDIR = argv.slice(1).find(a => !a.startsWith('--')) || './shots-sideways-frames';
const ALL = ['thumb', 'solo', 'match', 'podium', 'daily'];
const ONLY = ((argv.find(a => a.startsWith('--only=')) || '').slice(7) || ALL.join(',')).split(',').filter(Boolean);
guardUrl(process.env.E2E_BASE || 'http://localhost:5173', 'e2e-sideways-frames.mjs');
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };

const BOOK = [];
planned('e2e-sideways-frames', 53, () => BOOK.length, { part: ONLY.join() !== ALL.join() });
const T0 = Date.now();
const ok = (c, what) => { BOOK.push({ what, ok: !!c }); console.log(`[${((Date.now() - T0) / 1000).toFixed(1)}s]`, c ? 'OK  ' : 'FAIL', what); return !!c; };
const st = p => p.evaluate("(() => { const G = window.__swGame, S = window.__swStage; if (!G || !S || !G.stage) return null; const s = G.state(), R = S.run(), K = R.car; return { m: s.matchId, st: S.state(), proven: s.proven, wrote: s.wroteE, final: s.final, t: K.t, c: K.corners, n: R.n, inp: K.inp, over: K.st !== 0, wakes: S.wakes ? S.wakes() : 0, res: S.result() ? { c: S.result().corners, t: S.result().end, w: S.result().cause } : null }; })()");
/** (the run's own timer, counted from outside: every 125 ms interval this page has on) */
const watchTimers = p => p.evaluateOnNewDocument(() => { const on = window.__iv125 = new Set(), S = window.setInterval, C = window.clearInterval; window.setInterval = (f, ms, ...a) => { const id = S(f, ms, ...a); if (ms === 125) on.add(id); return id; }; window.clearInterval = id => { on.delete(id); return C(id); }; });
const timers = p => p.evaluate('window.__iv125.size');
const setBot = (p, sk) => p.evaluate(v => { const u = new URL(location.href); if (v) u.searchParams.set('swbot', v); else u.searchParams.delete('swbot'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }, sk);
const playsOf = async uid => { const pid = await dbGet(`uids/${uid}`), g = pid && await dbGet(`pstats/${pid}/g/sideways`); return (g && g.p) || 0; };
const counted = (code, m) => until(async () => { const r = await dbGet(`results/${code}_${m}`); return r && r.st === 'done' ? r : null; }, 40000, 300);
const finalOf = (code, m, ms) => until(async () => { const g = await dbGet(`rooms/${code}/game`); return g && g.matchId === m && g.phase === 'final' ? g : null; }, ms, 250);
const harness = name => createHarness({ name, slot: `${name}${Date.now() % 10000}x`, hook: '__swGame', sizes: [[390, 844]], out: OUTDIR, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: watchTimers });
const driving = (p, from = 60) => until(async () => { const s = await st(p); return s && s.st === 'run' && s.proven && !s.over && s.t > from ? s : null; }, 90000, 60);
const vis = (p, hidden) => p.evaluate(h => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
/** held: the run's step with no frame — ticks on by the clock (1.5 s, room for the host's and this script's own turns) */
async function heldGoesOn(p, who) {
  await holdFrames(p, true);
  const a = await st(p), ta = Date.now();
  await sleep(1500);
  const b = await st(p), ticks = Math.round((Date.now() - ta) * 60 / 1000), q = await framesQueued(p);
  ok(!a.over && q >= 1 && (b.over || b.t - a.t >= ticks - 45), `${who}: ON SCREEN with NO frame drawn (${q} asked for, none ran) the run goes on by the clock (tick ${a.t} → ${b.t}, ~${ticks} on the clock)`);
}
/** … to its own end, still with no frame, the end on the proof node */
async function heldEnds(p, path, who) {
  const s = await until(async () => { const x = await st(p); return x && x.res ? x : null; }, 150000, 250);
  const e = await until(async () => (await dbGet(`${path}/e`)) || null, 20000);
  ok(!!s && await framesQueued(p) >= 1, `${who}: the run ENDS with no frame (${s ? `${s.res.c} corners, tick ${s.res.t}, ${s.res.w}` : JSON.stringify(await st(p))})`);
  ok(!!e && !!s && e.c === s.res.c && e.w === s.res.w, `${who}: its end is WRITTEN (${JSON.stringify(e)})`);
  return s;
}
const clean = (H, who) => { const E = H.errors.filter(x => !/^check failed/.test(x)); ok(!E.length, `${who}: no page errors${E.length ? ` — ${E.slice(0, 3).join(' | ')}` : ''}`); };
const judged = async (code, m, path) => { const v = verifyRun({ code, matchId: m, node: await dbGet(path) }); return v; };

/** the seed's own road decides how long a car nobody steers lasts: the thumb is pressed as soon as the frames are held */
async function thumb() {
  const H = await harness('swft');
  try {
    const p = await H.joinAll(1), code = H.code, uid = H.uids[0];
    ok(await H.startGame(p, 'sideways', {}) !== false && !!(await until(async () => (await st(p)).st === 'ready', 90000)), 'THUMB: the start line');
    // (a fresh phone's NEW ON THE ROAD sheet: GOT IT — then the tap that starts a solo run)
    if (await until(() => p.evaluate("!!document.querySelector('.sh.is-in')"), 6000)) { await sleep(600); await p.evaluate("[...document.querySelectorAll('.sh.is-in button')].find(b => /GOT IT/.test(b.textContent)).click()"); await until(() => p.evaluate("!document.querySelector('.sh.is-in')"), 5000); await sleep(500); }
    await p.touchscreen.tap(195, 600);
    const s0 = await driving(p, 0);
    if (!ok(!!s0, `THUMB: a run on its proof node${s0 ? '' : ` (${JSON.stringify(await st(p))})`}`)) { await H.shot(p, 'thumb-never'); return; }
    await holdFrames(p, true);
    await sleep(320);   // (two turns of the timer: the page has no frames)
    // (the clock's own tick at the press: the server's time since THE GO + its 0.6 s lead)
    await p.evaluate(() => import('/js/firebase.js').then(F => { const go = window.__swGame.state().go; window.__press = null; window.addEventListener('pointerdown', () => { window.__press = Math.floor((F.serverNow() - go - 600) * 60 / 1000); }, { once: true, capture: true }); }));
    await p.touchscreen.touchStart(80, 600); await sleep(500); await p.touchscreen.touchEnd();
    const at = await p.evaluate('window.__press');
    const path = `rooms/${code}/sw/${s0.m}/${uid}`;
    const s = await heldEnds(p, path, 'THUMB');
    const ev = (logFromChunks((await dbGet(path)).c) || { log: [] }).log, hit = ev.find(x => x.i !== 0), tickOf = x => x.t;
    ok(!!hit && Math.abs(tickOf(hit) - at) <= 5, `THUMB: a press with no frame lands on its own tick (pressed at tick ${at}, steered at ${hit && tickOf(hit)})`);
    const g = await finalOf(code, s0.m, 30000);
    ok(!!g && !!s && g.results[uid].c === s.res.c, `THUMB: the podium comes, still with no frame (${g ? `${g.results[uid].c} corners` : 'never'})`);
    const v = await judged(code, s0.m, path);
    ok(v.ok && !v.cut && !!s && v.corners === s.res.c && v.outTick === s.res.t, `THUMB: REPLAY = LIVE — the server's judge ${v.ok ? `${v.corners} corners at ${v.outTick}${v.cut ? ' CUT' : ''}` : v.why} = the phone's`);
    await holdFrames(p, false);
    ok(!!(await until(() => p.evaluate("!!document.querySelector('.sw-final .final')"), 15000)), 'THUMB: the frames are back → the end screen is up');
    ok(!!(await counted(code, s0.m)), 'THUMB: the result is REPORTED');   // (a crash in the first seconds is no counted play: the matches below count theirs)
    clean(H, 'THUMB');
  } catch (e) { ok(false, `THUMB FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

async function solo() {
  const H = await harness('swfs');
  try {
    const p = await H.joinAll(1), code = H.code, uid = H.uids[0];
    await setBot(p, 'great');
    ok(await H.startGame(p, 'sideways', {}) !== false && !!(await driving(p, 0)), 'SOLO: a run on its proof node');
    const w0 = (await st(p)).wakes; await sleep(2000);
    const a = await st(p);
    ok(a.t > 60 && a.wakes - w0 <= 1, `SOLO: frames come — the timer never steps the run (tick ${a.t}; its steps ${w0} → ${a.wakes})`);
    await heldGoesOn(p, 'SOLO');
    // THE HOLD with no frame: hidden → PAUSED; back → its 3 · 2 · 1 counts down and the run goes on from the pause's tick
    await vis(p, true); await sleep(1500);
    const h = await st(p); await vis(p, false);
    ok(h.st === 'held' || h.over, `SOLO: hidden = PAUSED (${h.st}, tick ${h.t})`);
    const back = await until(async () => { const s = await st(p); return s.over || (s.st === 'run' && s.t > h.t) ? s : null; }, 15000);
    ok(!!back && await framesQueued(p) >= 1, `SOLO: back with no frame → the 3 · 2 · 1 runs, the run goes on (tick ${h.t} → ${back && back.t})`);
    const path = `rooms/${code}/sw/${a.m}/${uid}`, s = await heldEnds(p, path, 'SOLO'), v = await judged(code, a.m, path);
    ok(v.ok && !v.cut && !!s && v.corners === s.res.c, `SOLO: REPLAY = LIVE (${v.ok ? v.corners : v.why} = ${s && s.res.c})`);
    ok(!!(await finalOf(code, a.m, 30000)), 'SOLO: the podium comes'); await holdFrames(p, false); await sleep(600);
    const on = await timers(p);
    await H.backToLobby(p); await until(() => p.evaluate("!document.querySelector('.sw-game')"), 15000); await sleep(400);
    ok(on >= 1 && await timers(p) === on - 1, `SOLO: left → the run's timer is gone (125 ms timers ${on} → ${await timers(p)})`);
    clean(H, 'SOLO');
  } catch (e) { ok(false, `SOLO FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

/** M1 the guest's frames held · M2 the host's + the guest's — each in its own fresh room */
async function match() { await room2('M1', [1]); await room2('M2', [0, 1]); }
async function room2(who, held) {
  const H = await harness(`swf${who.toLowerCase()}`);
  try {
    const host = await H.joinAll(2), code = H.code, P = H.pages, U = H.uids;
    await Promise.all(P.map(p => setBot(p, 'decent')));
    ok(await H.startGame(host, 'sideways', {}) !== false, `${who}: the match starts`);
    const go = await until(async () => { const s = await Promise.all(P.map(st)); return s.every(x => x && x.st === 'run' && x.proven && x.t > 30) && s[0].m === s[1].m ? s : null; }, 90000, 60);
    if (!ok(!!go, `${who}: both runs are on`)) return;
    const m = go[0].m, plays0 = await Promise.all(U.map(playsOf));
    await Promise.all(held.map(i => heldGoesOn(P[i], `${who} ${i ? 'the guest' : 'the host'}`)));
    const ends = [];
    await Promise.all(held.map(async i => { ends[i] = await heldEnds(P[i], `rooms/${code}/sw/${m}/${U[i]}`, `${who} ${i ? 'the guest' : 'the host'}`); }));
    const g = await finalOf(code, m, 150000);
    ok(!!g, `${who}: the room reaches the podium, the frames still held`);
    await sleep(1500);
    const srv = sidewaysMatch({ code, matchId: m, uids: U, nodes: await dbGet(`rooms/${code}/sw/${m}`) }).game;
    ok(!!g && !!srv && held.every(i => ends[i] && g.results[U[i]].c === ends[i].res.c && srv.results[U[i]].c === ends[i].res.c && !srv.results[U[i]].bad && !srv.results[U[i]].cut),
      `${who}: the podium = the server's replay = the phone (${held.map(i => `${g && g.results[U[i]] && g.results[U[i]].c} / ${srv && srv.results[U[i]] && srv.results[U[i]].c} / ${ends[i] && ends[i].res.c}`).join(' · ')})`);
    for (const i of held) await holdFrames(P[i], false);
    ok((await Promise.all(P.map(p => until(() => p.evaluate("!!document.querySelector('.sw-final .final')"), 20000)))).every(Boolean), `${who}: the frames are back → the podium on both screens`);
    const r = await counted(code, m); await sleep(2500);
    const plays = await Promise.all(U.map(playsOf));
    ok(!!r && plays.every((n, i) => n === plays0[i] + 1), `${who}: COUNTED, once each (plays ${plays0.join(' / ')} → ${plays.join(' / ')})`);
    clean(H, who);
  } catch (e) { ok(false, `${who} FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

/** THE EMPTY PODIUM: the guest's own end is LATER than the host's podium (lateMine: it re-scores), and its copy of the match has just been emptied */
async function podium() {
  const H = await harness('swfp');
  try {
    const host = await H.joinAll(2), code = H.code, P = H.pages;
    await Promise.all(P.map(p => setBot(p, 'decent')));
    ok(await H.startGame(host, 'sideways', {}) !== false, 'PODIUM: the match starts');
    const m = (await until(async () => { const s = await Promise.all(P.map(st)); return s.every(x => x && x.st === 'run' && x.proven && x.t > 30) ? s : null; }, 90000, 60))[0].m;
    // (the guest's copy: emptied the moment the room's game is final — a listener re-read on a bad line — and its podium's re-score path taken: `endAt` moved before its own end)
    await P[1].evaluate(() => import('/js/store.js').then(S => { const s = S.state; S.subscribe(() => { if (s.game && s.game.phase === 'final' && s.game.results) { if (s.live && s.live.runs && Object.keys(s.live.runs).length) s.live = { runs: {} }; if (!s.game.__late) { Object.defineProperty(s.game, '__late', { value: 1 }); s.game.endAt = s.game.playAt + 1000; } } }); }));
    const g = await finalOf(code, m, 240000);
    ok(!!g && Object.values(g.results).some(r => r.c > 0), `PODIUM: the host's podium (${g && JSON.stringify(Object.values(g.results).map(r => r.c))})`);
    const line = p => until(() => p.evaluate("(() => { const f = document.querySelector('.sw-final .final'); const w = f && (f.querySelector('.winner-name') || f.querySelector('.final-winner')); return w ? w.textContent.trim() : ''; })()"), 30000);
    const L = await Promise.all(P.map(line)); await H.shot(P[1], 'podium-guest');
    ok(!!L[0] && L[0] === L[1], `PODIUM: a phone with NO copy of the match says the same as the host's ("${L[1]}" · "${L[0]}")`);
    clean(H, 'PODIUM');
  } catch (e) { ok(false, `PODIUM FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

async function daily() {
  const H = await harness('swfd'), slot = `swfd${Date.now() % 10000}`;
  const { ref, val } = await import('../../api/_lib/fb.js');
  try {
    const ctx = await H.browser.createBrowserContext(), p = await (await import('./kit/notice-seen.mjs')).noticeSeen(await ctx.newPage());
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'NOFRAME', color: 'orange', avatar: 'bolt' })); } catch { /* fine */ } }, slot);
    await p.goto(guardUrl(`${H.BASE}/?emu&slot=${slot}&swbot=decent`, 'e2e-sideways-frames'));
    await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 60000, polling: 100 }, slot);
    const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot), day = streakDay(Date.now());
    await ref(`ppriv/${pid}/at`).set(Date.now() - 30 * 864e5);
    await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'sideways' } })));
    const D = 'window.__swDailyStage', ds = () => p.evaluate(`(() => { const S = ${D}; if (!S) return null; const K = S.run().car, r = S.result(); return { st: S.state(), t: K.t, over: K.st !== 0, res: r ? { c: r.corners, t: r.end } : null }; })()`);
    if (await until(() => p.evaluate("!!document.querySelector('.dy-sw-how .dy-sw-ok')"), 60000)) await p.tap('.dy-sw-ok');
    const a = await until(async () => { const s = await ds(); return s && s.st === 'run' && s.t > 30 ? s : null; }, 60000, 60);
    if (!ok(!!a, 'DAILY: a try is on (a DAILY_TEST=1 DAILY_TEST_OFF=sideways server)')) return;
    await holdFrames(p, true); const b0 = await ds(); await sleep(1500); const b = await ds();
    ok(b.over || b.t - b0.t >= 45, `DAILY: ON SCREEN with NO frame the run goes on by the clock (tick ${b0.t} → ${b.t})`);
    const s = await until(async () => { const x = await ds(); return x && x.res ? x : null; }, 150000, 250);
    ok(!!s && await framesQueued(p) >= 1, `DAILY: the try ENDS with no frame (${s ? `${s.res.c} corners, tick ${s.res.t}` : JSON.stringify(await ds())})`);
    const t = await until(async () => { const T = await val(`dly/sideways/${day}/p/${pid}/t`); const r = T && Object.values(T).find(x => x && x.e); return r || null; }, 25000, 300);
    ok(!!t && !!s && t.c === s.res.c, `DAILY: the server closed it, still with no frame, at the phone's corners (${JSON.stringify(t)})`);
    await holdFrames(p, false);
    ok(!!(await until(() => p.evaluate("/CORNER/.test((document.querySelector('.dy-run') || {}).textContent || '')"), 20000)), 'DAILY: the end card');
  } catch (e) { ok(false, `DAILY FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

const RUN = { thumb, solo, match, podium, daily };
for (const k of ONLY) await RUN[k]();
const bad = BOOK.filter(x => !x.ok);
for (const x of bad) console.log(`FAIL ${x.what}`);
console.log(`e2e-sideways-frames: ${BOOK.length - bad.length}/${BOOK.length} checks`);
process.exit(bad.length ? 1 : 0);
