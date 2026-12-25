// BOT BLITZ P4A — THE SERVER HALF on the emulators (/api, no browser; docs/botblitz.md "THE PROOF" · "THE BOARD"): THE GO (seat · RULES · once · the seed), THE END (once,
//   the room there or gone: the signed ticket), the report (only the replayed score), too fast / late / held → the HELD LIST → RELEASE, the switch, the owner's gate, a new
//   best / a worse run, and THE CHEATS: a made-up score, a changed log, another seed, a stolen or changed ticket, the same log twice.
//   cd tests/integration && node --test botblitz-server.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
import './kit/suite-lock.mjs';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { processReport, bbStart, bbEnd, BB_LATE_MS } from '../../api/report.js';
import { profileAction } from '../../api/profile.js';
import { boardQuery } from '../../api/board.js';
import { heldList, heldRelease } from '../../api/_lib/held.js';
import { clearBoardCache } from '../../api/_lib/lb.js';
import { createRun, steer, step, isOver, resultOf } from '../../js/games/botblitz/engine.js';
import { autopilot } from '../../js/games/botblitz/bot.js';
import { RULES } from '../../js/games/botblitz/tuning.js';
import { BOARD, HOLD } from '../../js/games/botblitz/lines.js';
import { packLog, sealOf } from '../../js/games/botblitz/runlog.js';
import { extractMatch } from '../../js/core/match-report.js';
import { nightPoints } from '../../js/core/night.js';
import { lengthMs, CLOCK, STARTS } from '../../api/_lib/botblitz.js';

const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'progress', 'seats', 'ffheld', 'switches', 'testAdmins', 'testBotblitzCounts', 'testReportAll', 'testHostTrustOff', 'pfr'];
let clock = Date.UTC(2026, 11, 25, 18, 0, 0), codeN = 0;   // (a fixed test clock)
const tick = (ms = 60_000) => (clock += ms);
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); });
after(async () => { await deleteApp(fb().app); });

/** a player with a profile; the hidden game counts for the OWNER alone (testAdmins on the emulators) */
async function player(uid, name, owner = true) { await profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', clock); const pid = await val(`uids/${uid}`); if (owner) await ref(`testAdmins/${pid}`).set(true); return pid; }
async function room(uid, m = 'bbmatch1') {
  const code = `B${String.fromCharCode(65 + Math.floor(codeN / 26) % 26)}${String.fromCharCode(65 + codeN % 26)}Z`; codeN++;
  await ref(`rooms/${code}`).set({ meta: { hostId: uid, status: 'playing', createdAt: clock, activeAt: clock }, players: { [uid]: { name: uid.toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: 0 } }, game: { id: 'botblitz', matchId: m, mode: 'solo', phase: 'play', settings: {}, participants: { [uid]: true } } });
  return { code, m, uid };
}
/** the run the phone plays on that seed (`wrong`: the tick from which it walks into every bad gate) */
function play(seed, { wrong = 900 } = {}) { const r = createRun({ seed }); while (!isOver(r)) { steer(r, autopilot(r, { from: r.cx, rate: 90, worst: r.t > wrong })); step(r); } return r; }
const parcel = (R, G, run, o = {}) => { const l = packLog(run.log), res = resultOf(run); return { bbEnd: R.m, code: R.code, l, t: res.ticks, w: run.word || sealOf(l, res), go: G.go, sd: G.seed, rs: G.rs, tk: G.tk, ...o }; };
/** the room as the host leaves it at the end (its numbers are the phone's own: never read for the score) */
const podium = (R, s = 99_999_999) => ref(`rooms/${R.code}`).update({ 'game/phase': 'final', 'game/phaseStartAt': clock, [`game/results/${R.uid}`]: { s, t: 5, p: 5, z: 7 }, [`night/${R.m}`]: { g: 'botblitz', at: clock, p: { [R.uid]: 0 }, n: { [R.uid]: R.uid.toUpperCase() } } });
const report = R => processReport(R.uid, { code: R.code, matchId: R.m }, clock);
const go = (R, o = {}) => bbStart(R.uid, { bbGo: R.m, code: R.code, rs: RULES, ...o }, clock);
const best = async pid => ((await val(`pstats/${pid}/b/${BOARD}`)) || {}).a || 0;
/** GO → a run → END → the report, in the server's time; `x` = what the cheat changes on the way */
async function whole(uid, { wrong = 900, late = 700, end = {}, m = `bb${codeN}x${uid.length}`, x = null } = {}) {
  const R = await room(uid, m), G = await go(R); assert.equal(G.ok, true, G.code); const run = play(G.seed, { wrong });
  tick(lengthMs(run.t) + late); if (x) await x(R, G, run); const e = await bbEnd(uid, parcel(R, G, run, end), clock); await podium(R); let rep = null, err = null; try { rep = await report(R); } catch (q) { err = q; }
  tick(120_000); return { R, G, run, res: resultOf(run), e, rep, err };
}

test('THE GO: the seat, the RULES, once — the seed is the server’s; HELLO writes nothing; a stranger’s run is never counted (the game is hidden)', async () => {
  const pid = await player('bb-own', 'BENNO'), R = await room('bb-own');
  assert.deepEqual(await go(R, { bbGo: '' }), { ok: true, rs: RULES }); assert.equal(await val(`rooms/${R.code}/bb`), null);
  assert.deepEqual(await go(R, { rs: RULES - 1 }), { ok: false, code: 'old_rules', rs: RULES }); assert.equal((await go(R, { rs: undefined })).code, 'old_rules');
  assert.equal((await bbStart('bb-other', { bbGo: R.m, code: R.code, rs: RULES }, clock)).code, 'no_match', 'no seat'); assert.equal((await go(R, { code: 'ZZZQ' })).code, 'no_match'); assert.equal((await go(R, { bbGo: '../x' })).code, 'no_match');
  const a = await go(R); assert.ok(a.ok && a.seed && a.go === clock && a.rs === RULES); assert.deepEqual(await val(`rooms/${R.code}/bb/${R.m}/bb-own`), { go: clock, sd: a.seed, rs: RULES });
  tick(5000); const b = await go(R); assert.deepEqual([b.seed, b.go], [a.seed, a.go], 'asked again at once (the answer was lost): the first stamp, the first seed'); tick(30_000); assert.equal((await go(R)).code, 'again', 'a second start for the same run: no');
  await player('bb-str', 'STRANGE', false); const Q = await room('bb-str'); assert.equal((await go(Q)).code, 'not_reportable', 'not the owner: the game is hidden'); assert.ok(pid);
});

test('AN HONEST RUN: only the replayed score, on the board, once — XP, the play, the streak; a worse run leaves the best; the same end + the same report again move nothing', async () => {
  const pid = await player('bb-own', 'BENNO'), W = await whole('bb-own'); assert.deepEqual(W.e, { ok: true }); assert.equal(W.rep.status, 'counted'); assert.equal(W.rep.outcome.sc, W.res.score); assert.ok(W.rep.outcome.xp.gain > 0);
  assert.ok((W.rep.outcome.pbs || []).some(p => p.b === BOARD), 'a new best'); const s = await val(`pstats/${pid}`); assert.equal(s.b[BOARD].a, W.res.score); assert.ok(s.st && s.st.n >= 1, 'the streak’s day');
  assert.deepEqual(await bbEnd('bb-own', parcel(W.R, W.G, W.run), clock), { ok: true, again: 1 }); assert.equal((await report(W.R)).status, 'done'); assert.deepEqual(await val(`pstats/${pid}`), s, 'nothing moved');
  // (the server's seeds are its own dice: what a run scores differs — the best is the highest of them, a run under it moves nothing)
  let top = W.res.score, under = 0;
  for (let i = 0; i < 12 && !(under && i > 2); i++) { const w = await whole('bb-own', { wrong: i % 2 ? 900 : 200 }), up = w.res.score > top; assert.equal(w.rep.status, 'counted'); assert.equal(w.rep.outcome.sc, w.res.score); assert.equal((w.rep.outcome.pbs || []).some(p => p.b === BOARD), up); top = Math.max(top, w.res.score); if (!up) under++; assert.equal((await val(`pstats/${pid}`)).b[BOARD].a, top); }
  assert.ok(under, 'a worse run was among them');
  clearBoardCache(); const q = await boardQuery({ b: BOARD, w: 'all', n: 100 }, clock).catch(e => e); const rows = (q && (q.rows || (q.body && q.body.rows))) || []; const mine = rows.filter(r => r.n === 'BENNO'); assert.equal(mine.length, 1, `ONE row a player: ${JSON.stringify(q).slice(0, 200)}`); assert.equal(mine[0].v, top);
  const T = await profileAction('bb-own', { action: 'table', b: BOARD }, '', clock); assert.ok(T.rows.some(r => r.me && r.v === top), 'YOUR TABLE');
});

test('THE CHEATS: a made-up score, a changed log, another seed, too fast, no start, no log, a log over 200 KB, somebody else’s run — nothing on the board, never', async () => {
  const pid = await player('bb-cheat', 'CHEATER'), none = async (W, why) => { assert.ok(W.err || W.rep, why); assert.equal(await val(`pstats/${pid}/b/${BOARD}`), null, `${why}: on the board`); assert.ok(!(W.rep && W.rep.outcome && W.rep.outcome.xp && W.rep.outcome.xp.gain > 0 && W.rep.outcome.pbs && W.rep.outcome.pbs.length), why); };
  const flip = l => { const i = Math.floor(l.length / 2); return l.slice(0, i) + (l[i] === 'A' ? 'B' : 'A') + l.slice(i + 1); };
  await none(await whole('bb-cheat', { end: { s: 1e6, score: 1e6 }, x: async (R, G, run) => { run.word = sealOf(packLog(run.log), resultOf(run)); run.log.splice(Math.floor(run.log.length / 2), 1); } }), 'one step left out of the log');
  { const R = await room('bb-cheat', 'cheat2'), G = await go(R), run = play(G.seed), P = parcel(R, G, run); tick(lengthMs(run.t) + 500); await bbEnd('bb-cheat', { ...P, l: flip(P.l) }, clock); await podium(R); let rep = null, err = null; try { rep = await report(R); } catch (e) { err = e; } await none({ rep, err }, 'a letter changed'); tick(120_000); }
  await none(await whole('bb-cheat', { x: async (R, G, run) => { const other = play('r-the-best-of-many', { wrong: 5000 }); tick(lengthMs(other.t)); run.log = other.log; run.t = other.t; } }), 'a log of another course');
  await none(await whole('bb-cheat', { late: -CLOCK.fast - 1500 }), 'faster than real time');
  await none(await whole('bb-cheat', { end: { l: 'A'.repeat(200_001) } }), 'a log over 200 KB'); await none(await whole('bb-cheat', { end: { w: '0000000000000000' } }), 'another word');
  { const R = await room('bb-cheat', 'nogo'); await podium(R); let rep = null, err = null; try { rep = await report(R); } catch (e) { err = e; } await none({ rep, err }, 'no start at all: the host’s 99,999,999 points'); tick(120_000); }
  // (somebody else's honest run, sent as mine: with the room gone the ticket names its player)
  const A = await player('bb-hon', 'HONEST'), R = await room('bb-hon', 'stolen'), G = await go(R), run = play(G.seed); tick(lengthMs(run.t) + 500); assert.ok(A); await ref(`rooms/${R.code}`).remove();
  assert.equal((await bbEnd('bb-cheat', parcel(R, G, run), clock)).code, 'no_match', 'a stolen ticket'); for (const o of [{ go: G.go - 1000 }, { sd: 'rmine' }, { rs: RULES + 1 }, { tk: `${G.tk}`.replace(/.$/, c => (c === '0' ? '1' : '0')) }]) assert.equal((await bbEnd('bb-hon', parcel(R, G, run, o), clock)).code, 'no_match', JSON.stringify(o));
  assert.equal(await val(`results/${R.code}_${R.m}_bb`), null); assert.equal(await val(`pstats/${pid}/b/${BOARD}`), null);
});

test('NO SIGNAL AT THE END: the room is gone when the log comes → the signed ticket: judged, counted once, on its own day; after seven days too old', async () => {
  const pid = await player('bb-off', 'OFFLINE'), R = await room('bb-off', 'later'), G = await go(R), run = play(G.seed), res = resultOf(run); tick(lengthMs(run.t) + 40_000); await ref(`rooms/${R.code}`).remove();
  const e = await bbEnd('bb-off', parcel(R, G, run), clock); assert.deepEqual(e, { ok: true, late: 1 }); const r = await report(R); assert.equal(r.status, 'counted'); assert.equal(r.outcome.sc, res.score); const s = await val(`pstats/${pid}`); assert.equal(s.b[BOARD].a, res.score);
  assert.deepEqual(await bbEnd('bb-off', parcel(R, G, run), clock), { ok: true, again: 1 }); assert.equal((await report(R)).status, 'done'); assert.deepEqual(await val(`pstats/${pid}`), s); assert.equal((await bbStart('bb-off', { bbGo: R.m, code: R.code, rs: RULES }, clock)).ok, false, 'no new start for a finished run');
  tick(120_000); const Q = await room('bb-off', 'toolate'), H = await go(Q), q = play(H.seed); tick(BB_LATE_MS + lengthMs(q.t) + 60_000); await ref(`rooms/${Q.code}`).remove(); assert.equal((await bbEnd('bb-off', parcel(Q, H, q), clock)).code, 'too_old');
});

test('LATE = HELD, never refused: the /admin row says why; nothing on the board until the owner’s RELEASE', async () => {
  const pid = await player('bb-late', 'LATE'), W = await whole('bb-late', { late: 4 * 60_000 + 3 * 60_000 }); assert.equal(W.rep.outcome.hd ? 1 : 0, 1, JSON.stringify(W.rep).slice(0, 300)); assert.equal(await best(pid), 0); assert.equal(await val(`pstats/${pid}/b/${BOARD}`), null);
  const h = (await heldList()).find(x => x.pid === pid); assert.ok(h && h.g === 'botblitz' && h.f === W.res.score && h.bd === BOARD && h.why, JSON.stringify(h)); await heldRelease(h.id, clock); const b = await val(`pstats/${pid}/b/${BOARD}`); assert.equal(b.a, W.res.score, 'released: on the board'); assert.ok(HOLD.score > W.res.score);
});

test('THE SWITCH: `switches/botblitz` = false in the database closes the counting at once (no deploy): WOULD COUNT, nothing written', async () => {
  const pid = await player('bb-off2', 'SWITCH'); await ref('switches/botblitz').set(false); const W = await whole('bb-off2'); assert.equal(W.rep.status, 'would_count'); assert.equal(W.rep.outcome.would.score, W.res.score); assert.equal(await val(`pstats/${pid}/b`), null); assert.equal(await val(`results/${W.R.code}_${W.R.m}_bb`), null);
  await ref('switches/botblitz').remove(); const Z = await whole('bb-off2'); assert.equal(Z.rep.status, 'counted');
});

// ————— THE CHEAT REVIEW's three findings (Dec 25), each one its own test —————
test('A RUN NEVER STANDS IN ANOTHER MATCH’S PLACE: a host leaves a BOT BLITZ log under the id of a match to come — that match is counted as ever, its winner paid', async () => {
  await ref('testHostTrustOff').set(true);
  const final = (m, A, B) => ({ id: 'prism', matchId: m, phase: 'final', mode: 'rush', settings: { mode: 'rush' }, phaseStartAt: clock, participants: { [A]: true, [B]: true }, results: { [A]: { sc: 100, ln: 1 }, [B]: { sc: 5000, ln: 30 } } });
  const xp = {};
  for (const how of ['plain', 'garbage', 'a real run']) {
    const n = how.replace(/ /g, ''), A = `bb-h${n}`, B = `bb-w${n}`, m = `pd${n}`.slice(0, 16); await player(A, 'BADHOST'); const pb = await player(B, 'WINNER', false), R = await room(A, m);
    if (how !== 'plain') {
      const G = await go(R), run = play(G.seed); tick(lengthMs(run.t) + 1000); const P = parcel(R, G, run, { o: 1, ...(how === 'garbage' ? { w: '0'.repeat(16) } : {}) });
      assert.equal((await bbEnd(A, P, clock)).ok, true); assert.equal(await val(`results/${R.code}_${m}`), null, 'the match’s own record is not touched');
    }
    tick(180_000); const g = final(m, A, B), p = nightPoints(Object.entries(extractMatch(g, {}).rows).map(([uid, x]) => ({ uid, rank: x.rank })), { solo: false });
    await ref(`rooms/${R.code}`).update({ game: g, players: { [A]: { name: 'H', joinedAt: 0 }, [B]: { name: 'W', joinedAt: 1 } }, [`night/${m}`]: { g: 'prism', at: clock, p, n: { [A]: 'H', [B]: 'W' } }, [`prism/${m}`]: { [A]: { st: 'out', at: clock }, [B]: { st: 'out', at: clock } } });
    const rep = await processReport(B, { code: R.code, matchId: m }, clock); assert.equal(rep.status, 'counted', how); xp[how] = (await val(`pstats/${pb}/xp`)) || 0; tick(120_000);
  }
  assert.ok(xp.plain > 0); assert.equal(xp.garbage, xp.plain); assert.equal(xp['a real run'], xp.plain); await ref('testHostTrustOff').remove();
});

test('SEED SHOPPING: many starts, the best one sent in — a run whose account took another start before it was over is refused, in the room and with the ticket; one after the other counts; a lid on the starts', async () => {
  const pid = await player('bb-shop', 'SHOPPER'), runs = [];
  for (let i = 0; i < 3; i++) { const R = await room('bb-shop', `shop${i}`), G = await go(R); assert.equal(G.ok, true); runs.push([R, G, play(G.seed)]); tick(400); }
  tick(6 * 60_000);
  { const [R, G, run] = runs[0]; assert.equal((await bbEnd('bb-shop', parcel(R, G, run), clock)).ok, true); await podium(R); const r = await report(R).catch(e => e); assert.ok(!(r.outcome && r.outcome.pbs && r.outcome.pbs.length)); tick(60_000); }
  { const [R, G, run] = runs[1]; assert.equal((await bbEnd('bb-shop', parcel(R, G, run, { o: 1 }), clock)).ok, true); await report(R).catch(e => e); tick(60_000); }
  assert.equal(await val(`pstats/${pid}/b/${BOARD}`), null, 'neither is on the board');
  // (the next start the moment a run is over = every honest PLAY AGAIN)
  for (let i = 0; i < 2; i++) { const W = await whole('bb-shop', { late: 100, m: `honest${i}` }); assert.equal(W.rep.status, 'counted'); assert.equal(W.rep.outcome.sc, W.res.score); clock -= 119_000; }
  tick(STARTS.keepMs); let said = 0; for (let i = 0; i < STARTS.max + 3; i++) { const G = await go(await room('bb-shop', `lid${i}`)); if (G.ok) said++; else { assert.equal(G.code, 'slow_down'); assert.equal(G.seed, undefined); } tick(1000); }
  assert.equal(said, STARTS.max); const Q = await room('bb-shop', 'lidx'); assert.equal((await go(Q)).code, 'slow_down'); assert.equal((await go(Q)).code, 'slow_down', 'asked again at once: still no seed'); tick(STARTS.windowMs); assert.equal((await go(await room('bb-shop', 'lidy'))).ok, true);
});

test('THE SWITCH is asked when a run is COUNTED: a log handed in before it was closed is not counted after', async () => {
  tick(STARTS.keepMs); const pid = await player('bb-leak', 'LEAKY'), R = await room('bb-leak', 'leak1'), G = await go(R), run = play(G.seed); tick(lengthMs(run.t) + 1000); await ref(`rooms/${R.code}`).remove(); assert.equal((await bbEnd('bb-leak', parcel(R, G, run), clock)).ok, true);
  await ref('switches/botblitz').set(false); const r = await report(R); await ref('switches/botblitz').remove(); assert.equal(r.status, 'would_count'); assert.ok(r.outcome.would); assert.equal(await val(`pstats/${pid}/b`), null);
});
