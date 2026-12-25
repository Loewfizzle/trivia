// BOT BLITZ P4A — THE SERVER CHECKS EVERY RUN (docs/botblitz.md "THE PROOF"): the log's packing, THE GO's stamp, THE JUDGE. PURE: api/_lib/botblitz.js never reaches fb.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, steer, step, isOver, resultOf } from '../js/games/botblitz/engine.js';
import { autopilot } from '../js/games/botblitz/bot.js';
import { RULES, CEILING } from '../js/games/botblitz/tuning.js';
import { packLog, unpackLog, sealOf, LOG_MAX } from '../js/games/botblitz/runlog.js';
import { HOLD } from '../js/games/botblitz/lines.js';
import { goStep, endOf, judge, botblitzSolo, botblitzMatch, lengthMs, ticketOf, ticketOk, GO_AGAIN_MS, KEEP, CLOCK } from '../api/_lib/botblitz.js';
import { extractMatch } from '../js/core/match-report.js';

/** a run as the phone plays it → the node the server keeps. `still` = the thumb never moves · `until` = stop steering there */
function play(seed, { rate = 90, max = CEILING, wrong = 0 } = {}) {
  const run = createRun({ seed });
  while (!isOver(run) && run.t < max) { steer(run, autopilot(run, { from: run.cx, rate, worst: !!wrong && run.t > wrong })); step(run); }
  return run;
}
const nodeOf = (run, o = {}) => { const R = resultOf(run), l = packLog(run.log), go = 1_800_000_000_000; return { go, sd: run.seed, rs: RULES, l, t: R.ticks, w: sealOf(l, R), at: go + lengthMs(R.ticks) + 900, ...o }; };
let short = null, long = null, boss = null;
const shortRun = () => (short ||= play('r-short', { wrong: 900 }));
/** a boss win: the first seed whose run has one (found once, kept: a FIXED list of seeds) */
const bossRun = () => { if (!boss) for (let i = 0; i < 80 && !boss; i++) { const r = play(`r-boss-${i}`); if (r.met === 2 || resultOf(r).boss === 2) boss = r; } return boss; };

test('THE LOG: packed + unpacked it is the same log; foreign letters, half numbers, ticks that go back, a place off the road = null', () => {
  const run = shortRun(), l = packLog(run.log);
  assert.deepEqual(unpackLog(l), run.log.map(e => [...e])); assert.ok(l.length < LOG_MAX / 10);
  assert.deepEqual(unpackLog(''), []);
  for (const bad of ['!!!', `${l}*`, l.slice(0, -1).replace(/.$/, 'g'), null, 7, {}]) { const u = unpackLog(bad); if (u !== null) assert.notDeepEqual(u, run.log.map(e => [...e])); }
  assert.equal(unpackLog('é'), null); assert.equal(unpackLog('A B'), null);
});

test('the SERVER’s replay = the phone’s run: a short one, a boss win — the same score, ticks, army, end', () => {
  for (const run of [shortRun(), bossRun()]) {
    assert.ok(run, 'the run is there'); const R = resultOf(run), v = judge(nodeOf(run));
    assert.equal(v.ok, true, v.why); assert.deepEqual(v.R, R); assert.equal(v.moves, run.log.length);
  }
  assert.equal(resultOf(bossRun()).boss, 2, 'the boss is beaten in it');
});

test('a 12-MINUTE run (nobody dies: the longest log there can be is judged in well under the function’s 15 s)', () => {
  // (a real 12-minute run is far past every bot; its length is what is tested: the steps of the longest of 40 fixed courses, then the same check on what is cut out of it)
  let best = null; for (let i = 0; i < 40; i++) { const r = play(`r-long-${i}`); if (!best || r.t > best.t) best = r; } long = best;
  const t0 = process.cpuUsage().user, v = judge(nodeOf(long)), ms = (process.cpuUsage().user - t0) / 1000;
  assert.equal(v.ok, true, v.why); assert.ok(long.t > 5 * 3600, `the longest is ${(long.t / 3600).toFixed(1)} min`);
  assert.ok(ms / long.t * HOLD.ticks < 5000, `a 12-minute run would take ${(ms / long.t * HOLD.ticks).toFixed(0)} ms of work`);
});

test('a REAL run of 12:29 (tests/fixtures/botblitz-twelve.json: steered past every danger, written down as it was played): the same score + ticks, HELD for its length; one step out = refused', () => {
  const F = JSON.parse(readFileSync(new URL('./fixtures/botblitz-twelve.json', import.meta.url))), go = 1_800_000_000_000, N = { go, sd: F.seed, rs: F.rules, l: F.l, t: F.t, w: F.w, at: go + lengthMs(F.t) + 900 };
  assert.equal(F.rules, RULES, 'a change of the rules = a new recording (scratch: steer, step back when he falls)'); assert.ok(F.t > 12 * 3600 && F.l.length < LOG_MAX / 10);
  const v = judge(N); assert.equal(v.ok, true, v.why); assert.equal(v.R.score, F.score); assert.equal(v.R.ticks, F.t); assert.equal(v.held, 'long');
  const log = unpackLog(F.l).map(e => [...e]); log.splice(log.length >> 1, 1); assert.equal(judge({ ...N, l: packLog(log) }).ok, false);
});

test('A CHANGED LOG IS REFUSED: one step moved, one left out, one put in, the ticks, the seed, another run’s word', () => {
  const run = shortRun(), N = nodeOf(run), R = resultOf(run), other = f => { const log = run.log.map(e => [...e]); f(log); return packLog(log); };
  const mid = Math.floor(run.log.length / 2);
  const cases = { moved: other(l => { l[mid][1] += l[mid][1] > 0 ? -1 : 1; }), out: other(l => { l.splice(mid, 1); }), put: other(l => { const a = l[mid]; l.splice(mid, 0, [a[0] - 1 > l[mid - 1][0] ? a[0] - 1 : a[0], a[1] + 1]); if (l[mid][0] === l[mid + 1][0]) l.splice(mid + 1, 1); }) };
  for (const [k, l] of Object.entries(cases)) { const v = judge({ ...N, l }); assert.equal(v.ok, false, k); assert.ok(['changed', 'not over', 'another length', 'bad log'].includes(v.why), `${k}: ${v.why}`); }
  // (a word made anew for the changed log = simply another log: what counts is what THE SERVER gets out of it, never the first run's number)
  const v2 = judge({ ...N, l: cases.out, w: sealOf(cases.out, { ...R, score: R.score + 5000 }) }); assert.equal(v2.ok, false, 'a word over a made-up score');
  assert.equal(judge({ ...N, sd: 'r-other' }).ok, false); assert.equal(judge({ ...N, t: N.t - 1 }).ok, false); assert.equal(judge({ ...N, t: N.t + 1, at: N.at + 100 }).ok, false);
  assert.equal(judge({ ...N, w: '0'.repeat(16) }).why, 'changed');
});

test('A MADE-UP SCORE has nowhere to go: the node + the END carry no number the board reads', () => {
  const N = nodeOf(shortRun()), v = judge({ ...N, s: 999999, score: 999999 }); assert.equal(v.R.score, resultOf(shortRun()).score);
  assert.deepEqual(Object.keys(endOf({ l: N.l, t: N.t, w: N.w, s: 1e9, score: 1e9 })), ['l', 't', 'w']);
});

test('no GO · another RULES version · no log · a log over 200 KB · foreign letters', () => {
  const N = nodeOf(shortRun());
  assert.equal(judge(null).why, 'no go'); assert.equal(judge({ ...N, go: 0 }).why, 'no go'); assert.equal(judge({ ...N, rs: RULES - 1 }).why, 'old rules');
  assert.equal(judge({ go: N.go, sd: N.sd, rs: N.rs }).why, 'no log');
  assert.equal(endOf({ l: 'A'.repeat(LOG_MAX + 1), t: 5, w: N.w }), null); assert.equal(endOf({ l: 'A+', t: 5, w: N.w }), null); assert.equal(endOf({ l: 'AA', t: 1.5, w: N.w }), null); assert.equal(endOf({ l: 'AA', t: CEILING + 1, w: N.w }), null); assert.equal(endOf({ l: 'AA', t: 5, w: 'x' }), null); assert.equal(endOf(null), null);
});

test('THE CLOCK: faster than real time (2 s of grace) = refused · up to 1.25 × + 60 s = fine · later = HELD, never refused', () => {
  const run = shortRun(), len = lengthMs(run.t), at = ms => judge(nodeOf(run, { at: 1_800_000_000_000 + ms }));
  assert.equal(at(len - CLOCK.fast - 1).why, 'too fast'); assert.equal(at(len - CLOCK.fast + 1).ok, true);
  const edge = Math.floor(len * CLOCK.lateX + CLOCK.late); assert.equal(at(edge).held, ''); const late = at(edge + 2); assert.equal(late.ok, true); assert.equal(late.held, 'late');
});

test('THE HOLD: a score over the line, a run over 12 minutes → HELD: the row says it, nothing for the board, the /admin row carries the score', () => {
  const run = shortRun(), g = botblitzSolo({ matchId: 'm1', uid: 'u', node: nodeOf(run, { at: 1_800_000_000_000 + lengthMs(run.t) * 3 + 90_000 }) }), ex = extractMatch(g.game);
  assert.equal(g.game.results.u.hd, 'late'); assert.deepEqual(ex.rows.u.rec, {}); assert.ok(!ex.rows.u.sv);
  assert.equal(ex.rejected.length, 1); const r = ex.rejected[0]; assert.equal(r.v, 'held'); assert.equal(r.g, 'botblitz'); assert.equal(r.f, resultOf(run).score);
  const ok = extractMatch(botblitzSolo({ matchId: 'm1', uid: 'u', node: nodeOf(run) }).game); assert.deepEqual(ok.rows.u.rec, { 'botblitz-r11': resultOf(run).score }); assert.equal(ok.rows.u.sv, 1); assert.equal(ok.rows.u.solo, true);
  const no = extractMatch(botblitzSolo({ matchId: 'm1', uid: 'u', node: nodeOf(run, { rs: 1 }) }).game); assert.deepEqual(no.rows.u.rec, {}); assert.equal(no.rejected[0].v, 'old rules'); assert.ok(!no.rows.u.sv);
  assert.deepEqual(HOLD, { score: 183228, ticks: 43200 });
});

test('a phone left on the table (nobody steers) is no counted play · a record of two is refused', () => {
  const run = createRun({ seed: 'r-still' }); while (!isOver(run)) step(run);
  const ex = extractMatch(botblitzSolo({ matchId: 'm', uid: 'u', node: nodeOf(run) }).game); assert.equal(ex.rows.u.empty, 1); assert.ok(!ex.rows.u.sv);
  assert.equal(botblitzMatch().game, null);
});

test('THE GO: once — a second one tells the first stamp, never a new seed; the last four matches are kept', () => {
  let bb = null; const go = (m, now, seed = `s-${now}`) => { const G = goStep(bb, { m, uid: 'u', seed, now }); if (G.next !== undefined) bb = G.next; return G; };
  const a = go('m1', 1000); assert.equal(a.again, false); assert.deepEqual(a.node, { go: 1000, sd: 's-1000', rs: RULES });
  const b = go('m1', 1000 + GO_AGAIN_MS + 1); assert.equal(b.again, true); assert.equal(b.node.sd, 's-1000'); assert.equal(bb.m1.u.go, 1000);
  for (let i = 2; i <= 7; i++) go(`m${i}`, i * 100_000); assert.deepEqual(Object.keys(bb).sort(), ['m4', 'm5', 'm6', 'm7']); assert.equal(KEEP, 4);
});

test('THE TICKET: signed over the room, the match, the player, the time, the seed + the rules — one letter changed = no', () => {
  const W = { code: 'NEON', m: 'm1', uid: 'u', go: 5, sd: 's', rs: RULES }, tk = ticketOf('pepper', W); assert.ok(ticketOk('pepper', tk, W));
  for (const c of [{ code: 'NEOM' }, { m: 'm2' }, { uid: 'v' }, { go: 6 }, { sd: 't' }, { rs: RULES + 1 }]) assert.equal(ticketOk('pepper', tk, { ...W, ...c }), false);
  assert.equal(ticketOk('other', tk, W), false); for (const t of ['', null, undefined, 'x']) assert.equal(ticketOk('pepper', t, W), false);
});

test('match-report never imports the engine, the judge never the database', () => {
  const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  assert.ok(!/botblitz\/(engine|course|tuning|fight|hunters|stage|runlog)\.js/.test(src('js/core/match-report.js'))); assert.ok(!/fb\.js'/.test(src('api/_lib/botblitz.js').replace(/\/\/[^\n]*/g, '')));
  for (const f of ['lines', 'logic']) assert.ok(!/^import /m.test(src(`js/games/botblitz/${f}.js`)), `${f}.js has no imports`);
});
