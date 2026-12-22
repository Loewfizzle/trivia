// JAYWALK — THE WAKE WITHOUT FRAMES (JAYWALK's LEFTOVERS, Dec 21 2026 — docs/games/passes/jaywalk-leftovers.md): a page ON SCREEN whose browser draws NO
// frame (kit/frames.mjs — a Chromebook after its lid opened, an iPhone on an unlock) still plays its run by the clock — on the LOCAL EMULATORS +
// scripts/serve.mjs --emu, NEVER THE LIVE SITE. Before the pass only the frame loop stepped a run: with no frame it never moved, never ended, never wrote its end.
//   solo   a solo run: frames come = the timer never steps it · held = it goes on, a TAP lands, the blackout takes the kid, its end is written, the podium comes,
//          the result counts ONCE · left = no timer of the run stays
//   match  M1 a GUEST's frames held: his run ends by itself, the room reaches the podium, the server's replay = the podium = his phone, counted ONCE
//          M2 (a second room) the HOST's AND the guest's held: the same
//   daily  a try (a DAILY_TEST=1 DAILY_TEST_PAIR=off server): held, it ends, the server closes it at the phone's lanes, the end card is up once a frame comes
//   node tests/integration/e2e-jaywalk-frames.mjs "<chromium>" [outDir] [--only=solo,match,daily]   (E2E_BASE)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
const { createHarness } = await import('./kit/harness.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { holdFrames, framesQueued } = await import('./kit/frames.mjs');
const { hopsThenStand } = await import('./kit/jaywalk-stand.mjs');
const { dailyTestMode, DAILY_MODE_FIX } = await import('./kit/daily-mode.mjs');
const { planned } = await import('./kit/planned.mjs');
const { verifyNode, jaywalkMatch, setAntiCheat } = await import('../../api/_lib/jaywalk.js');
const { streakDay } = await import('../../js/core/streak.js');
setAntiCheat(false);

const argv = process.argv.slice(2);
const OUTDIR = argv.slice(1).find(a => !a.startsWith('--')) || './shots-jaywalk-frames';
const ALL = ['solo', 'match', 'daily'];
const ONLY = ((argv.find(a => a.startsWith('--only=')) || '').slice(7) || ALL.join(',')).split(',').filter(Boolean);
guardUrl(process.env.E2E_BASE || 'http://localhost:5173', 'e2e-jaywalk-frames.mjs');
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };
await dbPut('testJwAntiCheat', false);

const BOOK = [];
planned('e2e-jaywalk-frames', 46, () => BOOK.length, { part: ONLY.join() !== ALL.join() });
const T0 = Date.now();
const ok = (c, what) => { BOOK.push({ what, ok: !!c }); console.log(`[${((Date.now() - T0) / 1000).toFixed(1)}s]`, c ? 'OK  ' : 'FAIL', what); return !!c; };
const st = p => p.evaluate("(() => { const G = window.__jwGame; if (!G) return null; const s = G.state(); return { m: s.matchId, mode: s.mode, waiting: s.waiting, proven: s.proven, best: s.best, hops: s.hops, t: s.t, over: s.over, wakes: s.wakes || 0, final: s.final, cause: s.cause }; })()");
/** (the run's own timer, counted from outside: every 125 ms interval this page has on) */
const watchTimers = p => p.evaluateOnNewDocument(() => { const on = window.__iv125 = new Set(), S = window.setInterval, C = window.clearInterval; window.setInterval = (f, ms, ...a) => { const id = S(f, ms, ...a); if (ms === 125) on.add(id); return id; }; window.clearInterval = id => { on.delete(id); return C(id); }; });
const timers = p => p.evaluate('window.__iv125.size');
const stageAt = p => p.evaluate("(() => { const e = document.querySelector('.jw-game .jw-play') || document.querySelector('.jw-game canvas.jw-canvas'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.6]; })()");
async function tapStart(p) {
  await until(() => p.evaluate("!!window.__jwGame && (window.__jwGame.state().waiting || window.__jwGame.state().mode === 'run')"), 60000);
  for (let k = 0; k < 6 && (await st(p)).waiting; k++) { await p.touchscreen.tap(...await stageAt(p)); await sleep(600); }
  return until(async () => { const s = await st(p); return s && s.mode === 'run' && s.proven && s.t > 0 ? s : null; }, 60000);
}
const playsOf = async uid => { const pid = await dbGet(`uids/${uid}`), g = pid && await dbGet(`pstats/${pid}/g/jaywalk`); return (g && g.p) || 0; };
const counted = (code, m) => until(async () => { const r = await dbGet(`results/${code}_${m}`); return r && r.st === 'done' ? r : null; }, 40000, 300);
const finalOf = (code, m, ms) => until(async () => { const g = await dbGet(`rooms/${code}/game`); return g && g.matchId === m && g.phase === 'final' ? g : null; }, ms, 250);
const harness = name => createHarness({ name, slot: `${name}${Date.now() % 10000}x`, hook: '__jwGame', sizes: [[390, 844]], out: OUTDIR, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: watchTimers });
/** held: the run's step with no frame — ticks on by the clock (1.5 s, room for the host's and this script's own turns) */
async function heldGoesOn(p, who) {
  await holdFrames(p, true);
  const a = await st(p), ta = Date.now();
  await sleep(1500);
  const b = await st(p), ticks = Math.round((Date.now() - ta) * 60 / 1000), q = await framesQueued(p);
  ok(!a.over && q >= 1 && (b.over || b.t - a.t >= ticks - 45), `${who}: ON SCREEN with NO frame drawn (${q} asked for, none ran) the run goes on by the clock (tick ${a.t} → ${b.t}, ~${ticks} on the clock)`);
}
/** … to its own end, still with no frame: the kid stands still, the blackout (or the traffic) takes them; the end is on the proof node */
async function heldEnds(p, path, who) {
  const s = await until(async () => { const x = await st(p); return x.over ? x : null; }, 75000);
  const e = await until(async () => (await dbGet(`${path}/e`)) || null, 20000);
  const q = await framesQueued(p);
  ok(!!s && q >= 1, `${who}: the run ENDS with no frame (${s ? `lane ${s.best}, tick ${s.t}` : JSON.stringify(await st(p))})`);
  ok(!!e && !!s && e.l === s.best && e.w === s.cause, `${who}: its end is WRITTEN (${JSON.stringify(e)})`);
  return s;
}
/** THE SHARE IMAGE's moment passed with no frame to draw it → no picture is kept (the card goes without, as after a refresh) — never a later frame's: a rival's, a resting scene's */
const noShot = async (p, m, who) => { await sleep(700); const k = await p.evaluate(id => import('/js/games/jaywalk/shot.js').then(S => { const h = S.shotFor(id); return h ? `kept, ${h.lanes} lanes` : ''; }), m); ok(k === '', `${who}: the share picture's moment was missed — no wrong picture kept (${k || 'none'})`); };
const clean = (H, who) => { const E = H.errors.filter(x => !/^check failed/.test(x)); ok(!E.length, `${who}: no page errors${E.length ? ` — ${E.slice(0, 3).join(' | ')}` : ''}`); };

async function solo() {
  const H = await harness('jwfs');
  try {
    const p = await H.joinAll(1), code = H.code, uid = H.uids[0], plays0 = await playsOf(uid);
    ok(await H.startGame(p, 'jaywalk', {}) !== false && !!(await tapStart(p)), 'SOLO: a run on its proof node');
    const w0 = (await st(p)).wakes; await hopsThenStand(p);
    const a = await st(p);
    ok(!a.over && a.hops > 0 && a.wakes - w0 <= 1, `SOLO: frames come — the timer never steps the run (${a.hops} hops, tick ${a.t}; its steps ${w0} → ${a.wakes})`);
    const path = `rooms/${code}/jw/${a.m}/${uid}`;
    await heldGoesOn(p, 'SOLO');
    // (a tap with no frame: the hop lands on its own tick and moves the kid — or is asked against a wall: any of three directions counts)
    const h0 = (await st(p)).hops, at = await stageAt(p);
    for (let i = 0; i < 4 && (await st(p)).hops === h0 && !(await st(p)).over; i++) { await p.touchscreen.tap(...at); await sleep(350); }
    const h1 = await st(p);
    ok(h1.hops > h0, `SOLO: a TAP lands with no frame (${h0} → ${h1.hops} hops)`);
    const end = await heldEnds(p, path, 'SOLO');
    const g = await finalOf(code, a.m, 30000);
    ok(!!g && !!end && g.results[uid].l === end.best, `SOLO: the podium comes, still with no frame (${g ? `${g.results[uid].l} lanes` : 'never'})`);
    const v = verifyNode({ code, matchId: a.m, node: await dbGet(path) });
    ok(v.ok && !v.cut && !!end && v.result.lanes === end.best, `SOLO: REPLAY = LIVE — the server's judge ${v.ok ? `${v.result.lanes} lanes${v.cut ? ' CUT' : ''}` : v.why} = the phone's ${end && end.best}`);
    await sleep(1500); await holdFrames(p, false);
    ok(!!(await until(() => p.evaluate("!!document.querySelector('.jw-final .jw-fin-cause')"), 15000)), 'SOLO: the frames are back → the end screen is up');
    await noShot(p, a.m, 'SOLO');
    ok(!!(await counted(code, a.m)), 'SOLO: the result is COUNTED');
    await sleep(2500);
    ok(await playsOf(uid) === plays0 + 1, `SOLO: … ONCE (plays ${plays0} → ${await playsOf(uid)})`);
    const on = await timers(p);
    await H.backToLobby(p); await until(() => p.evaluate('!window.__jwGame'), 15000); await sleep(400);
    ok(on >= 1 && await timers(p) === on - 1, `SOLO: left → the run's timer is gone (125 ms timers ${on} → ${await timers(p)})`);
    clean(H, 'SOLO');
  } catch (e) { ok(false, `SOLO FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

/** M1 the guest's frames held · M2 the host's + the guest's — each in its own fresh room (the server pays two matches of one player only some way apart) */
async function match() { await room2('M1', [1]); await room2('M2', [0, 1]); }
async function room2(who, held) {
  const H = await harness(`jwf${who.toLowerCase()}`);
  try {
    const host = await H.joinAll(2), code = H.code, P = H.pages, U = H.uids;
    ok(await H.startGame(host, 'jaywalk', {}) !== false, `${who}: the match starts`);
    const go = await until(async () => { const s = await Promise.all(P.map(st)); return s.every(x => x && x.mode === 'run' && x.proven && x.t > 60) && s[0].m === s[1].m ? s : null; }, 90000);
    if (!ok(!!go, `${who}: both runs are on`)) return;
    const m = go[0].m, plays0 = await Promise.all(U.map(playsOf));
    await Promise.all(P.map(p => hopsThenStand(p)));
    await Promise.all(held.map(i => heldGoesOn(P[i], `${who} ${i ? 'the guest' : 'the host'}`)));
    const ends = [];
    for (const i of held) ends[i] = await heldEnds(P[i], `rooms/${code}/jw/${m}/${U[i]}`, `${who} ${i ? 'the guest' : 'the host'}`);
    const g = await finalOf(code, m, 45000);
    ok(!!g, `${who}: the room reaches the podium, the frames still held`);
    await sleep(1500);
    const tree = await dbGet(`rooms/${code}/jw/${m}`), srv = jaywalkMatch({ code, matchId: m, uids: U, nodes: tree }).game;
    ok(!!g && held.every(i => ends[i] && g.results[U[i]].l === ends[i].best && !!srv && srv.results[U[i]].l === ends[i].best && !srv.results[U[i]].bad && !srv.results[U[i]].cut),
      `${who}: the podium = the server's replay = the phone (${held.map(i => `${g && g.results[U[i]] && g.results[U[i]].l} / ${srv && srv.results[U[i]].l} / ${ends[i] && ends[i].best}`).join(' · ')})`);
    for (const i of held) await holdFrames(P[i], false);
    ok((await Promise.all(P.map(p => until(() => p.evaluate("!!document.querySelector('.jw-final .winner-name')"), 20000)))).every(Boolean), `${who}: the frames are back → the podium on both screens`);
    for (const i of held) await noShot(P[i], m, `${who} ${i ? 'the guest' : 'the host'}`);
    const r = await counted(code, m); await sleep(2500);
    const plays = await Promise.all(U.map(playsOf));
    ok(!!r && plays.every((n, i) => n === plays0[i] + 1), `${who}: COUNTED, once each (plays ${plays0.join(' / ')} → ${plays.join(' / ')})`);
    clean(H, who);
  } catch (e) { ok(false, `${who} FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}

async function daily() {
  const H = await harness('jwfd'), slot = `jwfd${Date.now() % 10000}`;
  const { ref, val } = await import('../../api/_lib/fb.js');
  try {
    const ctx = await H.browser.createBrowserContext(), p = await (await import('./kit/notice-seen.mjs')).noticeSeen(await ctx.newPage());
    await watchTimers(p);
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await p.goto(guardUrl(`${H.BASE}/?emu&slot=${slot}`, 'e2e-jaywalk-frames'));
    await p.evaluate(s => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'NOFRAME', color: 'orange', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot);
    await p.reload();
    await p.waitForFunction(`!document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem('na:${slot}:me') || 'null') || {}).pid`, { timeout: 45000, polling: 100 });
    if (!(await dailyTestMode(p))) { ok(false, `DAILY: ${DAILY_MODE_FIX}`); return; }
    const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot), day = streakDay(Date.now());
    await ref(`ppriv/${pid}/at`).set(Date.now() - 8 * 864e5);
    await ref('progress/dlive/jaywalk').set({ from: day, at: Date.now(), by: 'e2e-jaywalk-frames' });
    await until(async () => ((await p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'today' })))).dailies || []).some(d => d.id === 'jaywalk'), 45000, 1000);
    await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
    await p.waitForFunction('!!document.querySelector(\'.dy-ticket[data-id="jaywalk"] .dy-play\')', { timeout: 30000, polling: 100 });
    await (await p.$('.dy-ticket[data-id="jaywalk"] .dy-play')).tap();
    ok(!!(await tapStart(p)), 'DAILY: a try on its proof node');
    await hopsThenStand(p);
    const rec = await val(`dly/jaywalk/${day}/p/${pid}`), i = Object.keys(rec.t).map(Number).sort((a, b) => b - a)[0];
    await heldGoesOn(p, 'DAILY');
    const s = await until(async () => { const x = await st(p); return x && x.over ? x : null; }, 75000);
    ok(!!s && await framesQueued(p) >= 1, `DAILY: the try ENDS with no frame (${s ? `lane ${s.best}, tick ${s.t}` : JSON.stringify(await st(p))})`);
    const t = await until(async () => { const r = await val(`dly/jaywalk/${day}/p/${pid}/t/${i}`); return r && r.e ? r : null; }, 20000, 300);
    ok(!!t && !!s && t.l === s.best && t.why === 'fin', `DAILY: the server closed it, still with no frame, by the phone's own FINISH (${t ? `${t.l} lanes, why ${t.why}` : 'never'})`);
    await holdFrames(p, false);
    ok(!!(await until(() => p.evaluate("/LANE/.test((document.querySelector('.dy-jw-big') || {}).textContent || '')"), 20000)), 'DAILY: the end card');
    const E = H.errors.filter(x => !/^check failed/.test(x));
    ok(!E.length, `DAILY: no page errors${E.length ? ` — ${E.slice(0, 3).join(' | ')}` : ''}`);
  } catch (e) { ok(false, `DAILY FATAL ${e.stack || e.message}`); } finally { await ref('progress/dlive/jaywalk').remove().catch(() => {}); await H.browser.close().catch(() => {}); }
}

const RUN = { solo, match, daily };
for (const k of ONLY) await RUN[k]();
const bad = BOOK.filter(x => !x.ok);
for (const x of bad) console.log(`FAIL ${x.what}`);
console.log(`e2e-jaywalk-frames: ${BOOK.length - bad.length}/${BOOK.length} checks`);
process.exit(bad.length ? 1 : 0);
