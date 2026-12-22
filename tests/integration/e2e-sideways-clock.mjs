// SIDEWAYS — THE LOCKDOWN CHECK (Dec 13): THE CHUNK CLOCK vs SIDEWAYS on REAL PAGES + SIDEWAYS's MEMBER-ONLY ROOMS — on the LOCAL EMULATORS
// with the repo's rules file (= the one Ben publishes), NEVER THE LIVE SITE. Every page has a REFUSAL WATCH (kit/chunk-clock.mjs — the database
// socket's own answers, by CDP: a chunk refused once and got in on a retry leaves no trace on the node, only the socket sees it); every proof
// node is read whole at its end and held against THE CHUNK CLOCK as the rules file writes it (whole? any chunk early? the closest any came?).
//   solo   (PLAY NOW — a room of one; the test ghost `&swbot=`; three phones at once):
//          S1 the ace at 4× CPU — a LONG run (200+ corners, 9 → 10 · 99 → 100 · 999 → 1000) with NO SIGNAL for 20 s mid-run, the backlog after
//          S2 the ace at 6× CPU — a LONG run, a PAUSE mid-run (PAUSED · 3 · 2 · 1)
//          S3 THE THUMB cap's bursts at 6× CPU — the wheel let go, 15 real taps a second (CDP touch) for 0.7 s at a time, the ace between them
//   room   (a room of four, member-only — the join through the server): ALICE hosts · BOB joins by the LINK · CHARLIE types the WORD · DAVE, a
//          friend on a fresh phone, opens the SHARED LINK (read refused before his seat) ·
//          M1 BOB's NO SIGNAL 20 s + CHARLIE's REFRESH mid-match (back in, his run ended from its node) · M2 (REMATCH in place) BOB's LOCKED
//          PHONE (hidden + its JavaScript stopped 25 s) + the HOST's tab CLOSED mid-run (a new host) · M3 (the new host's REMATCH): the three, BOB + CHARLIE
//          dealt in · a STRANGER reads nothing of the room
//   daily  (a DAILY_TEST server — `DAILY_TEST=1 DAILY_TEST_OFF=drop,sideways node scripts/serve.mjs <port> --emu`; `--base http://localhost:<port>`):
//          T1 all 3 pauses (one of 90 s) + NO SIGNAL 20 s · T2 PLAY AGAIN, a pause, then a FRESH PAGE rebuilds the held try · T3 PLAY AGAIN at 4×
//          CPU to the 1001st chunk (999 → 1000)
// A run is ENDED on purpose (the stage's `driver(null)` — the wheel let go: the next bend) — never a wait on a seed's long tail.
//   hold   (THE HOLD + THE CAP, Dec 16 — B3): H1 the ACE as a real page's test ghost → HELD (/admin's row, no board row, BEING CHECKED) ·
//          H2 the GREAT ghost → COUNTED (its board row, never held)
//   node tests/integration/e2e-sideways-clock.mjs "<chromium>" [outDir] --only=solo|room|daily|hold [--base …]
import { planned } from './kit/planned.mjs';
planned('e2e-sideways-clock', 24, () => BOOK.checks.length, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure)
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
const { mkdirSync, writeFileSync } = await import('node:fs');
const { join } = await import('node:path');
const { createHarness, NAMES } = await import('./kit/harness.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { clockOf, nodeReport, refusalWatch, SW_ROOM_RULE, SW_DAILY_RULE } = await import('./kit/chunk-clock.mjs');
const { sidewaysMatch, verifyRun } = await import('../../api/_lib/sideways.js');

const argv = process.argv.slice(2);
const EXE = argv[0];
const ONLY = (argv.find(a => a.startsWith('--only=')) || '--only=solo').slice(7);
const BASE_I = argv.indexOf('--base'), DAILY_BASE = BASE_I < 0 ? 'http://localhost:5181' : argv[BASE_I + 1];
const OUTDIR = (argv[1] && !argv[1].startsWith('--') ? argv[1] : 'C:/Users/benja/Downloads/NEON/sideways-lockdown-check/clock-e2e').replace(/\\/g, '/');
mkdirSync(OUTDIR, { recursive: true });
guardUrl(process.env.E2E_BASE || 'http://localhost:5173', 'e2e-sideways-clock.mjs');
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = (path, q = '') => fetch(`${DB}/${path}.json?${NS}${q}`, { headers: AUTH }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 200) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };
const T_START = Date.now();
const ALLOW_ROOM = clockOf(SW_ROOM_RULE), ALLOW_DAILY = clockOf(SW_DAILY_RULE);
const CHUNK_PATH = /\/(sw\/[^/]+\/[^/]+|sideways\/[^/]+\/w\/[^/]+\/[0-2])\/c\/\d+$/;

// ---- the book
const BOOK = { checks: [], notes: [] };
const stamp = () => `[${((Date.now() - T_START) / 1000).toFixed(1)}s]`;
const ok = (c, what) => { BOOK.checks.push({ what, ok: !!c }); console.log(stamp(), c ? 'OK  ' : 'FAIL', what); return !!c; };
const note = (...a) => { const t = a.join(' '); BOOK.notes.push(t); console.log(stamp(), '    ·', t); };

// ---- the page's own hooks (a local emulator page only)
const SAMPLE = `(() => { const G = window.__swGame, S = window.__swStage; if (!G || !S) return null; const s = G.state(), h = s.hud;
  return { m: s.matchId, adopted: s.adopted, proven: s.proven, stranded: s.stranded, st: S.state(), t: S.run().car.t, c: S.run().car.corners, out: S.run().car.st !== 0, fin: !!document.querySelector('.sw-final .final'), spect: h ? h.spectate : false }; })()`;
const sample = p => p.evaluate(SAMPLE).catch(() => null);
const setSkill = (p, sk) => p.evaluate(v => { const u = new URL(location.href); u.searchParams.set('swbot', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }, sk);
const hideShow = (p, hidden) => p.evaluate(hd => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hd ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => hd }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
const signal = (p, on) => p.evaluate(v => import('/js/firebase.js').then(f => (v ? f.goOnline() : f.goOffline())), on);   // (CDP's offline mode does not cut an open WebSocket — e2e-sideways-match's finding)
const letGo = p => p.evaluate(() => { const S = window.__swStage; if (S && S.driver) S.driver(null); }).catch(() => {});
const wheel = (p, sk) => p.evaluate(v => { const S = window.__swStage; if (S && S.driver) S.driver(v); }, sk).catch(() => {});
const cpu = async (p, rate) => { const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate }); return c; };
const podiumOn = p => p.evaluate("!!(window.__arcade && window.__arcade.state.game && window.__arcade.state.game.phase === 'final' && document.querySelector('.sw-final .final'))").catch(() => false);
const startPlain = async (H, host) => { let r = await H.startGame(host, 'sideways', {}); if (r === false) { await host.evaluate(() => { window.__nsPreview = true; }); await sleep(1200); r = await H.startGame(host, 'sideways', {}); } return r; };
const chunkCount = async path => { const c = await dbGet(`${path}/c`, '&shallow=true'); return c ? Object.keys(c).length : 0; };
/** a node against THE CHUNK CLOCK + the page's refused chunk writes → one check */
function clockCheck(label, node, allow, refusedChunks) {
  const r = nodeReport(node, allow);
  const at = x => { const a = r.ageAt(x); return a == null ? '' : ` ${x - 1}→${x} at ${(a / 1000).toFixed(1)} s`; };
  ok(!!node && r.n > 0 && r.whole && !r.early.length && !refusedChunks.length,
    `${label}: ${r.n} chunks, whole · none early${r.early.length ? ` — EARLY ${JSON.stringify(r.early.slice(0, 3))}` : ''} · refused on the socket ${refusedChunks.length}${refusedChunks.length ? ` ${JSON.stringify(refusedChunks.slice(0, 3))}` : ''} · the closest: index ${r.closest.i}, ${(r.closest.ms / 1000).toFixed(1)} s inside the clock ·${r.crossed.map(at).join(' ·') || ' no digit crossed'}`);
  return r;
}
/** a real thumb: a CDP touch on a half of the screen (Chromium makes the pointer events from it — the stage's own path) */
async function tap(c, x, y, holdMs) {
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  await sleep(holdMs);
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

// =====================================================================================================================================
// SOLO — three phones at once, each its own room of one
async function soloRun({ key, label, rate, target, during }) {
  const W = [];
  const H = await createHarness({ name: `swc-${key}`, slot: `swc${key}${Date.now() % 10000}x`, hook: '__swGame', sizes: [[390, 844]], out: `${OUTDIR}/`, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: async (p, i) => { W[i] = await refusalWatch(p); } });
  const tag = `[${label}]`;
  try {
    const host = await H.joinAll(1), code = H.code, uid = H.uids[0];
    await setSkill(host, 'ace');
    const C = await cpu(host, rate);
    ok(await startPlain(H, host), `${tag} a solo run starts (${rate}× CPU)`);
    const run = await until(async () => { const s = await sample(host); return s && s.st === 'run' && s.t > 0 ? s : null; }, 90000, 250);
    ok(!!run, `${tag} the ace drives`);
    if (!run) return;
    const m = run.m, path = `rooms/${code}/sw/${m}/${uid}`, t0 = Date.now();
    // the first chunks right after GO (THE EDGE): 0 – 39 land at once
    const first = await until(async () => ((await chunkCount(path)) >= 12 ? dbGet(path) : null), 30000, 300);
    if (first) { const a10 = first.c && first.c[10] ? first.c[10].at - first.go : null; note(`${tag} the first chunks: index 10 landed ${a10 == null ? '?' : (a10 / 1000).toFixed(1)} s after GO (0 – 39 land at once)`); }
    if (during) await during({ p: host, C, H, tag, path, t0 });
    // on to the target (corners + chunks) — the run may end by itself first (a crash): that is a run too
    let last = null;
    const reached = await until(async () => {
      const s = await sample(host), n = await chunkCount(path);
      last = { c: s && s.c, n, st: s && s.st };
      if (s && s.out) return 'out';
      return s && s.c >= target.corners && n >= target.chunks ? 'target' : null;
    }, target.ms, 2000);
    note(`${tag} ${reached === 'target' ? 'the target reached' : reached === 'out' ? 'the run ended by itself' : 'NOT reached in time'}: ${last && last.c} corners, ${last && last.n} chunks, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    ok(reached === 'target' || (reached === 'out' && !target.must), `${tag} the run reached ${target.corners}+ corners and ${target.chunks}+ chunks (${last && last.c} · ${last && last.n})`);
    await letGo(host);
    ok(!!(await until(() => podiumOn(host), 90000, 500)), `${tag} the wheel let go → the out → the podium`);
    await sleep(1500);
    const node = await dbGet(path), v = await verifyRun({ code, matchId: m, node }), g = await dbGet(`rooms/${code}/game`);
    const mine = g && g.results && g.results[uid];
    ok(v.ok && !!mine && mine.c === v.corners, `${tag} the server's judge: ${v.ok ? `${v.corners} corners${v.holds ? `, ${v.holds} hold(s)` : ''}` : v.why} == the podium's ${mine && mine.c}`);
    clockCheck(`${tag} THE CHUNK CLOCK`, node, ALLOW_ROOM, W[0].on(CHUNK_PATH));
    const other = W[0].all.filter(x => !CHUNK_PATH.test(x.path));
    if (other.length) note(`${tag} other refused writes (not chunks): ${JSON.stringify(other.slice(0, 4))}`);
    const pe = H.errors.filter(e => !/^check failed/.test(e));
    ok(!pe.length, `${tag} no page errors${pe.length ? ` — ${pe.slice(0, 3).join(' | ')}` : ''}`);
    await C.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => {});
  } catch (e) {
    ok(false, `${tag} FATAL ${e.stack || e.message}`);
  } finally {
    await H.browser.close().catch(() => {});
  }
}
async function partSolo() {
  await Promise.all([
    soloRun({ key: 's1', label: 'S1 ace 4× · NO SIGNAL 20 s', rate: 4, target: { corners: 200, chunks: 1001, ms: 15 * 60_000, must: true },
      during: async ({ p, tag, path }) => {
        await sleep(45_000);
        await signal(p, false);
        // (the count once the cut node is QUIET — a chunk already on the wire at the cut lands after it: read before the cut, it looked like a
        //  chunk "landed with no signal")
        const n0 = await until(async () => { const a = await chunkCount(path); await sleep(700); const b = await chunkCount(path); return a === b ? String(b) : null; }, 10000, 0).then(Number);
        note(`${tag} NO SIGNAL (the database client's own goOffline) at ${n0} chunks`);
        await sleep(20_000);
        const n1 = await chunkCount(path);
        await signal(p, true);
        const back = await until(async () => { const n = await chunkCount(path); return n > n1 + 40 ? n : null; }, 30000, 250);
        ok(n1 === n0 && !!back, `${tag} 20 s with no signal: nothing landed (${n0} → ${n1}), then the backlog at once (${back} chunks)`);
      } }),
    soloRun({ key: 's2', label: 'S2 ace 6× · a pause', rate: 6, target: { corners: 200, chunks: 1001, ms: 15 * 60_000, must: true },
      during: async ({ p, tag }) => {
        await sleep(30_000);
        await hideShow(p, true);
        const held = await until(() => p.evaluate("window.__swStage.state() === 'held'"), 5000, 100);
        await sleep(5000);
        await hideShow(p, false);
        const on = await until(() => p.evaluate("window.__swStage.state() === 'run'"), 20000, 200);
        ok(!!held && !!on, `${tag} hidden 5 s → PAUSED → 3 · 2 · 1 → on`);
      } }),
    soloRun({ key: 's3', label: 'S3 THE THUMB bursts 6×', rate: 6, target: { corners: 0, chunks: 0, ms: 1000 },
      during: async ({ p, tag }) => {
        const c = await p.createCDPSession();
        await sleep(12_000);
        let taps = 0, bursts = 0;
        for (let k = 0; k < 12; k++) {
          if ((await sample(p) || {}).out) break;
          await letGo(p);
          const end = Date.now() + 700;   // (≈ 10 taps: a longer burst with nobody steering sends the car off the road)
          for (let j = 0; Date.now() < end; j++) { await tap(c, j % 2 ? 300 : 90, 620, 28); taps++; await sleep(38); }   // (≈ 15 a second, left + right)
          bursts++;
          await wheel(p, 'ace');
          await sleep(4000);
        }
        const q = await p.evaluate(() => window.__swStage.inputStats()).catch(() => null);
        note(`${tag} ${bursts} bursts, ${taps} taps — THE PRESS QUEUE: ${JSON.stringify(q)}`);
        ok(bursts >= 1 && !!q && q.press > 0, `${tag} the thumbs reached the car (${q && q.press} presses)`);
        await c.detach().catch(() => {});
      } }),
  ]);
}

// =====================================================================================================================================
// ROOM — four phones, member-only
async function partRoom() {
  const W = [];
  const H = await createHarness({ name: 'swc-room', slot: `swcr${Date.now() % 10000}x`, hook: '__swGame', sizes: [[390, 844]], out: `${OUTDIR}/`, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: async (p, i) => { W[i] = await refusalWatch(p); } });
  const P = H.pages, U = H.uids;
  const readRoom = (p, code, sub) => p.evaluate((c, s) => import('/js/firebase.js').then(f => f.firebaseReady.then(() => f.get(f.dbRef(`rooms/${c}${s}`)))).then(() => 'READ', e => (/permission/i.test(String(e && (e.code || e.message))) ? 'REFUSED' : `ERR ${e && e.message}`)), code, sub);
  try {
    const host = await H.createRoom(), code = H.code;
    ok(!!code, `ALICE hosts — the word ${code}`);
    // BOB — by the LINK (?room=CODE → JOIN filled)
    await H.join(1);
    ok(!!U[1], 'BOB joined by the LINK');
    // CHARLIE — types the WORD (no link)
    {
      const p = await H.openPlayer(2);
      await p.waitForSelector('.nd-joinbtn', { timeout: 20000 });
      await p.waitForFunction(() => !document.getElementById('boot'), { timeout: 60000 });
      const pre = await p.evaluate(() => ((document.querySelector('.nd-code-in') || {}).value || ''));
      await p.click('.nd-joinbtn'); await sleep(400);
      await p.focus('.nd-code-in'); await p.keyboard.type(code.toLowerCase(), { delay: 60 });   // (the title's JOIN: the four letters → the name screen, the word carried)
      await p.waitForSelector('.input-code', { timeout: 20000 });
      await p.type('.setup-screen input.input:not(.input-code)', NAMES[2]);
      await p.click('.form-cta .btn-primary');
      await p.waitForSelector('.title-screen.is-room', { timeout: 20000 });
      U[2] = await H.evalIn(p, s => s.uid);
      ok(!pre && !!U[2], `CHARLIE typed the WORD (the field empty before: "${pre}") → in`);
    }
    // DAVE — a friend on a fresh phone opens the SHARED LINK (ALICE's own invite) — the room unreadable until his seat
    {
      const link = await host.evaluate(c => `${location.origin}${location.pathname}?room=${c}`, code);
      const p = await H.openPlayer(3, `room=${code}`);
      await p.waitForSelector('.nd-go', { timeout: 20000 });
      await p.waitForFunction(() => !document.getElementById('boot'), { timeout: 60000 });
      const before = await readRoom(p, code, '/meta');
      await p.click('.nd-go');
      await p.waitForSelector('.input-code');
      const pre = await p.$eval('.input-code', e => e.value);
      await p.type('.setup-screen input.input:not(.input-code)', NAMES[3]);
      await p.click('.form-cta .btn-primary');
      await p.waitForSelector('.title-screen.is-room', { timeout: 20000 });
      U[3] = await H.evalIn(p, s => s.uid);
      const after = await readRoom(p, code, '/meta');
      ok(before === 'REFUSED' && pre === code && after === 'READ', `DAVE opens the shared link (${link.replace(/^https?:\/\/[^/]+/, '')}): the room ${before} before his seat · JOIN filled "${pre}" · ${after} once seated (the server's grant)`);
    }
    await H.waitFor(host, s => Object.keys(s.players || {}).length === 4, 'four in the room', 30000);
    for (let i = 0; i < 4; i++) await setSkill(P[i], 'ace');
    const alive = () => [0, 1, 2, 3].filter(i => !H.dead.has(i));
    const allDrive = idx => until(async () => { const s = await Promise.all(idx.map(i => sample(P[i]))); return s.every(x => x && x.adopted && x.st === 'run' && x.t > 0) ? s : null; }, 60000, 250);
    const DIAG = "(() => { const a = window.__arcade && window.__arcade.state, g = a && a.game, G = window.__swGame, S = window.__swStage; return { vis: document.visibilityState, phase: g && g.phase, m: g && g.matchId, host: a && a.meta && a.meta.hostId === a.uid, net: a && a.net, gs: G ? (({ matchId, adopted, proven, stranded, out, watching, final, spent }) => ({ matchId, adopted, proven, stranded, out, watching, final, spent }))(G.state()) : null, st: S && S.state(), t: S && S.run().car.t, fin: !!document.querySelector('.sw-final .final'), url: location.search }; })()";
    const podiumAll = async (idx, ms = 150000) => { const r = await until(async () => (await Promise.all(idx.map(i => podiumOn(P[i])))).every(Boolean), ms, 500); if (!r) for (const i of idx) note(`NO PODIUM — ${NAMES[i]}: ${JSON.stringify(await P[i].evaluate(DIAG).catch(e => String(e)))}`); return r; };
    async function judgeMatch(label, m, ids) {
      const tree = (await dbGet(`rooms/${code}/sw/${m}`)) || {}, g = await dbGet(`rooms/${code}/game`), sv = sidewaysMatch({ code, matchId: m, uids: ids, nodes: tree });
      const same = !!sv.game && !!g && !!g.results && ids.every(u => { const a = g.results[u] || {}, b = sv.game.results[u] || {}; return a.c === b.c && a.t === b.t; });
      ok(same, `${label} the host's rows == the server's sidewaysMatch (${ids.map(u => `${NAMES[U.indexOf(u)]} ${(g && g.results && g.results[u] || {}).c}c`).join(' · ')})`);
      for (const u of ids) { const i = U.indexOf(u); if (tree[u]) clockCheck(`${label} ${NAMES[i]}'s node`, tree[u], ALLOW_ROOM, W[i].on(new RegExp(`/sw/${m}/${u}/c/\\d+$`))); else note(`${label} ${NAMES[i]}: no node (never drove)`); }
    }

    // ---- M1: BOB's NO SIGNAL 20 s + CHARLIE's REFRESH mid-match
    ok(await startPlain(H, host), 'M1 — the host starts a 4-player match');
    ok(!!(await allDrive([0, 1, 2, 3])), 'M1 — all four drive (the ace)');
    const m1 = (await sample(host)).m;
    await sleep(8000);
    const bobPath = `rooms/${code}/sw/${m1}/${U[1]}`, b0 = await chunkCount(bobPath);
    await signal(P[1], false);
    await sleep(4000);
    await P[2].reload();
    const cBack = await until(async () => { const s = await sample(P[2]); return s && s.m === m1 && s.adopted ? s : null; }, 40000, 250);
    await setSkill(P[2], 'ace');   // (after the rejoin: it rewrites the address — identity.js#setUrlRoom — the test ghost goes after it)
    ok(!!cBack && cBack.stranded, `M1 — CHARLIE refreshed mid-match → back in the room, his run ENDED where its node stood (${cBack ? 'stranded' : 'not back'})`);
    await sleep(16_000);
    const b1 = await chunkCount(bobPath);
    await signal(P[1], true);
    const bBack = await until(async () => { const n = await chunkCount(bobPath); return n > b1 + 30 ? n : null; }, 30000, 250);
    ok(b1 <= b0 + 1 && !!bBack, `M1 — BOB 20 s with no signal (${b0} → ${b1} chunks), then the backlog at once (${bBack})`);
    await sleep(6000);
    for (const i of [0, 1, 3]) await letGo(P[i]);
    ok(!!(await podiumAll([0, 1, 2, 3])), 'M1 — the wheels let go → the podium on all four');
    await judgeMatch('M1 —', m1, U.slice(0, 4));

    // ---- M2: REMATCH in place · BOB's LOCKED PHONE (hidden + its JavaScript stopped 25 s) · the HOST's tab CLOSED mid-run
    await sleep(1500);
    ok(await host.evaluate(() => { const b = document.querySelector('.sw-final .final-rematch'); if (!b) return false; b.click(); return true; }), 'M2 — the host taps REMATCH (in place)');
    ok(!!(await allDrive([0, 1, 2, 3])), 'M2 — all four drive again (CHARLIE dealt in after his refresh)');
    const m2 = (await sample(host)).m;
    ok(m2 && m2 !== m1, `M2 — a new match (${m2})`);
    await sleep(8000);
    // (the LOCK as iOS does it: the page hidden, then its JavaScript stopped (the debugger's pause — no frame, no timer, no socket answer
    //  handled) — a CDP lifecycle FREEZE put the page into Chromium's back-forward cache instead (its socket closed, never back: a test
    //  artifact e2e-sideways-match.mjs found first))
    const bc = await P[1].createCDPSession();
    await hideShow(P[1], true);
    await bc.send('Debugger.enable'); await bc.send('Debugger.pause');
    note('M2 — BOB\'s phone LOCKED (hidden + its JavaScript stopped)');
    await sleep(10_000);
    const hi = 0;
    await H.kill(hi);
    const nh = await until(async () => { const meta = await dbGet(`rooms/${code}/meta`); return meta && meta.hostId && meta.hostId !== U[hi] ? meta.hostId : null; }, 60000, 300);
    ok(!!nh, `M2 — the host's tab CLOSED mid-run → a new host: ${nh ? NAMES[U.indexOf(nh)] : 'none'}`);
    await sleep(15_000);
    await bc.send('Debugger.resume'); await bc.send('Debugger.disable').catch(() => {});
    await hideShow(P[1], false);
    const bobIn = await until(async () => { const pr = await dbGet(`rooms/${code}/presence/${U[1]}`), pl = await dbGet(`rooms/${code}/players/${U[1]}`); return pl && pr && pr.c && Object.keys(pr.c).length ? true : null; }, 30000, 500);
    ok(!!bobIn, 'M2 — BOB unlocked: still seated, online again');
    await sleep(6000);
    for (const i of [1, 2, 3]) await letGo(P[i]);
    ok(!!(await podiumAll([1, 2, 3])), 'M2 — the podium on the three left');
    await judgeMatch('M2 —', m2, U.slice(0, 4));

    // ---- M3: the NEW host's REMATCH — BOB (after his lock) + CHARLIE (after his refresh) dealt in
    const ni = U.indexOf(nh);
    await sleep(1500);
    ok(await P[ni].evaluate(() => { const b = document.querySelector('.sw-final .final-rematch'); if (!b) return false; b.click(); return true; }), `M3 — the new host (${NAMES[ni]}) taps REMATCH`);
    ok(!!(await allDrive([1, 2, 3])), 'M3 — BOB, CHARLIE + DAVE drive');
    const m3 = (await sample(P[ni])).m, g3 = await dbGet(`rooms/${code}/game`);
    ok(m3 && m3 !== m2 && [1, 2, 3].every(i => g3 && g3.participants && g3.participants[U[i]]), `M3 — a new match (${m3}), all three dealt in`);
    await sleep(12_000);
    for (const i of [1, 2, 3]) await letGo(P[i]);
    ok(!!(await podiumAll([1, 2, 3])), 'M3 — the podium');
    await judgeMatch('M3 —', m3, [U[1], U[2], U[3]]);

    // ---- a STRANGER (never seated) reads nothing of the room · nothing outside its own room on any SIDEWAYS phone was refused
    {
      const p = await H.openPlayer(4);
      await p.waitForFunction(() => !document.getElementById('boot') && !!window.__arcade, { timeout: 60000 });
      const r = await Promise.all(['/meta', '/players', `/sw/${m3}`, '/game'].map(s => readRoom(p, code, s)));
      ok(r.every(x => x === 'REFUSED'), `a STRANGER (never seated) reads nothing: meta · players · sw · game → ${r.join(' · ')}`);
    }
    const stray = [0, 1, 2, 3].flatMap(i => W[i].all.filter(x => { const mm = /^\/?rooms\/([^/]+)/.exec(x.path); return !!mm && mm[1] !== code; }).map(x => `${NAMES[i]} ${x.path}`));
    ok(!stray.length, `no SIDEWAYS phone wrote to a room it is not seated in${stray.length ? ` — ${stray.slice(0, 3).join(' | ')}` : ''}`);
    const others = [0, 1, 2, 3].flatMap(i => W[i].all.filter(x => !CHUNK_PATH.test(x.path)).map(x => `${NAMES[i]} ${x.act} ${x.path} {${x.keys}} ${x.why}`));
    // (the expected kinds: `g` = a READ before the seat (the word's probe — free vs taken is never told; the join's status — the server's answer
    //  decides) · THE STAMP's race (every phone asks `sw/{match}/t0` + `pt`; the first wins) · a late end)
    if (others.length) note(`refused that are not chunks (a = p put · m merge · g READ): ${others.slice(0, 10).join(' | ')}`);
    ok(!others.some(x => / [pm] \/rooms\/[^ ]*\/sw\/[^ ]*\/c\//.test(x)), 'no chunk write among them');
    const pe = H.errors.filter(e => !/^check failed/.test(e));
    ok(!pe.length, `no page errors${pe.length ? ` — ${pe.slice(0, 3).join(' | ')}` : ''}`);
  } catch (e) {
    ok(false, `ROOM FATAL ${e.stack || e.message}`);
  } finally {
    await H.browser.close().catch(() => {});
  }
}

// =====================================================================================================================================
// DAILY — one phone, three tries (a DAILY_TEST server)
async function partDaily() {
  const { default: puppeteer } = await import('./kit/puppeteer.mjs');
  const { ref, val, fb } = await import('../../api/_lib/fb.js');
  const { deleteApp } = await import('firebase-admin/app');
  const { streakDay } = await import('../../js/core/streak.js');
  guardUrl(DAILY_BASE, 'e2e-sideways-clock daily');
  const RUN = 'window.__swDailyRun', ST = 'window.__swDailyStage';
  const browser = await puppeteer.launch({ executablePath: EXE, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errors = [];
  try {
    const ctx = await browser.createBrowserContext(), p = await ctx.newPage();
    const Wd = await refusalWatch(p);
    p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|REFUSED/i.test(m.text())) errors.push(m.text()); });
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const slot = `swcd${Date.now() % 10000}`;   // (≤ 8 characters — js/identity.js keeps 8: a 9th made the page another slot than the one waited on)
    await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'SWCLOCK', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); } catch { /* fine */ } }, slot);
    const url = guardUrl(`${DAILY_BASE}/?emu&slot=${slot}&swbot=ace`, 'e2e-sideways-clock daily');
    await p.goto(url);
    const booted = await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 90000 }, slot).then(() => true, () => false);
    if (!booted) {
      const d = await p.evaluate(() => ({ keys: Object.keys(localStorage), boot: !!document.getElementById('boot'), arcade: !!window.__arcade, url: location.href, text: document.body.innerText.slice(0, 200) })).catch(e => String(e));
      await p.screenshot({ path: join(OUTDIR, 'daily-boot-stuck.png') }).catch(() => {});
      throw new Error(`the daily phone never got its profile: ${JSON.stringify(d)}`);
    }
    const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
    await ref(`ppriv/${pid}/at`).set(Date.now() - 30 * 86_400_000);   // (a member of a month — the day COUNTS)
    const day = streakDay(Date.now());
    const setVis = hidden => p.evaluate(h => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
    const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(100); } return false; };
    const openRun = async () => {
      await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'sideways' } })));
      ok(await waitFor(`!!${RUN} && !!${ST} && !!document.querySelector('.dy-run .sw-game canvas')`, 60000), 'the daily run opened on the real stage');
      if (await waitFor("!!document.querySelector('.dy-run .dy-sw-how .dy-sw-ok')", 6000)) await p.tap('.dy-run .dy-sw-ok');
    };
    const pause = async (ms, what) => {
      await setVis(true);
      const held = await waitFor(`${ST}.state() === 'held' && ${RUN}.state() === 'held'`, 6000);
      await sleep(ms);
      await setVis(false);
      const on = await waitFor(`${ST}.state() === 'run'`, 30000);
      ok(held && on, `${what}: PAUSED ${(ms / 1000).toFixed(0)} s → the way back stamped → 3 · 2 · 1 → on`);
    };
    const endTry = async (n, leg) => {
      await p.evaluate(`${ST}.driver(null)`);
      ok(await waitFor("(() => { const c = document.querySelector('.dy-run .dy-sw-end'); return !!c && c.dataset.corners != null && !/SCORING/.test(c.textContent); })()", 120000), `T${n} — the wheel let go → the crash → the end card`);
      const res = await p.evaluate(`(() => { const r = ${ST}.result(); return r ? { c: r.corners } : null; })()`);
      const rec = await val(`dly/sideways/${day}/p/${pid}`), node = await val(leg.path), t = rec && rec.t && rec.t[n - 1];
      ok(!!res && !!t && t.c === res.c, `T${n} — the SERVER's replay = the phone's (${t && t.c} / ${res && res.c} corners${t && t.hn ? `, ${t.hn} hold(s)` : ''})`);
      clockCheck(`T${n} — THE CHUNK CLOCK (dly/sideways)`, node, ALLOW_DAILY, Wd.on(new RegExp(`${leg.path.replace(/\//g, '\\/')}\\/c\\/\\d+$`)));
    };
    const again = async () => {
      await p.evaluate(() => { const b = document.querySelector('.dy-run .dy-sw-again'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); b.click(); });
      await waitFor(`${ST}.state() === 'ready' || ${ST}.state() === 'go' || ${ST}.state() === 'run'`, 15000);
      if ((await p.evaluate(`${ST}.state()`)) === 'ready') await p.evaluate(`${ST}.start()`);
    };

    // ---- T1: all 3 pauses (one of 90 s) + NO SIGNAL 20 s
    await openRun();
    ok(await waitFor(`${RUN}.state() === 'live' && ${ST}.state() === 'run' && ${ST}.run().car.t > 120`, 60000), 'T1 — START → the ace drives');
    const leg1 = await p.evaluate(`${RUN}.leg()`);
    await sleep(8000); await pause(4000, 'T1 — pause 1');
    await sleep(8000); await pause(90_000, 'T1 — pause 2 (LONG)');
    await sleep(6000);
    const k0 = await chunkCount(leg1.path);
    await p.evaluate(() => import('/js/firebase.js').then(f => f.goOffline()));
    await sleep(20_000);
    const k1 = await chunkCount(leg1.path);
    await p.evaluate(() => import('/js/firebase.js').then(f => f.goOnline()));
    const kb = await until(async () => { const n = await chunkCount(leg1.path); return n > k1 + 30 ? n : null; }, 30000, 250);
    ok(k1 <= k0 + 1 && !!kb, `T1 — 20 s with NO SIGNAL (${k0} → ${k1} chunks), then the backlog at once (${kb})`);
    await sleep(6000); await pause(4000, 'T1 — pause 3');
    await sleep(8000);
    await endTry(1, leg1);

    // ---- T2: PLAY AGAIN · a pause · a FRESH PAGE rebuilds the held try
    await again();
    ok(await waitFor(`${RUN}.state() === 'live' && ${ST}.state() === 'run' && ${ST}.run().car.t > 300`, 60000), 'T2 — PLAY AGAIN → the ace drives');
    const leg2 = await p.evaluate(`${RUN}.leg()`);
    ok(leg2.tri === 1 && leg2.path !== leg1.path, `T2 — try 2's node: ${leg2.path}`);
    await sleep(6000);
    await setVis(true);
    ok(await waitFor(`${ST}.state() === 'held'`, 6000), 'T2 — hidden → PAUSED');
    const kHeld = await chunkCount(leg2.path);
    await sleep(2500);
    await p.reload();
    await p.waitForFunction(() => !document.getElementById('boot') && !!window.__arcade, { timeout: 60000 });
    await openRun();
    ok(await waitFor(`${RUN}.state() !== 'idle' && ${ST}.state() === 'run' && ${ST}.run().car.t > 0`, 60000), 'T2 — a FRESH PAGE: START picks up the HELD try → 3 · 2 · 1 → on');
    const leg2b = await p.evaluate(`${RUN}.leg()`);
    ok(leg2b && leg2b.path === leg2.path && leg2b.K0 >= kHeld - 1, `T2 — the same try on the fresh page (K0 ${leg2b && leg2b.K0} — ${kHeld} chunks on the node at the pause)`);
    await sleep(10_000);
    await endTry(2, leg2);

    // ---- T3: PLAY AGAIN at 4× CPU to the 1001st chunk (999 → 1000)
    const C = await cpu(p, 4);
    await again();
    ok(await waitFor(`${RUN}.state() === 'live' && ${ST}.state() === 'run' && ${ST}.run().car.t > 300`, 90000), 'T3 — PLAY AGAIN (4× CPU) → the ace drives');
    const leg3 = await p.evaluate(`${RUN}.leg()`);
    const t3 = Date.now();
    const got = await until(async () => { if (await p.evaluate(`${ST}.run().car.st !== 0`)) return 'out'; return (await chunkCount(leg3.path)) >= 1001 ? 'target' : null; }, 12 * 60_000, 2000);
    note(`T3 — ${got === 'target' ? '1001 chunks' : got === 'out' ? 'the run ended by itself' : 'NOT reached'} in ${((Date.now() - t3) / 1000).toFixed(0)} s`);
    ok(got === 'target', 'T3 — the try reached its 1001st chunk (999 → 1000)');
    await endTry(3, leg3);
    await C.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => {});
    const other = Wd.all.filter(x => !CHUNK_PATH.test(x.path));
    if (other.length) note(`DAILY refused writes that are not chunks: ${JSON.stringify(other.slice(0, 6))}`);
    ok(!errors.length, `DAILY no page errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
  } catch (e) {
    ok(false, `DAILY FATAL ${e.stack || e.message}`);
  } finally {
    await browser.close().catch(() => {});
    await deleteApp(fb().app).catch(() => {});
  }
}

// =====================================================================================================================================
// HOLD — THE HOLD + THE CAP (Dec 16, B3): THE SIGNATURE HOLDS on a REAL page. Two phones at once, each its own room of one: H1 the ACE as the
// page's own test ghost (the LITE plan a page's ghost runs — the review's "shipped bot posts 567 corners live" in its live-style form) to
// 60+ corners → the wheel let go → the podium → the server's count: HELD (/admin's HELD LIST row with the signature, NO board row, the end
// card's YOUR SCORE IS BEING CHECKED) · H2 the GREAT ghost's honest hands → COUNTED (its board row, never held, no BEING CHECKED).
async function holdRun({ key, label, skill, corners, held }) {
  const H = await createHarness({ name: `swc-${key}`, slot: `swc${key}${Date.now() % 10000}x`, hook: '__swGame', sizes: [[390, 844]], out: `${OUTDIR}/`, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'] });
  const tag = `[${label}]`;
  try {
    const host = await H.joinAll(1), code = H.code, uid = H.uids[0];
    await setSkill(host, skill);
    ok(await startPlain(H, host), `${tag} a solo run starts`);
    const run = await until(async () => { const s = await sample(host); return s && s.st === 'run' && s.t > 0 ? s : null; }, 90000, 250);
    ok(!!run, `${tag} the ${skill} ghost drives`);
    if (!run) return;
    const m = run.m, t0 = Date.now();
    let last = null;
    const reached = await until(async () => { const s = await sample(host); last = s; return s && (s.out || s.c >= corners) ? (s.out ? 'out' : 'target') : null; }, 8 * 60_000, 1000);
    note(`${tag} ${reached === 'target' ? `${corners} corners reached` : reached === 'out' ? 'the run ended by itself' : 'NOT reached in time'}: ${last && last.c} corners, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    if (held) ok(reached === 'target', `${tag} the ace reached ${corners}+ corners (${last && last.c}) — THE SIGNATURE measures from 40`);
    await letGo(host);
    ok(!!(await until(() => podiumOn(host), 90000, 500)), `${tag} the wheel let go → the out → the podium`);
    const done = await until(async () => { const d = await dbGet(`results/${code}_${m}`); return d && d.st === 'done' ? d : null; }, 45000, 500);
    const pid = await dbGet(`uids/${uid}`), node = await dbGet(`rooms/${code}/sw/${m}/${uid}`), v = verifyRun({ code, matchId: m, node });
    ok(!!done && !!pid && v.ok, `${tag} the server counted the match (results/ done) · the judge: ${v.ok ? `${v.corners} corners` : v.why}`);
    const rows = Object.entries((await dbGet('ffheld')) || {}).filter(([, x]) => x && x.pid === pid && x.g === 'sideways');
    // (THE BOARD lists a player from their 3rd counted play (api/_lib/lb.js — `hidden`): a first run's proof is the player's OWN record — the
    //  board row a listing shows — pstats/{pid}/b/sideways-v13, written for a counted run, never for a held one)
    const rec = await dbGet(`pstats/${pid}/b/sideways-v13/a`), sig = Object.values((await dbGet('swsig')) || {}).find(x => x && x.pid === pid);
    const chk = await until(() => host.evaluate("(document.querySelector('.sw-ec-chk') || {}).textContent || ''").catch(() => ''), held ? 20000 : 4000, 300);
    if (held) {
      const r = rows[0] && rows[0][1];
      ok(rows.length === 1 && r.sg === 1 && r.so === 1 && r.bd === 'sideways-v13' && /^THE SCRIPT'S SIGNATURE/.test(r.why || ''), `${tag} HELD: ONE /admin row — ${r ? `${r.f} corners · AGREE ${Math.round(r.sa / 10)} % · WANT ${Math.round(r.sw / 10)} % · "${r.why}"` : 'none'}`);
      ok(rec == null, `${tag} NOT on THE BOARD (its record on sideways-v13: ${rec})`);
      ok(/BEING CHECKED/.test(chk || ''), `${tag} the end card says it: "${chk}"`);
    } else {
      ok(!rows.length, `${tag} never held (${v.corners} corners${sig ? ` · AGREE ${Math.round(sig.a / 10)} % · WANT ${Math.round(sig.w / 10)} %` : ' — under 40: not measured'})`);
      ok(v.corners <= 0 || rec === v.corners, `${tag} COUNTED: on THE BOARD (its record on sideways-v13: ${rec})`);
      ok(!/BEING CHECKED/.test(chk || ''), `${tag} no BEING CHECKED on the end card`);
    }
    if (sig) note(`${tag} THE SIGNATURE (swsig/ — still logged): ${sig.c} corners · n ${sig.n} · AGREE ${sig.a} ‰ · WANT ${sig.w} ‰${sig.fl ? ' · FLAGGED' : ''}`);
    const pe = H.errors.filter(e => !/^check failed/.test(e));
    ok(!pe.length, `${tag} no page errors${pe.length ? ` — ${pe.slice(0, 3).join(' | ')}` : ''}`);
    await host.screenshot({ path: `${OUTDIR}/hold-${key}.png` }).catch(() => {});
  } catch (e) {
    ok(false, `${tag} FATAL ${e.stack || e.message}`);
  } finally {
    await H.browser.close().catch(() => {});
  }
}
async function partHold() {
  await Promise.all([
    holdRun({ key: 'h1', label: 'H1 the ace (a page\'s ghost) → HELD', skill: 'ace', corners: 60, held: true }),
    holdRun({ key: 'h2', label: 'H2 the great ghost → COUNTED', skill: 'great', corners: 60, held: false }),
  ]);
}

const PARTS = { solo: partSolo, room: partRoom, daily: partDaily, hold: partHold };
for (const k of ONLY.split(',')) if (PARTS[k]) await PARTS[k]();
const passed = BOOK.checks.filter(c => c.ok).length;
console.log('');
for (const c of BOOK.checks) if (!c.ok) console.log(`FAIL ${c.what}`);
console.log(`${passed} / ${BOOK.checks.length} checks · ${((Date.now() - T_START) / 60000).toFixed(1)} min`);
writeFileSync(join(OUTDIR, `result-${ONLY.replace(/,/g, '-')}.json`), JSON.stringify(BOOK, null, 1));
process.exit(passed === BOOK.checks.length && BOOK.checks.length ? 0 : 1);
