// COAST CLEAR ANY TIME — THE SERVER HALF on the emulators (/api, no browser; docs/coastclear.md "ANY TIME"): THE START (seat · rules · level · once · the seed is the server's), THE
// END (once; the room there or gone: the signed ticket), the report (only the replayed run), the private bests, XP + the streak, an empty caught run, and THE CHEATS. Every player here is a plain one: no owner, no test switch.
//   cd tests/integration && node --test ccsolo-server.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
import './kit/suite-lock.mjs';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { processReport, ccStart, ccEnd, BB_LATE_MS } from '../../api/report.js';
import { profileAction } from '../../api/profile.js';
import { RULES, boardOf } from '../../js/games/ccsolo/logic.js';
import { movesOf, caughtMoves } from '../fixtures/ccsolo-play.mjs';

const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'progress', 'seats', 'switches', 'testAdmins', 'testBotblitzCounts', 'testReportAll', 'testHostTrustOff', 'pfr', 'dly'];
let clock = Date.UTC(2026, 11, 26, 18, 0, 0), codeN = 0;   // (a fixed test clock)
const tick = (ms = 60_000) => (clock += ms);
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); });
after(async () => { await deleteApp(fb().app); });
async function player(uid, name, owner = false) { await profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', clock); const pid = await val(`uids/${uid}`); if (owner) await ref(`testAdmins/${pid}`).set(true); return pid; }
async function room(uid, lv = 'easy') {
  const code = `C${String.fromCharCode(65 + Math.floor(codeN / 26) % 26)}${String.fromCharCode(65 + codeN % 26)}Z`, m = `ccm${codeN}`; codeN++;
  await ref(`rooms/${code}`).set({ meta: { hostId: uid, status: 'playing', createdAt: clock, activeAt: clock }, players: { [uid]: { name: uid.toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: 0 } }, game: { id: 'ccsolo', matchId: m, mode: lv, settings: { mode: lv }, phase: 'play', phaseStartAt: clock, participants: { [uid]: true } } });
  return { code, m, uid, lv };
}
const go = (R, o = {}) => ccStart(R.uid, { ccGo: R.m, code: R.code, lv: R.lv, rs: RULES, ...o }, clock);
const parcel = (R, G, l, t, o = {}) => ({ ccEnd: R.m, code: R.code, l: l.join(' '), t, lv: G.lv, go: G.go, sd: G.seed, rs: G.rs, tk: G.tk, ...o });
const podium = R => ref(`rooms/${R.code}`).update({ 'game/phase': 'final', 'game/phaseStartAt': clock, [`game/results/${R.uid}`]: { o: 'clear', s: 1, lv: 'expert', d: 99 }, [`night/${R.m}`]: { g: 'ccsolo', at: clock, p: { [R.uid]: 0 }, n: { [R.uid]: 'X' } } });
const report = R => processReport(R.uid, { code: R.code, matchId: R.m }, clock);
const pstats = pid => val(`pstats/${pid}`);
/** a whole run: `t` = the phone's own ms at the last dig · late = how long its end was on its way */
async function whole(uid, { lv = 'easy', t = 60_000, late = 300, play = b => movesOf(b).moves, end = {}, x = null } = {}) {
  const R = await room(uid, lv), G = await go(R); assert.equal(G.ok, true, G.code); const l = play(boardOf(G.seed, lv)); tick(t + late); if (x) await x(R, G);
  const e = await ccEnd(uid, parcel(R, G, l, t, end), clock); await podium(R); let rep = null, err = null; try { rep = await report(R); } catch (q) { err = q; } tick(1000); return { R, G, l, t, e, rep, err };
}

test('THE START: the seat, the rules, the level, once — the seed is the server\'s, new every time; any player may start it', async () => {
  await player('cc-own', 'BENNO'); const R = await room('cc-own', 'expert');
  assert.deepEqual(await go(R, { rs: RULES + 1 }), { ok: false, code: 'old_rules', rs: RULES });
  for (const bad of [{ lv: 'hard' }, { lv: 'constructor' }, { lv: null }, { code: 'ZZZQ' }, { code: 'zz' }, { ccGo: '../x' }, { ccGo: 'other1' }]) assert.equal((await go(R, bad)).code, 'no_match', JSON.stringify(bad));
  assert.equal((await ccStart('cc-other', { ccGo: R.m, code: R.code, lv: 'easy', rs: RULES }, clock)).code, 'no_match', 'no seat'); assert.equal(await val(`rooms/${R.code}/cs`), null);
  const a = await go(R); assert.ok(a.ok && a.go === clock && a.lv === 'expert' && /^c[0-9a-f]{24}$/.test(a.seed)); assert.deepEqual(await val(`rooms/${R.code}/cs/${R.m}/cc-own`), { go: clock, sd: a.seed, lv: 'expert', rs: RULES });
  tick(5000); assert.deepEqual(await go(R), a, 'asked again at once (its answer was lost): the same start'); assert.equal((await go(R, { lv: 'easy' })).code, 'again', 'never another level for it'); tick(11_000); assert.equal((await go(R)).code, 'again', 'a second start after 15 s: no');
  assert.notEqual((await go(await room('cc-own', 'expert'))).seed, a.seed);
  await player('cc-str', 'STRANGE'); assert.equal((await go(await room('cc-str'))).ok, true, 'a stranger too'); assert.equal(await val('testAdmins'), null); assert.equal(await val('testReportAll'), null);
});

test('A CLEAR: counted once — 15 XP, the streak, the level\'s first best (private); what the room says is never read; the same end + report again move nothing', async () => {
  const pid = await player('cc-own', 'BENNO'), W = await whole('cc-own', { t: 60_400 }); assert.deepEqual(W.e, { ok: true }); assert.equal(W.err, null); assert.equal(W.rep.status, 'counted');
  assert.deepEqual(W.rep.outcome.cb, { lv: 'easy', s: 60, best: 60, nb: 1, first: 1 }); assert.deepEqual(W.rep.outcome.so, { n: 1, max: 4 });
  const s = await pstats(pid); assert.deepEqual(s.ccb, { e: 60 }); assert.equal(s.g.ccsolo.p, 1); assert.ok(s.st && s.st.n === 1); assert.deepEqual(Object.keys(s.b || {}).filter(k => /cc/.test(k)), []);
  const d = await val(`results/${W.R.code}_${W.R.m}_cs`); assert.equal(d.st, 'done'); assert.deepEqual(d.ct, [60_400, 60_700], 'both clocks kept');
  assert.deepEqual(await ccEnd('cc-own', parcel(W.R, W.G, W.l, 1000), clock), { ok: true, again: 1 }); const r2 = await report(W.R); assert.equal(r2.status, 'done'); assert.deepEqual(await pstats(pid), s, 'nothing moved');
  assert.deepEqual((await profileAction('cc-own', { action: 'me' }, '', clock)).stats.ccb, { e: 60 }, 'told to its owner');
  const raw = JSON.stringify(await val('lb')); assert.doesNotMatch(raw || '', /ccsolo|ccb/, 'on no board'); assert.equal(JSON.stringify(await val(`profiles/${pid}`)).includes('ccb'), false, 'not on the profile others read');
});

test('THE BESTS: an equal time is no new best, a slower one leaves it, a faster one takes it, another level is its own; a slow line costs nothing', async () => {
  const pid = await player('cc-own', 'BENNO');
  assert.deepEqual((await whole('cc-own', { t: 59_600 })).rep.outcome.cb, { lv: 'easy', s: 60, best: 60, was: 60 });
  assert.deepEqual((await whole('cc-own', { t: 75_000 })).rep.outcome.cb, { lv: 'easy', s: 75, best: 60, was: 60 });
  assert.deepEqual((await whole('cc-own', { t: 48_000, late: 240_000 })).rep.outcome.cb, { lv: 'easy', s: 48, best: 48, nb: 1, was: 60 });
  assert.deepEqual((await whole('cc-own', { lv: 'expert', t: 50_000, play: b => movesOf(b, { spots: 2 }).moves })).rep.outcome.cb, { lv: 'expert', s: 110, best: 110, nb: 1, first: 1 });
  const s = await pstats(pid); assert.deepEqual(s.ccb, { e: 48, x: 110 });
});

test('CAUGHT: 20 s + 10 digs = a run (its XP, no best); three quick wrong digs = EMPTY: no XP, no streak, none of the four, no play', async () => {
  const pid = await player('cc-new', 'NEWBIE'), E = await whole('cc-new', { t: 2500, play: b => caughtMoves(b, 0) }); assert.equal(E.rep.outcome.skip, 'empty');
  const s0 = (await pstats(pid)) || {}; assert.ok(!(s0.xp > 0) && !(s0.g && s0.g.ccsolo) && !(s0.st && s0.st.n)); 
  const W = await whole('cc-new', { t: 25_000, play: b => caughtMoves(b, 10) }); assert.deepEqual(W.rep.outcome.so, { n: 1, max: 4 }, 'the first of the four'); assert.equal(W.rep.outcome.cb.best, null); assert.equal((await pstats(pid)).ccb, undefined);
});

test('THE ROOM IS GONE (BACK TO LEVELS with no signal): the signed ticket — checked, paid once, its best kept; also with BOT BLITZ\'s switch off; a lost node; days later: too old', async () => {
  const pid = await player('cc-gone', 'GONER'); await ref('switches/botblitz').set(false);
  const R = await room('cc-gone', 'normal'), G = await go(R), l = movesOf(boardOf(G.seed, 'normal')).moves; tick(70_000); await ref(`rooms/${R.code}`).remove(); tick(600_000);
  const P = parcel(R, G, l, 69_000); assert.deepEqual(await ccEnd('cc-gone', P, clock), { ok: true, late: 1 }); const r = await report(R); assert.deepEqual(r.outcome.cb, { lv: 'normal', s: 69, best: 69, nb: 1, first: 1 }); assert.ok(r.outcome.xp.gain > 0);
  const s = await pstats(pid); assert.deepEqual(await ccEnd('cc-gone', { ...P, o: 1 }, clock), { ok: true, again: 1 }); await report(R); assert.deepEqual(await pstats(pid), s, 'paid once'); await ref('switches').remove();
  const Q = await room('cc-gone', 'easy'), g2 = await go(Q), l2 = movesOf(boardOf(g2.seed, 'easy')).moves; await ref(`rooms/${Q.code}`).remove(); clock += BB_LATE_MS + 864e5; assert.equal((await ccEnd('cc-gone', parcel(Q, g2, l2, 1000), clock)).code, 'too_old');
});

test('THE CHEATS: a time under no clock, an end before it was played, changed moves, another board, a stolen or changed ticket, no start at all — nothing is paid', async () => {
  const pid = await player('cc-bad', 'CHEAT'); const base = await pstats(pid);
  const bad = async (o, why) => { const W = await whole('cc-bad', o); assert.ok(W.err || !W.rep || !W.rep.outcome || !W.rep.outcome.xp, `${why}: ${JSON.stringify(W.rep)}`); const s = await pstats(pid); assert.equal((s || {}).xp || 0, (base || {}).xp || 0, why); assert.equal((s || {}).ccb, undefined, why); };
  await bad({ t: 60_000, late: -30_000 }, 'a phone clock past the server\'s own'); await bad({ play: b => movesOf(b).moves.slice(1) }, 'moves left out'); await bad({ play: () => movesOf(boardOf('mine', 'easy')).moves }, 'a board of its own');
  const R = await room('cc-bad'), G = await go(R), l = movesOf(boardOf(G.seed, 'easy')).moves; tick(60_000); await ref(`rooms/${R.code}`).remove(); const P = parcel(R, G, l, 50_000);
  for (const o of [{ tk: '0'.repeat(40) }, { go: G.go - 9e5 }, { sd: 'mine' }, { lv: 'expert' }, { ccEnd: 'ccother' }, { tk: undefined }]) assert.equal((await ccEnd('cc-bad', { ...P, ...o }, clock)).code, 'no_match', JSON.stringify(o));
  await player('cc-thief', 'THIEF'); assert.equal((await ccEnd('cc-thief', P, clock)).code, 'no_match', 'another player\'s ticket');
  for (const o of [{ l: '' }, { l: 'x' }, { t: -1 }, { t: '5' }]) assert.equal((await ccEnd('cc-bad', { ...P, ...o }, clock)).code, 'bad_log'); assert.equal(await val(`results/${R.code}_${R.m}_cs`), null);
  const N = await room('cc-bad'); await podium(N); await assert.rejects(() => report(N)); assert.equal(((await pstats(pid)) || {}).xp || 0, (base || {}).xp || 0);
});
