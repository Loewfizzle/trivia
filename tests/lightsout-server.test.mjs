// LIGHTS OUT P1 — THE SERVER HALF, in Node (api/_lib/lightsout.js — PURE: no fb.js, no package; docs/lightsout.md "THE REPLAY"). The wiring
// into /api/report on the emulators (a real token, the real database read, THE CEILING's time): tests/integration/server.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { loVerdict, loJudge, loMatchId, LIGHTSOUT_COUNTS, LO_BOARDS } from '../api/_lib/lightsout.js';
import { HOLD, COPY, PLAYED, inputStats, copyScore, isCopy, copySeats, seatPlayed, tooPerfect, holdWhy } from '../js/games/lightsout/hold.js';
import { replayTree } from '../js/games/lightsout/replay.js';
import { packChunk } from '../js/games/lightsout/lockstep.js';
import { recordRun } from './fixtures/lightsout-logs.mjs';
import { labOf, packInput as PI, packMove as PM, packHalf as PH, STOP_BYTE as SB } from '../js/games/lightsout/engine.js';
import { LIVE, DURABLE, SECRET } from '../api/_lib/backup-pure.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('THE VERDICT: the server\'s own wave / tick / hash from the input log — a phone\'s claim is only compared', () => {
  const R = recordRun({ seed: 21, seats: 3, skill: [2, 1, 1] });
  const v = loVerdict({ tree: R.tree, uid: 'bob', clock: () => 5 });
  assert.deepEqual([v.ok, v.lo, v.over, v.tick, v.wave, v.hash, v.seats, v.same, v.counts, v.ms], [true, 1, true, R.tick, R.wave, R.hash, 3, true, false, 0]);
  assert.equal(loVerdict({ tree: R.tree, uid: 'ann' }).hash, R.hash, 'the host is answered too');
  // a phone claims a better end: the answer is unchanged — only `same` says the phones disagree
  const lie = JSON.parse(JSON.stringify(R.tree)); lie.e[1] = { t: R.tick, h: R.hash, w: R.wave + 50 };
  const w = loVerdict({ tree: lie, uid: 'bob' });
  assert.deepEqual([w.wave, w.hash, w.same, w.ends[0].same, w.ends[1].same, w.ends[1].w], [R.wave, R.hash, false, true, false, R.wave + 50]);
  // no end at all (every phone vanished): still scored; `same` needs at least one end
  const none = JSON.parse(JSON.stringify(R.tree)); delete none.e;
  assert.deepEqual([loVerdict({ tree: none, uid: 'bob' }).wave, loVerdict({ tree: none, uid: 'bob' }).same], [R.wave, false]);
});

test('WHO IS ANSWERED: a seat of the match or its host — nobody else; nothing throws', () => {
  const R = recordRun({ seed: 3, seats: 2 });
  assert.deepEqual(loVerdict({ tree: R.tree, uid: 'zed' }), { ok: false, code: 'not_in_match' });
  assert.deepEqual(loVerdict({ tree: R.tree, uid: '' }), { ok: false, code: 'not_in_match' });
  assert.deepEqual(loVerdict({ tree: R.tree }), { ok: false, code: 'not_in_match' });
  assert.deepEqual(loVerdict({ tree: null, uid: 'ann' }), { ok: false, code: 'no_match' });
  assert.deepEqual(loVerdict(), { ok: false, code: 'no_match' });
  assert.deepEqual(loVerdict({ tree: { ...R.tree, t0: null }, uid: 'ann' }), { ok: false, code: 'not_started' });
  assert.deepEqual(loVerdict({ tree: { ...R.tree, meta: { host: 'ann', seed: 'x' } }, uid: 'ann' }), { ok: false, code: 'bad_log', why: 'seed' });
  assert.deepEqual(loVerdict({ tree: { ...R.tree, seat: { ann: '0', bob: '3' } }, uid: 'bob' }).code, 'not_in_match', 'a broken seat table seats nobody');
  assert.deepEqual(loVerdict({ tree: { ...R.tree, seat: { ann: '0', bob: '3' } }, uid: 'ann' }), { ok: false, code: 'bad_log', why: 'seats' }, '… its host is told the log is bad');
  for (const junk of [{ in: 5 }, { in: { 0: 'x' } }, { idle: 'no' }, { h: [1, 2] }, { e: 'x' }, { in: { 0: { 0: { deep: 1 } } } }]) assert.equal(loVerdict({ tree: { ...R.tree, ...junk }, uid: 'ann' }).ok, true, `junk in ${Object.keys(junk)[0]} is dropped, never thrown on`);
  assert.deepEqual([loMatchId('abc12'), loMatchId('ABC'), loMatchId('../x'), loMatchId('ab'), loMatchId(5), loMatchId('a'.repeat(17))], ['abc12', '', '', '', '', '']);
});

test('WIRED INTO /api/report — no new function, nothing written, nothing counts', () => {
  assert.equal(LIGHTSOUT_COUNTS, false, 'P1 … P4: judged + shown in the lab only (the switch goes on at the go-live)');
  assert.equal(readdirSync(new URL('../api/', import.meta.url)).filter(f => f.endsWith('.js')).length, 8, 'the 8 functions stay 8');
  const rep = read('api/report.js'), lib = read('api/_lib/lightsout.js');
  assert.match(rep, /import \{ loVerdict, loMatchId \} from '\.\/_lib\/lightsout\.js';/);
  const fn = rep.slice(rep.indexOf('export async function lightsoutReplay'), rep.indexOf('export default route'));
  assert.match(fn, /const tree = await val\(`lo\/\$\{m\}`\);\s*return loVerdict\(\{ tree, uid, clock: \(\) => performance\.now\(\) \}\);/, 'ONE read of the tree, then the pure verdict');
  assert.doesNotMatch(fn, /\.(set|update|remove|transaction|push)\(|ref\(/, 'the lo branch writes nothing');
  const route = rep.slice(rep.indexOf('export default route'));
  assert.ok(route.indexOf('body.lo !== undefined') > 0 && route.indexOf('body.lo !== undefined') < route.indexOf('body.holdem'), 'answered before any report work');
  assert.match(route, /if \(!reportBudget\(uid, Date\.now\(\), clientIp\(req\)\)\) \{ send\(res, 200, \{ ok: false, code: 'slow_down'/, 'under the report\'s call budget');
  const imports = [...lib.matchAll(/from '([^']+)'/g)].map(m => m[1]);
  assert.deepEqual(imports, ['../../js/games/lightsout/replay.js', '../../js/games/lightsout/net.js', '../../js/games/lightsout/hold.js'], 'the server half is PURE (THE UNIT JOB INSTALLS NOTHING) — the SAME replay the phone runs');
  assert.ok(!/process\.env|Date\.now/.test(lib));
  assert.ok(LIVE.includes('lo') && !DURABLE.includes('lo') && !SECRET.includes('lo'), 'lo = a LIVE node (never in the backup)');
});

test('THE CEILING: a 30:00, 4-player log replays in a blink of the function\'s 15 s', () => {
  // (P4: a run only gets there with the lab's GOD on — the server replays such a log like any other; it would never count it)
  const C = recordRun({ seed: 15, seats: 4, skill: 1, giveUpAt: Infinity, lab: labOf(0, true) });
  assert.deepEqual([C.tick, C.over], [36000, true]);
  const t = performance.now(), v = loVerdict({ tree: C.tree, uid: 'ann', clock: () => performance.now() }), all = performance.now() - t;
  assert.deepEqual([v.ok, v.cause, v.tick, v.hash, v.same, v.chunks, v.hashes.bad], [true, 'cap', 36000, C.hash, true, 72000, 0]);
  assert.ok(v.ms < 3000 && all < 3000, `the replay took ${v.ms} ms (the limit: 15,000)`);
  assert.equal(JSON.parse(read('vercel.json')).functions['api/report.js'].maxDuration, 15);
});

// ---- P4 — THE BOARD's VERDICT (docs/lightsout.md "THE BOARD"): the server replays every run and says what THE BOARD would take — the
//      switch is OFF, so nothing is written; the judge, THE HOLD and THE COPYCAT are pure and proven here.
test('THE BOARD (P4): TEAM SCORE = the wave reached — solo → the solo board, two or more REAL players → the team board; the awards; no individual ranking', () => {
  assert.deepEqual(LO_BOARDS, { solo: 'lightsout-solo', team: 'lightsout-team' });
  const solo = recordRun({ seed: 3, seats: 1 }), vs = loVerdict({ tree: solo.tree, uid: 'ann' });
  assert.deepEqual([vs.ok, vs.over, vs.wave, vs.run.board, vs.run.value, vs.run.players, vs.run.why], [true, true, solo.wave, 'lightsout-solo', solo.wave, [0], '']);
  assert.deepEqual(vs.run.would, { board: 'lightsout-solo', value: solo.wave, t: solo.tick, won: false, held: false, who: [0] }, 'the row it WOULD write');
  const team = recordRun({ seed: 9, seats: 4, giveUpAt: 5000 }), vt = loVerdict({ tree: team.tree, uid: 'ann' });
  assert.deepEqual([vt.run.board, vt.run.value, vt.run.players, vt.run.held], ['lightsout-team', team.wave, [0, 1, 2, 3], null]);
  assert.ok(team.wave >= 5 && vt.troopers.length === 4 && vt.troopers.every(t => t.gun >= 0 && t.kills > 0 && t.cards.reduce((a, b) => a + b, 0) === team.wave - 1), 'each seat\'s own numbers ride along: its gun, its kills, a card a cleared wave');
  assert.deepEqual(Object.keys(vt.awards).sort(), ['kills', 'last', 'revives']); assert.ok(vt.awards.kills >= -1 && vt.awards.kills < 4);
  assert.equal(JSON.stringify(vt).includes('byteAt'), false, 'the answer is plain data');
  assert.ok(!('rank' in vt.run) && vt.run.seats.every(s => !('rank' in s) && !('place' in s)), 'no individual ranking');
  // never: THE LAB's switches · a log that stops before the run does
  const lab = recordRun({ seed: 3, seats: 1, lab: 263 }); assert.deepEqual([loVerdict({ tree: lab.tree, uid: 'ann' }).run.board, loVerdict({ tree: lab.tree, uid: 'ann' }).run.why, loVerdict({ tree: lab.tree, uid: 'ann' }).lab], ['', 'lab', 263]);
  const cut = recordRun({ seed: 3, seats: 1, maxTicks: 900 }); assert.deepEqual([loVerdict({ tree: cut.tree, uid: 'ann' }).run.board, loVerdict({ tree: cut.tree, uid: 'ann' }).run.why], ['', 'unfinished']);
  assert.equal(replayTree({ ...solo.tree, meta: { ...solo.tree.meta, lab: 99999 } }).lab, 0, 'a junk lab field is no lab at all (the real database\'s rules refuse the field anyway)');
});

test('A SEAT IS NOT A PLAY + THE COPYCAT (P4): a seat that never moves, or that sends another seat\'s bytes a tick or two later, is not a player — one real player is not a team', () => {
  const R = recordRun({ seed: 7, seats: 2, giveUpAt: 2600 });
  assert.deepEqual(loVerdict({ tree: R.tree, uid: 'ann' }).run.players, [0, 1]);
  // seat 1 never moves (a second account left standing)
  const afk = JSON.parse(JSON.stringify(R.tree)); for (const k of Object.keys(afk.in[1])) afk.in[1][k] = 'f0f0'; delete afk.h; delete afk.e;
  const va = loVerdict({ tree: afk, uid: 'ann' });
  assert.deepEqual([va.run.seats[1].played, va.run.players, va.run.board, va.run.why], [false, [0], '', va.over ? 'not_a_team' : 'unfinished']);
  // seat 1 sends seat 0's own bytes, one slot (2 ticks) later
  const cp = JSON.parse(JSON.stringify(R.tree)); for (const k of Object.keys(cp.in[1])) cp.in[1][k] = Number(k) >= 2 ? cp.in[0][Number(k) - 2].slice(0, 4) : 'f0f0'; delete cp.h; delete cp.e;
  const vc = loVerdict({ tree: cp, uid: 'ann' });
  assert.deepEqual([vc.run.seats[0].copy, vc.run.seats[1].copy, vc.run.players], [false, true, [0]], 'the one BEHIND is the copy');
  assert.equal(vc.run.board, '');
  // the pure halves
  const log = (rows) => (s, t) => (t < rows[s].length ? rows[s][t] : 255);
  const walk = n => Array.from({ length: n }, (_, t) => PI((Math.floor(t / 9) % 16))), still = n => new Array(n).fill(SB);
  const st = inputStats(log([walk(900)]), 0, 900);
  assert.deepEqual([st.ticks, st.moves, st.turns, st.perSec], [900, 900, 99, 2.2]);
  assert.deepEqual([seatPlayed(st, 900), seatPlayed(inputStats(log([still(900)]), 0, 900), 900), seatPlayed(inputStats(log([walk(300)]), 0, 900), 900)], [true, false, false], 'played · never moved · away two thirds of the run');
  // P7 — AN ANALOG THUMB WANDERS: a step or two of the 64 every tick is a hand, not a turn; a half's byte keeps the walk (KEEP = the tick before's move)
  const wander = Array.from({ length: 900 }, (_, t) => PM(20 + (t % 3) - 1, 1 + (t % 3))), sw = inputStats(log([wander]), 0, 900);
  assert.deepEqual([sw.ticks, sw.moves, sw.turns], [900, 900, 0], 'the direction never leaves 19 … 21 of 64: no turn');
  const kept = Array.from({ length: 900 }, (_, t) => (t % 10 === 5 ? PH(3, true) : PI(Math.floor(t / 9) % 16))), sk = inputStats(log([kept]), 0, 900);
  assert.deepEqual([sk.ticks, sk.moves, sk.turns], [900, 900, 99], 'a KEEP byte walks on: the same moves, the same turns');
  const a = walk(900), b = [SB, SB, ...a.slice(0, 898)], other = Array.from({ length: 900 }, (_, t) => PI(Math.floor(t / 7 + 5) % 16));
  const sc = copyScore(log([a, b]), 0, 1, 900); assert.deepEqual([sc.same >= COPY.same, sc.lag, isCopy(sc)], [true, 2, true]);
  assert.equal(isCopy(copyScore(log([a, other]), 0, 1, 900)), false, 'two players each with their own thumb');
  assert.deepEqual([...copySeats(log([a, b, other]), 3, 900)], [1]); assert.deepEqual([...copySeats(log([b, a]), 2, 900)], [0], 'whichever seat is behind');
  assert.equal(isCopy(copyScore(log([still(900), still(900)]), 0, 1, 900)), false, 'two seats standing still copy nobody');
  assert.deepEqual([PLAYED.moves, PLAYED.here, COPY.same], [5, 50, 92]);
});

test('THE HOLD (P4): a run past THE FAR LINE, an overlord beaten with nobody ever hurt, a thumb that turns like a machine — held (paid, its row waits); calibrated on the sim only', () => {
  const stats = [{ ticks: 12000, moves: 9000, turns: 3000, perSec: 5 }, { ticks: 12000, moves: 9000, turns: 2400, perSec: 4 }];
  const base = { wave: 12, won: true, tick: 12000, hurt: [140, 60], stats, real: [0, 1] };
  assert.equal(tooPerfect(base), null, 'a good honest run');
  assert.deepEqual(tooPerfect({ ...base, wave: HOLD.wave }), { why: 'far' }); assert.equal(tooPerfect({ ...base, wave: HOLD.wave - 1 }), null);
  assert.deepEqual(tooPerfect({ ...base, hurt: [0, 0] }), { why: 'untouched' }); assert.equal(tooPerfect({ ...base, hurt: [0, 0], won: false }), null, 'only once the overlord is beaten');
  assert.equal(tooPerfect({ ...base, hurt: [0, 9] }), null); assert.equal(tooPerfect({ ...base, hurt: [0, 9], real: [0] }).why, 'untouched', 'only the seats that played count');
  const fast = [{ ...stats[0] }, { ticks: 12000, moves: 12000, turns: 6600, perSec: 11 }];
  assert.deepEqual(tooPerfect({ ...base, stats: fast }), { why: 'machine', seat: 1 }); assert.equal(tooPerfect({ ...base, stats: [stats[0], { ...fast[1], ticks: HOLD.minTicks - 1 }] }), null, 'judged on a minute or more');
  assert.deepEqual([holdWhy(null), holdWhy({ why: 'far' }), holdWhy({ why: 'untouched' }), holdWhy({ why: 'machine' })], ['', `past wave ${HOLD.wave}`, 'the overlord beaten, nobody ever hurt', `a thumb that turns ${HOLD.turns}+ times a second`]);
  assert.deepEqual([HOLD.wave, HOLD.turns], [26, 9]);
  // through the judge: the held run keeps its board, marked held
  const R = recordRun({ seed: 3, seats: 1 }), v = replayTree(R.tree), j = loJudge({ ...v, wave: HOLD.wave });
  assert.deepEqual([j.board, j.held.why, j.held.text, j.would.held], ['lightsout-solo', 'far', `past wave ${HOLD.wave}`, true]);
  assert.equal(packChunk(240, 240), 'f0f0');
});
