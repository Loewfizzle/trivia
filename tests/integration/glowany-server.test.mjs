// GLOW WORDS ANY TIME — THE SERVER HALF on the emulators (/api, no browser; docs/glow.md "ANY TIME"): the boards (once, 4 s ahead, never too soon), the end of a round (never early, once, late
// words), the pay (solo + a match, nobody twice, leavers, a host who lies), the private best, the ticket when the room is gone, and THE CHEATS. Plain players only.
//   cd tests/integration && node --test glowany-server.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
import './kit/suite-lock.mjs';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { processReport, gwStart, gwEnd, gwKey, BB_LATE_MS } from '../../api/report.js';
import { profileAction } from '../../api/profile.js';
import { solve } from '../../api/_lib/glow.js';
import { boardsOf } from '../../api/_lib/glowany.js';
import { RUN_MS, packWord, ptsFor, fingerprint } from '../../js/games/glow/rules.js';
import { nightPoints } from '../../js/core/night.js';
import * as L from '../../js/games/glowany/logic.js';
import { createGame, nextStep } from '../../js/games/glowany/director.js';

const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'progress', 'seats', 'switches', 'testAdmins', 'testReportAll', 'testHostTrustOff', 'pfr', 'dly'];
let clock = Date.UTC(2026, 11, 27, 18, 0, 0), codeN = 0;   // (a fixed test clock)
const tick = (ms = 60_000) => (clock += ms);
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); });
after(async () => { await deleteApp(fb().app); });
const pidOf = {};
async function player(uid) { if (!pidOf[uid]) { await profileAction(uid, { action: 'ensure', name: uid.replace(/\W/g, '').slice(0, 10).toUpperCase(), avatar: 'bolt', color: 'cyan' }, '', clock); pidOf[uid] = await val(`uids/${uid}`); } return pidOf[uid]; }
async function room(uids) {
  for (const u of uids) await player(u);
  const code = `G${String.fromCharCode(65 + Math.floor(codeN / 26) % 26)}${String.fromCharCode(65 + codeN % 26)}W`, m = `gwm${codeN}`; codeN++;
  await ref(`rooms/${code}`).set({ meta: { hostId: uids[0], status: 'playing', createdAt: clock, activeAt: clock }, players: Object.fromEntries(uids.map((u, i) => [u, { name: u.replace(/\W/g, '').toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: i, pid: pidOf[u] }])),
    presence: Object.fromEntries(uids.map(u => [u, { v: 2, online: true, lastSeen: clock, c: { a: true } }])), game: createGame({ matchId: m, participants: Object.fromEntries(uids.map(u => [u, true])), names: Object.fromEntries(uids.map(u => [u, u])), now: clock }) });
  return { code, m, uids };
}
const go = (R, uid = R.uids[0], r = 0, o = {}) => gwStart(uid, { gwGo: R.m, code: R.code, r, ...o }, clock);
const end = (R, uid, r, l, o = {}) => gwEnd(uid, { gwEnd: R.m, code: R.code, r, l: Array.isArray(l) ? l.join(',') : l, ...o }, clock);
/** n honest words of a board, a second apart, from the k-th on */
const words = (grid, n = 6, k = 0) => [...solve(grid)].slice(k, k + n).map(([w, p], i) => packWord(w, p, 3000 + i * 2600));
const pts = list => list.reduce((s, x) => s + ptsFor(x.split('.')[0].length), 0);
/** the host's phone: the director's step written into the room */
async function host(R) { const g = await val(`rooms/${R.code}/game`), patch = nextStep(g, { now: clock, boards: await val(`rooms/${R.code}/gwb/${R.m}`), words: await val(`rooms/${R.code}/gw/${R.m}`) }); if (patch) await ref(`rooms/${R.code}/game`).update(patch);
  if (patch && patch.phase === 'final') await ref(`rooms/${R.code}/night/${R.m}`).set({ g: 'glowany', at: clock, p: nightPoints(L.gameStandings({ ...g, results: patch.results }), { solo: R.uids.length === 1 }), n: Object.fromEntries(R.uids.map(u => [u, u.toUpperCase()])) }); return patch; }
const report = (R, uid = R.uids[0]) => processReport(uid, { code: R.code, matchId: R.m }, clock);
const stats = uid => val(`pstats/${pidOf[uid]}`);
/** a whole match: `plan(uid, r)` → the words, or null (his phone is silent) */
async function match(uids, plan, between = null) {
  const R = await room(uids), B = [];
  for (let r = 0; r < 3; r++) {
    const G = await go(R, uids[0], r); assert.equal(G.ok, true, `${r}: ${G.code}`); B.push(G); if (r) assert.equal((await host(R)).phase, 'play'); clock = G.go + RUN_MS + 150;
    for (const u of uids) { const w = plan(u, r, G.grid); if (w) assert.equal((await end(R, u, r, w)).ok, true); }
    if (!(await host(R))) { clock = G.go + RUN_MS + L.CLOSE_MS + L.HEAR_MS; assert.ok(await host(R)); }
    if (between) await between(R, r); tick(L.ASK_AT_MS);
  }
  assert.equal(await val(`rooms/${R.code}/game/phase`), 'final'); return { R, B };
}

test('A BOARD: any seat of the match may ask; it opens once, 4 s ahead, with salted fingerprints; the next ones stand nowhere; a stranger, another match, a wrong round get nothing', async () => {
  const R = await room(['ga', 'gb', 'gc']);
  for (const [u, o] of [['ga', { code: 'ZZZZ' }], ['ga', { code: 'x' }], ['ga', { gwGo: 'other1' }], ['ga', { gwGo: '../x' }], ['ga', { r: 3 }], ['ga', { r: -1 }], ['ga', { r: 'a' }], ['ga', { r: 0.5 }]]) assert.equal((await go(R, u, 0, o)).ok, false, JSON.stringify(o));
  await player('gz'); assert.equal((await go(R, 'gz')).code, 'no_match'); assert.equal(await val(`rooms/${R.code}/gwb`), null);
  const a = await go(R, 'gb'); assert.equal(a.ok, true); assert.equal(a.go, clock + L.LEAD_MS); assert.match(a.grid, /^[A-Z]{16}$/); assert.match(a.salt, /^[0-9a-f]{12}$/);
  const all = [...solve(a.grid).keys()]; assert.equal(a.fp.length, all.length * fingerprint(a.salt, 'ABC').length); for (const w of all) assert.ok(a.fp.includes(fingerprint(a.salt, w))); assert.ok(!('tk' in a), 'no ticket in a match');
  tick(1200); const b = await go(R, 'ga'); assert.deepEqual([b.grid, b.salt, b.go], [a.grid, a.salt, a.go], 'the second asking: the same board, the same moment');
  const kept = JSON.stringify(await val(`rooms/${R.code}`)); for (const x of boardsOf(fb().pepper, { code: R.code, m: R.m, go: a.go }).slice(1)) assert.ok(!kept.includes(x.grid) && !kept.includes(x.salt), 'the next boards are nowhere in the room');
  assert.deepEqual(boardsOf(fb().pepper, { code: R.code, m: R.m, go: a.go })[0].grid, a.grid, 'the one with the fewest points comes first');
  // all of them at once, at a cold server: still one board
  const Q = await room(['ga', 'gb', 'gc', 'gd', 'ge', 'gf', 'gg', 'gh']), many = await Promise.all(Q.uids.map(u => go(Q, u))); assert.equal(new Set(many.map(x => `${x.grid}${x.go}`)).size, 1); assert.ok(many.every(x => x.ok));
});

test('TOO SOON: no next board before the round is over and told; no words before go + 80 s; how long to wait is said', async () => {
  const R = await room(['ga', 'gb']); assert.equal((await go(R, 'ga', 1)).code, 'no_round'); const G = await go(R); clock = G.go + 20_000; const w = words(G.grid);
  const e = await end(R, 'ga', 0, w); assert.deepEqual([e.ok, e.code, e.retry, e.retryAfter], [false, 'too_soon', true, RUN_MS - 20_000]); assert.equal(await val(`rooms/${R.code}/gw`), null);
  const s = await go(R, 'gb', 1); assert.equal(s.code, 'too_soon'); assert.ok(s.retry && s.retryAfter > 60_000); clock = G.go + RUN_MS + 100; assert.equal((await end(R, 'ga', 0, w)).ok, true); assert.equal((await end(R, 'gb', 0, '')).ok, true, 'no word found: said too');
  const t = await go(R, 'gb', 1); assert.equal(t.code, 'too_soon', 'the standings are not up long enough'); tick(t.retryAfter - 1); assert.equal((await go(R, 'gb', 1)).code, 'too_soon'); tick(1); const N = await go(R, 'gb', 1); assert.equal(N.ok, true); assert.notEqual(N.grid, G.grid);
});

test('THE WORDS: a forged word, a word off the board, a bent path, one found after the 80 s, one twice count nothing; the first list stands; a player who is not in the match writes nothing', async () => {
  const R = await room(['ga', 'gb']), G = await go(R), good = words(G.grid, 5); clock = G.go + RUN_MS + 200;
  const [w0, p0] = [...solve(G.grid)][0], off = 'ZZZZ.0123.5', bent = packWord(w0, p0.slice().reverse().concat(), 900), late = packWord([...solve(G.grid)][8][0], [...solve(G.grid)][8][1], RUN_MS + 9000);
  const a = await end(R, 'ga', 0, [...good, off, ...(bent.split('.')[1] === good[0].split('.')[1] ? [] : [bent]), late, good[1]]); assert.equal(a.n, 5); assert.equal(a.p, pts(good)); assert.ok(!('miss' in a), 'a match says nothing about missed words');
  const again = await end(R, 'ga', 0, words(G.grid, 40)); assert.deepEqual([again.n, again.again], [5, 1]);
  for (const junk of [undefined, null, 5, {}, 'a b c', 'x'.repeat(50_000)]) assert.equal((await gwEnd('gb', { gwEnd: R.m, code: R.code, r: 0, l: junk }, clock)).code, 'bad_log');
  await player('gz'); assert.equal((await end(R, 'gz', 0, good)).ok, false); assert.equal((await end(R, 'gb', 1, good)).ok, false, 'a round that is not open'); assert.deepEqual(Object.keys(await val(`rooms/${R.code}/gw/${R.m}`)), ['ga']);
});

test('A MATCH: every player is paid once from the words as the server judged them, whatever the host wrote; the same word scores for both', async () => {
  const us = ['ga', 'gb', 'gc'], x0 = await Promise.all(us.map(stats)), { R, B } = await match(us, (u, r, g) => words(g, u === 'gc' ? 2 : 6, u === 'gc' ? 9 : 0));
  const G = await val(`rooms/${R.code}/game`); assert.deepEqual(G.results.ga, G.results.gb, 'the same words: the same points'); assert.equal(G.results.ga.p, B.reduce((s, b) => s + pts(words(b.grid, 6)), 0));
  await ref(`rooms/${R.code}/game/results`).set({ ga: { p: 0, n: 0, lg: 0 }, gb: { p: 999, n: 99, lg: 9 }, gc: { p: 5000, n: 999, lg: 16 } });   // (a host who lies)
  const first = await report(R, 'gb'); assert.equal(first.status, 'counted'); const x1 = await Promise.all(us.map(stats)); for (let i = 0; i < 3; i++) { assert.ok(x1[i].xp > ((x0[i] || {}).xp || 0), us[i]); assert.equal(x1[i].g.glowany.p, 1); assert.ok(x1[i].st.n >= 1, 'the streak'); }
  assert.equal(x1[0].xp - ((x0[0] || {}).xp || 0), x1[1].xp - ((x0[1] || {}).xp || 0), 'the two who tied: the same pay'); assert.ok(x1[0].xp - ((x0[0] || {}).xp || 0) > x1[2].xp - ((x0[2] || {}).xp || 0), 'more than the third');
  for (const u of us) await report(R, u).catch(() => {}); assert.deepEqual(await Promise.all(us.map(stats)), x1, 'reported again by everybody: nothing moves');
  assert.doesNotMatch(JSON.stringify(await val('lb')) || '', /glowany/, 'on no board'); assert.ok(x1.every(s => !s.gwa), 'a match sets no personal best');
  // words that come after the end change nothing any more
  const late = await end(R, 'gc', 2, words(B[2].grid, 40)); assert.equal(late.again, 1); assert.deepEqual(await Promise.all(us.map(stats)), x1);
});

test('WHO COUNTS: a phone that never said a word is no player and is not paid; two good words = he counts, no pay; a dead line is judged late: shown points stay, the pay sees that he played', async () => {
  const { R } = await match(['ga', 'gb', 'gn', 'gt'], (u, r, g) => (u === 'gn' ? null : u === 'gt' ? (r === 0 ? words(g, 2) : null) : words(g, 5)));
  const n0 = (await stats('gn')) || {}, t0 = (await stats('gt')) || {}; const rep = await report(R); assert.equal(rep.status, 'counted'); assert.equal(((await stats('gn')) || {}).xp, n0.xp, 'silent: nothing'); assert.equal(((await stats('gt')) || {}).xp, t0.xp, 'two words: nothing');
  const rec = await val(`results/${R.code}_${R.m}`); assert.equal(rec.st, 'done'); assert.deepEqual(Object.keys(rec.o).sort(), [pidOf.ga, pidOf.gb].sort());
  // alone at last: the only one who played a match of two gets nothing for a room of ghosts
  const lone = await match(['ga', 'gn'], (u, r, g) => (u === 'gn' ? null : words(g, 5))), y0 = await stats('ga'); let out = null; try { out = await report(lone.R); } catch (e) { out = { code: e.code || e.message }; } const y1 = await stats('ga'); assert.equal((y1.w || 0) - (y0.w || 0), 0, `no win against nobody (${JSON.stringify(out).slice(0, 120)})`);
  // the line dead for two rounds, back before the end: his words are judged, count in no standings, and he is paid
  const W = {}, L2 = await match(['gb', 'gl'], (u, r, g) => { W[r] = g; return u === 'gl' && r < 2 ? null : words(g, 5); }, async (Q, r) => { if (r === 1) for (const k of [0, 1]) { const e = await end(Q, 'gl', k, words(W[k], 5)); assert.deepEqual([e.ok, e.lt, e.n], [true, 1, 5]); } });
  const G = await val(`rooms/${L2.R.code}/game`); assert.equal(G.results.gl.n, 5, 'only the round that came in time'); assert.equal((await report(L2.R, 'gl')).status, 'counted'); assert.ok((await stats('gl')).xp > 0);
});

test('THE LEAVER: gone after two rounds, seat and all: the others are paid, the round does not wait for him, and he is not lost', async () => {
  const { R } = await match(['ga', 'gb', 'gq'], (u, r, g) => (u === 'gq' && r === 2 ? null : words(g, 6)), async (Q, r) => { if (r === 1) await ref(`rooms/${Q.code}`).update({ 'players/gq': null, 'presence/gq': null }); });
  const W = await val(`rooms/${R.code}/gw/${R.m}`), B = await val(`rooms/${R.code}/gwb/${R.m}`); assert.ok(W.x[2] < B[2].go + RUN_MS + 1000, 'the third round closed at once'); const rep = await report(R); assert.equal(rep.status, 'counted'); const rec = await val(`results/${R.code}_${R.m}`); assert.ok(rec.o[pidOf.ga] && rec.o[pidOf.gb], 'both who stayed'); assert.ok((await stats('gq')) === null || (await stats('gq')).xp >= 0);
});

test('A HOST WHO REWRITES THE NIGHT: his own name alone in it, then everybody again: the match is paid once', async () => {
  const us = ['ha', 'hb'], { R } = await match(us, (u, r, g) => words(g, 6)), N = `rooms/${R.code}/night/${R.m}/p`, p = await val(N); await ref(N).set({ ha: 3 }); await report(R, 'ha').catch(() => {}); const x1 = await Promise.all(us.map(stats)); await ref(N).set(p); tick(120_000);
  for (const u of us) await report(R, u).catch(() => {}); const x2 = await Promise.all(us.map(stats)), keys = Object.keys((await val('results')) || {}).filter(k => k.startsWith(`${R.code}_`)); assert.deepEqual(keys, [`${R.code}_${R.m}`], 'one record'); assert.ok(x2.every(s => s.g.glowany.p === 1), 'one play each'); assert.ok(x1.every(s => !s || !s.g || s.g.glowany.p === 1));
});

test('A SHORT DROP AT THE BELL: whose line went a second ago still has the 4 s; the round does not close over him', async () => {
  const R = await room(['da', 'db']), G = await go(R); clock = G.go + RUN_MS + 150; await ref(`rooms/${R.code}/presence/db`).set({ v: 2, online: false, lastSeen: clock - 1000 }); assert.equal((await end(R, 'da', 0, words(G.grid, 4))).ok, true); assert.equal(await val(`rooms/${R.code}/gw/${R.m}/x`), null, 'not closed yet');
  tick(1500); const e = await end(R, 'db', 0, words(G.grid, 5)); assert.deepEqual([e.ok, e.n, e.lt], [true, 5, undefined]); assert.ok(await val(`rooms/${R.code}/gw/${R.m}/x/0`), 'now it is');
});

test('ALONE, THE PHONE LOCKED OVER THE END: the room ends by its clock and is reported before his words have come: "still being sealed", never refused for good; then paid', async () => {
  const R = await room(['gk']), G = await go(R); clock = G.go + RUN_MS + L.CLOSE_MS + L.HEAR_MS + 10; assert.equal((await host(R)).phase, 'final'); await assert.rejects(report(R), e => e.status === 425); tick(3000); assert.equal((await end(R, 'gk', 0, words(G.grid, 6))).ok, true); const rep = await report(R); assert.equal(rep.status, 'counted'); assert.equal((await stats('gk')).xp, 15);
});

test('ALONE: 15 XP, the streak, the private best (points, then words), what was missed; once; too short pays nothing and is no play; the fifth run of a day pays nothing more', async () => {
  const solo = async (n, o = {}) => { const R = await room(['gs']), G = await go(R); assert.match(G.tk, /^[0-9a-f]{40}$/); assert.equal((await go(R, 'gs', 1)).ok, false, 'one round only'); clock = G.go + RUN_MS + 100; const list = o.list ? o.list(G) : words(G.grid, n, o.from || 0), e = await end(R, 'gs', 0, list); await host(R); let rep = null; try { rep = await report(R); } catch (x) { rep = { err: x.code || x.message }; } tick(2000); return { R, G, e, rep, list }; };
  const a = await solo(8), s = await stats('gs'); assert.equal(a.rep.status, 'counted'); assert.equal(a.rep.outcome.xp.gain, 15); assert.equal(s.xp, 15); assert.equal(s.g.glowany.p, 1); assert.equal(s.st.n, 1); assert.deepEqual(s.gwa, { p: a.e.p, n: 8 }); assert.deepEqual(a.rep.outcome.gb.best, s.gwa); assert.equal(a.rep.outcome.gb.first, 1);
  assert.ok(Array.isArray(a.e.miss) && a.e.miss.length <= 3 && a.e.miss.every(w => w.length >= 5)); assert.deepEqual((await profileAction('gs', { action: 'me' }, '', clock)).stats.gwa, s.gwa, 'told to its owner'); assert.ok(!JSON.stringify(await val(`profiles/${pidOf.gs}`)).includes('gwa'));
  const mine = x => [x.xp, x.g, x.st, x.gwa, x.day]; await report(a.R).catch(() => {}); assert.deepEqual(mine(await stats('gs')), mine(s), 'asked again: nothing');
  const short = await solo(2); assert.equal(short.rep.outcome.skip, 'empty'); const s2 = await stats('gs'); assert.deepEqual([s2.xp, s2.g.glowany.p, s2.gwa], [15, 1, s.gwa]);
  const worse = await solo(3); assert.equal(worse.rep.status, 'counted'); assert.deepEqual((await stats('gs')).gwa, s.gwa, 'a smaller run leaves the best'); assert.ok(!worse.rep.outcome.gb.nb);
  await solo(5); const four = await solo(5); assert.deepEqual(four.rep.outcome.so, { n: 4, max: 4 }); const x4 = (await stats('gs')).xp, five = await solo(5); assert.equal((await stats('gs')).xp, x4, 'the fifth pays no more'); assert.equal(five.rep.status, 'counted');
});

test('THE HOLD (the daily\'s bars): a run no hand could do is paid, but sets no best, and nothing goes to any list', async () => {
  // (another suite may have left its own held list in this database: what counts is that this run adds nothing to any)
  const held = async () => JSON.stringify(Object.entries((await val('/')) || {}).filter(([k]) => /held/i.test(k))), was = await held(), R = await room(['gm']), G = await go(R); clock = G.go + RUN_MS + 100; const all = [...solve(G.grid)].map(([w, p], i) => packWord(w, p, 500 + i * 300)).slice(0, 200), e = await end(R, 'gm', 0, all); assert.ok(e.ok && e.n > 50); await host(R); const rep = await report(R); assert.equal(rep.status, 'counted'); const s = await stats('gm'); assert.equal(s.xp, 15); assert.equal(s.gwa, undefined); assert.equal(rep.outcome.gb.best, null); assert.equal(await held(), was);
});

test('A SECOND START of a counted run, and a room built by hand: nothing', async () => {
  const R = await room(['gs']), G = await go(R); clock = G.go + RUN_MS + 100; await end(R, 'gs', 0, words(G.grid, 6)); await host(R); await report(R); const s = await stats('gs');
  await ref(`rooms/${R.code}`).update({ gw: null, gwb: null, 'game/phase': 'play', 'game/results': null }); assert.equal((await go(R)).code, 'again'); assert.deepEqual(await stats('gs'), s);
  const F = await room(['gs']); await ref(`rooms/${F.code}/game`).update({ phase: 'final', results: { gs: { p: 500, n: 90, lg: 9 } } }); await assert.rejects(report(F)); assert.deepEqual(await stats('gs'), s, 'results with no words behind them');
});

test('THE ROOM IS GONE when the signal is back: the signed ticket stands for the board; counted once; a forged ticket, another player\'s, or one from last week: nothing', async () => {
  const R = await room(['gr']), G = await go(R); clock = G.go + RUN_MS + 100; const l = words(G.grid, 7), tk = { go: G.go, tk: G.tk }; await ref(`rooms/${R.code}`).remove(); tick(20 * 60_000);
  for (const bad of [{ go: G.go, tk: '0'.repeat(40) }, { go: G.go + 1, tk: G.tk }, {}]) assert.equal((await end(R, 'gr', 0, l, bad)).code, 'no_match'); await player('gz'); assert.equal((await end(R, 'gz', 0, l, tk)).code, 'no_match');
  const e = await end(R, 'gr', 0, l, tk); assert.deepEqual([e.ok, e.late, e.n], [true, 1, 7]); const rep = await report(R); assert.equal(rep.status, 'counted'); const s = await stats('gr'); assert.equal(s.xp, 15); assert.deepEqual(s.gwa, { p: e.p, n: 7 });
  assert.equal((await end(R, 'gr', 0, words(G.grid, 30), tk)).again, 1); await report(R).catch(() => {}); assert.deepEqual(await stats('gr'), s, 'never twice');
  const O = await room(['gr']), H = await go(O); await ref(`rooms/${O.code}`).remove(); clock = H.go + BB_LATE_MS + RUN_MS + 5000; assert.equal((await end(O, 'gr', 0, words(H.grid, 7), { go: H.go, tk: H.tk })).code, 'too_old');
});
