// BORDERLINE MULTIPLAYER 2B — A MATCH AND WHAT IT PAYS on the emulators (/api/report, no browser; docs/borderline.md "WHAT A MATCH PAYS"): 2 and 8 players, a tie, a leaver, a silent one, an idle phone, a host who writes something else, a round of
// ten, a match reported by everybody and twice, the switch off, solo. NOBODY GETS XP HE DID NOT EARN, and a match pays what a match of the other games pays.
//   cd tests/integration && node --test borderline-match.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { processReport } from '../../api/report.js';
import { XP } from '../../js/core/ranks.js';
import { extractMatch } from '../../js/core/match-report.js';
import { nightPoints } from '../../js/core/night.js';
import { play, right } from '../fixtures/borderline-match.mjs';
import { FIND_AT, limitOf } from '../../js/games/borderline/match/logic.js';

let clock = Date.UTC(2026, 11, 26, 20, 0, 0), roomN = 0, who = 0;      // a fixed test clock
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'members', 'progress', 'logstats', 'pfr', 'seats'], FLIPS = ['testReportAll', 'testBorderlineCounts', 'testHostTrustOff'];
before(async () => { await ref('/').update(Object.fromEntries([...NODES, ...FLIPS].map(n => [n, null]))); });
after(async () => { await ref('/').update(Object.fromEntries(FLIPS.map(n => [n, null]))); await deleteApp(fb().app); });

const people = async n => Promise.all(Array.from({ length: n }, async () => { const u = `bl-${++who}`; await profileAction(u, { action: 'ensure', name: `BL${String.fromCharCode(65 + who % 26)}${String.fromCharCode(65 + (who / 26 | 0))}X`, avatar: 'bolt', color: 'cyan' }, '', clock - 86_400_000); return u; }));
/** a match somebody played (tests/fixtures), put where the phones leave it: the room, the marks, the envelopes, the night's record → { code, matchId, uids, R } · `edit(game, night)`: what a host writes instead · `left`: seats that are gone */
async function seed(o = {}, { edit = null, left = [], drop = [] } = {}) {
  const n = o.n || 3, uids = await people(n), code = `B${String.fromCharCode(65 + (++roomN / 26 | 0))}${String.fromCharCode(65 + roomN % 26)}L`, matchId = `bl${roomN}x`; clock += 3 * 3600_000;
  const R = play({ ...o, matchId, start: clock - 30 * 60_000 }), swap = v => JSON.parse(JSON.stringify(v).replace(/"u(\d)"/g, (_, i) => `"${uids[i]}"`)), game = swap(R.game), at = Math.max(...Object.values(R.seal).flatMap(s => Object.values(s).map(e => e.at)).concat(R.game.fa || 0)) + 1000; clock = Math.max(clock, at + 1000);
  const x = extractMatch(game), night = { g: 'borderline', at, p: nightPoints(Object.entries(x.rows).map(([uid, r]) => ({ uid, rank: r.rank })), { solo: false }), n: {} }; if (edit) edit(game, night, uids);
  const marks = swap({ ...R.done, ready: R.ready }), seal = swap(R.seal); for (const d of drop) delete seal[d[0]][uids[d[1]]];
  await ref(`rooms/${code}`).set({ meta: { hostId: uids[0], status: 'playing', createdAt: at - 3600_000 }, players: Object.fromEntries(uids.filter((_, i) => !left.includes(i)).map((u, i) => [u, { name: u, color: 'cyan', avatar: 'bolt', joinedAt: i }])), game, bl: { [matchId]: marks }, night: { [matchId]: night } });
  await ref(`seal/${code}/bl/${matchId}`).set(seal); return { code, matchId, uids, R, game };
}
const report = (u, m, now = clock) => processReport(u, { code: m.code, matchId: m.matchId, snap: m.game }, now), xpOf = async u => { const s = await val(`pstats/${await val(`uids/${u}`)}`); return { xp: (s && s.xp) || 0, st: (s && s.st && s.st.n) || 0, p: (s && s.g && s.g.borderline && s.g.borderline.p) || 0, w: (s && s.g && s.g.borderline && s.g.borderline.w) || 0 }; };
const refused = async (p, code) => { try { await p; } catch (e) { assert.equal(e.code, code, e.message); return; } assert.fail(`expected ${code}`); };
/** nobody has anything of it, and no record says it was counted */
const nothing = async m => { for (const u of m.uids) assert.deepEqual(await xpOf(u), { xp: 0, st: 0, p: 0, w: 0 }, u); assert.equal(await val(`results/${m.code}_${m.matchId}`), null); };
const first = (g, u, j, k) => ({ ms: 1500 + j * 400, a: j === 0 || k % (j + 1) ? right(g, k) : k === FIND_AT ? ',,,,' : (right(g, k) + 1) % 4 });

test('three players, everybody\'s phone reports: each is paid once, what a match of the other games pays; the winner more; a streak day; no board row', async () => {
  const m = await seed({ n: 3, seed: 'three', say: first }), out = await Promise.all(m.uids.map(u => report(u, m).catch(e => e))); assert.ok(out.some(r => r.status === 'counted'), JSON.stringify(out)); for (const u of m.uids) await report(u, m).catch(() => {});
  const got = await Promise.all(m.uids.map(xpOf)); assert.ok(got.every(g => g.p === 1 && g.st === 1), JSON.stringify(got)); assert.deepEqual(got.map(g => g.w), [1, 0, 0]); assert.ok(got[0].xp > got[2].xp && got[2].xp > got[1].xp && got[1].xp >= XP.played, `first, third, second: ${JSON.stringify(got)}`);
  const o = (await report(m.uids[0], m)).outcome; assert.equal(o.gid, 'borderline'); assert.equal(o.n, 3); assert.equal(o.win, true); assert.deepEqual(o.pbs || [], []); assert.deepEqual(o.ranks || [], [], 'no record, no place on a board');      // (the second report reads the stored outcome: the database keeps no empty list)
  const lb = (await val('lb')) || {}; assert.deepEqual(Object.keys(lb).filter(k => /borderline/.test(k)), [], 'NO LEADERBOARD');
});
test('a round of ten pays exactly what the full game pays; two players: 95 for the winner, as in every other game', async () => {
  const full = await seed({ n: 2, seed: 'a', say: first }), ten = await seed({ n: 2, what: 'europe', seed: 'a', say: first }); await report(full.uids[1], full); await report(ten.uids[0], ten);
  const F = await Promise.all(full.uids.map(xpOf)), T = await Promise.all(ten.uids.map(xpOf)); assert.deepEqual(T, F); assert.equal(F[0].xp, XP.played + XP.win + XP.newGame);
});
test('eight players, one of them left half-way, one never answered, one phone lay on the table: six and the leaver are paid', async () => {
  const say = (g, u, j, k) => (j === 6 ? null : j === 5 ? { ms: 1e9 } : first(g, u, j, k)), m = await seed({ n: 8, seed: 'eight', say, off: (u, k) => u === 'u7' && k > 8 }, { left: [7] }); const r = await report(m.uids[1], m); assert.equal(r.status, 'counted'); assert.equal(r.outcome.n, 6);
  const got = await Promise.all(m.uids.map(xpOf)); assert.deepEqual(got.map(g => g.p), [1, 1, 1, 1, 1, 0, 0, 1], 'who answered in a third of the steps; the silent one and the idle phone: nothing, not even the day\'s streak'); assert.equal(got[5].xp + got[6].xp + got[5].st + got[6].st, 0);
});
test('two players and one of them idle: nobody is paid ("no second player"); with a third who plays, the two who did are', async () => {
  const idle = (g, u, j, k) => (j === 1 ? { ms: 1e9 } : first(g, u, j, k)), two = await seed({ n: 2, seed: 'idle', say: idle }); await refused(report(two.uids[0], two), 'unverifiable'); await refused(report(two.uids[1], two), 'not_in_match'); await nothing(two);
  const three = await seed({ n: 3, seed: 'idle', say: idle }); assert.equal((await report(three.uids[2], three)).outcome.n, 2); assert.deepEqual((await Promise.all(three.uids.map(xpOf))).map(g => g.p), [1, 0, 1]);
});
test('A FRIEND WHO LEAVES a match of two (Ben, Dec 26): after no answer nobody is paid; after ONE real answer he counts as the second player and the one who stays is paid like any winner of two, he himself nothing; after half of it both are', async () => {
  const say = (g, u, j, k) => ({ ms: 1500 + j * 400, a: right(g, k) }), gone = from => ({ n: 2, seed: 'gone', say, off: (u, k) => u === 'u1' && k >= from });
  const none = await seed(gone(0), { left: [1] }); await refused(report(none.uids[0], none), 'unverifiable'); await nothing(none);
  const one = await seed(gone(1), { left: [1] }), r = await report(one.uids[0], one); assert.equal(r.status, 'counted'); assert.equal(r.outcome.n, 2); assert.equal(r.outcome.win, true); assert.deepEqual([(await xpOf(one.uids[0])).xp, await xpOf(one.uids[1])], [XP.played + XP.win + XP.newGame, { xp: 0, st: 0, p: 0, w: 0 }]);
  const half = await seed(gone(8), { left: [1] }); assert.equal((await report(half.uids[0], half)).outcome.n, 2); assert.deepEqual((await Promise.all(half.uids.map(xpOf))).map(g => [g.p, g.w]), [[1, 1], [1, 0]]);
  const stays = await seed(gone(1)); await refused(report(stays.uids[1], stays), 'not_in_match'); assert.equal((await report(stays.uids[0], stays)).outcome.n, 2, 'he may sit there still: the same');
  const ten = await seed({ ...gone(1), what: 'africa' }, { left: [1] }); assert.equal((await report(ten.uids[0], ten)).outcome.n, 2, 'a round of ten: the same');
});
test('a tie: both have won, both are paid the same', async () => {
  const m = await seed({ n: 3, what: 'asia', seed: 'tie', say: (g, u, j, k) => ({ ms: 2000, a: j === 2 ? (right(g, k) + 1) % 4 : right(g, k) }) }); await report(m.uids[2], m); const got = await Promise.all(m.uids.map(xpOf)); assert.deepEqual(got.map(g => g.w), [1, 1, 0]); assert.equal(got[0].xp, got[1].xp);
});
test('THE HOST WRITES SOMETHING ELSE: another result, another winner, invented players, a player left out, no times, a seal gone: nobody gets anything', async () => {
  const flat = (g, k) => (k === FIND_AT ? { a: ',,,,', t: limitOf(k), r: '00000' } : { a: -1, t: limitOf(k), r: 0 }), other = (g, k) => (k === FIND_AT ? '11111' : 1), steps = g => Object.keys(g.res).map(Number);
  const points = (game, night) => { const x = extractMatch(game); night.p = nightPoints(Object.entries(x.rows).map(([uid, r]) => ({ uid, rank: r.rank })), { solo: false }); };
  const cases = {
    'every answer of his called right': [(g, n, U) => { for (const k of steps(g)) g.res[k][U[2]].r = other(g, k); points(g, n); }], 'only the night\'s record says he won': [(g, n, U) => { n.p = { [U[2]]: 3, [U[1]]: 2, [U[0]]: 1 }; }],
    'the winner\'s answers wiped out': [(g, n, U) => { for (const k of steps(g)) g.res[k][U[0]] = flat(g, k); points(g, n); }], 'an invented player who beat everybody': [(g, n, U) => { g.participants.ghost = true; for (const k of steps(g)) g.res[k].ghost = { a: g.res[k][U[0]].a, t: 1, r: other(g, k) }; points(g, n); }],
    'the winner left out': [(g, n, U) => { delete g.participants[U[0]]; for (const k of steps(g)) delete g.res[k][U[0]]; points(g, n); }], 'no times': [g => { delete g.tms; }], 'a step missing': [(g, n) => { delete g.res[7]; points(g, n); }], 'a round of ten out of the full game': [(g, n) => { g.settings = { what: 'world' }; for (const k of steps(g)) if (k > 9) { delete g.res[k]; delete g.tms[k]; } points(g, n); }], 'a mark without its seal': [null, [[4, 1]]],
  };
  for (const [what, [edit, drop]] of Object.entries(cases)) { const m = await seed({ n: 3, seed: 'forged', say: first }, { edit, drop }); for (const u of m.uids) await refused(report(u, m), what === 'the winner left out' && u === m.uids[0] ? 'not_in_match' : 'mismatch').catch(e => { throw new Error(`${what}: ${e.message}`); }); await nothing(m); }
  assert.ok((await val('logstats/wreck')).n >= 9, 'counted, never a row in the error log');
});
test('an invented player who never played changes nothing: the real ones are paid as if it were not there', async () => {
  const m = await seed({ n: 2, seed: 'ghost', say: first }, { edit: (g, n) => { g.participants.ghost = true; n.p.ghost = 1; for (const k of Object.keys(g.res)) g.res[k].ghost = Number(k) === FIND_AT ? { a: ',,,,', t: limitOf(10), r: '00000' } : { a: -1, t: limitOf(Number(k)), r: 0 }; } });
  assert.equal((await report(m.uids[0], m)).outcome.n, 2);
});
test('after a rematch the match can\'t be judged any more: the host\'s word alone pays nobody', async () => {
  const m = await seed({ n: 2, seed: 'gone', say: first }); await ref(`rooms/${m.code}/game`).set({ id: 'borderline', matchId: 'next1', phase: 'ready' }); await refused(report(m.uids[1], m), 'mismatch'); await nothing(m);
});
test('THE SWITCH OFF: judged, "would count", nothing written; a forged one is refused without a trace too', async () => {
  await ref('testBorderlineCounts').set(false); const m = await seed({ n: 2, seed: 'off', say: first }), was = await val('logstats/wreck'), r = await report(m.uids[0], m); assert.equal(r.status, 'would_count'); assert.equal(r.outcome.none, true); assert.equal(r.outcome.would.xp, XP.played + XP.win + XP.newGame); await nothing(m);
  const f = await seed({ n: 2, seed: 'off', say: first }, { edit: g => { delete g.tms; } }); await refused(report(f.uids[0], f), 'mismatch'); await nothing(f); assert.deepEqual(await val('logstats/wreck'), was); await ref('testBorderlineCounts').set(null); assert.equal((await report(m.uids[0], m)).status, 'counted', 'on again: it counts');
});
test('SOLO NEVER COUNTS: a room of one that says it is over is refused', async () => {
  const [u] = await people(1), code = 'BSLO', matchId = 'solo1'; await ref(`rooms/${code}`).set({ meta: { hostId: u }, players: { [u]: { name: 'ONE' } }, game: { id: 'borderline', matchId, mode: 'solo', phase: 'final', participants: { [u]: true } }, night: { [matchId]: { g: 'borderline', at: clock, p: { [u]: 0 } } } });
  await refused(report(u, { code, matchId, game: null }), 'unverifiable'); await nothing({ uids: [u], code, matchId });
});
