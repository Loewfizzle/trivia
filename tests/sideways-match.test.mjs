// SIDEWAYS P4B — THE MATCH (docs/sideways.md "THE MATCH"): the rules (match.js · director.js), THE GHOSTS (ghosts.js) on the bot room
// (matchsim.js), THE JUDGE of a match (proof.js#judgeMatch · api/_lib/sideways.js#sidewaysMatch): judge == the bot's own run, THE SORE LOSER,
// THE COPYCAT, THE CAP, the ranking (corners, then the EARLIER tick), the ghosts at most a corner off, never OUT before their own `e`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, resetRun, replay } from '../js/games/sideways/engine.js';
import { TICK_HZ, MATCH_CAP_TICKS, RULE_SETS, LOG_V } from '../js/games/sideways/tuning.js';
import { judgeMatch, RULES, START_LEAD_MS } from '../js/games/sideways/proof.js';
import { seedOf, standings, rankCompare, gameStandings } from '../js/games/sideways/logic.js';
import { createSim, botRun } from '../js/games/sideways/matchsim.js';
import { createGhost, feedGhost, stepGhost, stepWatch, follow, nextFollow, markText, PAINTS, WATCH_DELAY } from '../js/games/sideways/ghosts.js';
import { matchStart, CAP_TICKS, COUNT_MS, GO_LEAD_MS, END_GRACE_MS, scoreCalls, capAt } from '../js/games/sideways/match.js';
import { createGame, nextStep, finalPatch, matchRow } from '../js/games/sideways/director.js';
import { sidewaysMatch, prefixCorners, prefixRun, swPlayed } from '../api/_lib/sideways.js';
import { CLOCK } from '../js/games/sideways/proof.js';

const MS = 1000 / TICK_HZ, G0 = 1_800_000_000_000, CODE = 'ROOM', MATCH = 'm1';
/** a bot's sim run → a MATCH proof node on the server's clock: go = THE FIRST GO (+ a few ms), each chunk stamped at its arrival tick */
const nodeOf = (B, playAt, { goAt = playAt - GO_LEAD_MS, jitter = 0 } = {}) => {
  const c = {};
  B.chunks.forEach((k, i) => { c[i] = { s: k.s, at: Math.round(playAt + k.at * MS + jitter) }; });
  return { go: goAt, rs: RULES, c, e: B.end.e };
};
const S0 = matchStart(CODE, MATCH, { a: { go: G0 } });

test('THE START + THE CAP: THE FIRST GO picks the seed + tick 0 for everyone; 4:00 of driving; the count is 3 s, tick 0 = the GO + 2 s', () => {
  assert.equal(CAP_TICKS, 4 * 60 * TICK_HZ); assert.equal(MATCH_CAP_TICKS, CAP_TICKS); assert.equal(COUNT_MS, 3000); assert.equal(GO_LEAD_MS, 2000);
  const S = matchStart(CODE, MATCH, { b: { go: G0 + 20 }, a: { go: G0 } });
  assert.deepEqual(S, { g0: G0, playAt: G0 + GO_LEAD_MS, seed: seedOf(CODE, MATCH, G0), rs: RULES });
  assert.equal(capAt({ playAt: 0 }), 240000);
  assert.ok(END_GRACE_MS > CLOCK.behind * MS, 'the cap\'s grace is longer than the judge\'s own lateness (FREEFALL F4B\'s END_GRACE lesson)');
  assert.equal(RULES, `v${LOG_V}`); assert.equal(RULES, 'v10');
});

test('THE RANKING (the owner): CORNERS, a tie → the EARLIER tick that reached that count; the perfects are shown, never ranked', () => {
  const S = standings([{ uid: 'a', corners: 30, perfects: 0, tick: 900 }, { uid: 'b', corners: 30, perfects: 20, tick: 1000 }, { uid: 'c', corners: 31, perfects: 0, tick: 2000 }, { uid: 'd', corners: 30, perfects: 5, tick: 900 }]);
  assert.deepEqual(S.map(r => [r.uid, r.rank]), [['c', 1], ['a', 2], ['d', 2], ['b', 4]], 'equal corners + the same tick = a shared place; more perfects never lift a car');
  assert.ok(rankCompare({ corners: 5, tick: 100 }, { corners: 5, tick: 101 }) < 0);
});

test('THE JUDGE OF A MATCH == the bot\'s own run (8 bots a room, 10 rooms): corners · the corner tick · perfects · the end · the cause', () => {
  let rows = 0;
  for (let r = 0; r < 10; r++) {
    const seed = seedOf(CODE, `m${r}`, G0 + r), sim = createSim(seed, 8, { cap: r % 5 === 0 ? 30 * TICK_HZ : MATCH_CAP_TICKS });
    for (const B of sim.runs) {
      if (B.result.cause === 'cap' && B.end.e.t !== MATCH_CAP_TICKS) continue;   // (a check's short cap is not THE CAP — the judge plays to 4:00)
      const v = judgeMatch({ seed, node: nodeOf(B, G0 + GO_LEAD_MS), playAt: G0 + GO_LEAD_MS, rules: RULES });
      assert.ok(v.ok, `room ${r} ${B.uid}: ${v.why}`);
      assert.deepEqual([v.corners, v.cornerTick, v.perfects, v.end, v.cause], [B.result.corners, B.result.cornerTick, B.result.perfects, B.result.end, B.result.cause], `room ${r} ${B.uid}`);
      rows++;
    }
  }
  assert.ok(rows > 60, `${rows} rows`);
});

test('THE CAP: a car still on the road at 4:00 is `cap`, its end tick = the cap; an event past the cap is refused; a match never holds', () => {
  // the ACE never leaves the road: its whole match runs to the cap
  const seed = seedOf(CODE, 'cap', G0), B = botRun(seed, 0, { skill: 'ace' });
  assert.equal(B.result.cause, 'cap');
  const v = judgeMatch({ seed, node: nodeOf(B, G0 + GO_LEAD_MS), playAt: G0 + GO_LEAD_MS });
  assert.ok(v.ok && v.cause === 'cap' && v.end === MATCH_CAP_TICKS && v.corners === B.result.corners, JSON.stringify([v.ok, v.why, v.cause, v.end]));
  const n = nodeOf(B, G0 + GO_LEAD_MS), last = Object.keys(n.c).length;
  n.c[last] = { s: `.${(MATCH_CAP_TICKS + 30 - (B.log.length ? B.log[B.log.length - 1] >> 2 : 0)).toString(36)}`, at: G0 + GO_LEAD_MS + (MATCH_CAP_TICKS + 40) * MS };
  assert.equal(judgeMatch({ seed, node: n, playAt: G0 + GO_LEAD_MS }).ok, false, 'past the cap');
  const h = nodeOf(botRun(seed, 1), G0 + GO_LEAD_MS); h.c[0] = { s: `!a${h.c[0].s.slice(0)}`, at: h.c[0].at };
  assert.equal(judgeMatch({ seed, node: h, playAt: G0 + GO_LEAD_MS }).why, 'too many holds', 'a hidden phone in a match is NOT paused: a hold is refused by name');
});

test('THE RULE SETS: a V4 node is judged by ITS OWN table (the straighten on); a match takes only the match\'s set; an unknown one is refused', () => {
  const seed = seedOf(CODE, 'v4', G0), B4 = botRun(seed, 1, { rules: 'v4' }), n4 = { ...nodeOf(B4, G0 + GO_LEAD_MS), rs: 'v4' };
  const v = judgeMatch({ seed, node: n4, playAt: G0 + GO_LEAD_MS, rules: 'v4' });
  assert.ok(v.ok && v.corners === B4.result.corners && v.rules === 'v4', `${v.why}`);
  const R = createRun(); resetRun(R, seed, RULE_SETS.v4);
  assert.equal(replay(seed, B4.log, RULE_SETS.v4).hash, replay(seed, B4.log, RULE_SETS.v4).hash);
  assert.notEqual(replay(seed, B4.log, RULE_SETS.v4).hash, replay(seed, B4.log, RULE_SETS.v7).hash, 'the version is in the hash: a V4 run is never a V7 one');
  { const a = replay(seed, [], RULE_SETS.v5, undefined, 60), b = replay(seed, [], RULE_SETS.v7, undefined, 60); assert.ok(a.ok && b.ok && a.hash !== b.hash, 'P4C · P6: nor a V5 one a V7 one (the version is in the hash from tick 0)'); }
  assert.equal(judgeMatch({ seed, node: n4, playAt: G0 + GO_LEAD_MS, rules: 'v5' }).why, 'rules', 'a match\'s nodes all name the match\'s set');
  assert.equal(judgeMatch({ seed, node: { ...n4, rs: 'v11' }, playAt: G0 + GO_LEAD_MS }).why, 'rules');
});

test('THE GHOSTS: fed chunk by chunk as the room holds them — the drawn car at most ONE corner off the real one (P4C: TWO on a rare S-bend sample), never OUT before their own `e`, the confirmed car = the judge', () => {
  let samples = 0, worst = 0, two = 0;
  for (let r = 0; r < 12; r++) {
    const seed = seedOf(CODE, `g${r}`, G0 + r), sim = createSim(seed, 7, { cap: 90 * TICK_HZ });
    const C = createRun(); resetRun(C, seed, RULE_SETS[RULES]);
    const G = sim.runs.map(() => createGhost(seed, RULE_SETS[RULES])), truth = sim.runs.map(B => { const R = createRun(); resetRun(R, seed, RULE_SETS[RULES]); return R; });
    const ev = sim.runs.map(B => B.log);
    let t = 0;
    for (; t < 92 * TICK_HZ; t++) {
      const nodes = sim.reveal(t);
      sim.runs.forEach((B, k) => {
        // (the bot's own run to the world's tick — the truth the ghost must show)
        const R = truth[k];
        let i = 0; while (i < ev[k].length && (ev[k][i] >> 2) <= R.car.t) i++;
        if (R.car.st === 0 && R.car.t < t) { let inp = R.car.inp; for (const e of ev[k]) if ((e >> 2) === R.car.t + 1) inp = e & 3; truthStep(R, inp); }
        feedGhost(G[k], nodes[B.uid]);
        stepGhost(G[k], t, t * MS);
        if (!nodes[B.uid].e) assert.ok(!G[k].over, `room ${r} ${B.uid} @${t}: never shown OUT before their own end`);
        if (R.car.st === 0 && !G[k].held && !G[k].lost) { const d = Math.abs(G[k].corners - R.car.corners); worst = Math.max(worst, d); if (d > 1) two++; assert.ok(d <= 2, `room ${r} ${B.uid} @${t}: ${G[k].corners} vs ${R.car.corners}`); samples++; }
      });
    }
    sim.runs.forEach((B, k) => { if (B.result.cause !== 'out') return; assert.equal(G[k].conf.corners, B.result.corners, `${B.uid}: the confirmed car ends where the bot ended`); assert.ok(G[k].over); });   // (a check's short cap is not THE CAP: those drive on to 4:00 in the ghost)
  }
  // (P4C: S-bends come sooner — an S-bend's two corners can both fall inside a flush's lag: TWO off on a rare sample, ONE on 99.5 %)
  assert.ok(samples > 20000 && two <= samples * 0.005, `${samples} samples, worst ${worst} corner(s) off, ${two} samples two off`);
});
function truthStep(R, inp) { R.car.st === 0 && importTick(R, inp); }
import { tick as importTick } from '../js/games/sideways/engine.js';

test('WATCH THE LEADER: an EXACT playback WATCH_DELAY ticks behind — tick for tick the bot\'s own car; a tap = the next; the leader first', () => {
  const seed = seedOf(CODE, 'w', G0), sim = createSim(seed, 3, { skills: ['great', 'great', 'decent'] });
  const C = createRun(); resetRun(C, seed, RULE_SETS[RULES]);
  const G = createGhost(seed, RULE_SETS[RULES]), B = sim.runs[0], R = createRun(); resetRun(R, seed, RULE_SETS[RULES]);
  let checked = 0;
  for (let t = 0; t < 60 * TICK_HZ && R.car.st === 0; t++) {
    feedGhost(G, sim.reveal(t)[B.uid]);
    if (t < WATCH_DELAY) continue;
    const W = stepWatch(G, t - WATCH_DELAY);
    while (R.car.t < t - WATCH_DELAY && R.car.st === 0) { let inp = R.car.inp; for (const e of B.log) if ((e >> 2) === R.car.t + 1) inp = e & 3; importTick(R, inp); }
    if (R.car.st === 0) { assert.deepEqual([W.t, W.x, W.y, W.h], [R.car.t, R.car.x, R.car.y, R.car.h], `@${t}`); checked++; }
  }
  assert.ok(checked > 600, `${checked} ticks exact`);
  const rows = [{ uid: 'a', corners: 9, over: false }, { uid: 'b', corners: 12, over: false }, { uid: 'c', corners: 20, over: true }, { uid: 'me', me: true, corners: 1 }];
  assert.equal(follow(rows), 'b', 'the leader = the most corners still on the road'); assert.equal(nextFollow(rows, 'b'), 'a');
  assert.equal(markText('ALICE', 3), 'ALICE +3'); assert.equal(markText('BEN', -2), 'BEN −2');
  assert.equal(PAINTS.length, 8); for (const p of PAINTS) assert.ok(!/7614f5|9a5cff|ff2fa0/i.test(p), 'never SIDEWAYS\'s violet, never my own pink');
});

test('THE SERVER\'s MATCH: the rows == the bots\' runs, played = who cleared a corner; THE SORE LOSER keeps the match a match; THE COPYCAT bites the later node', () => {
  const seed = seedOf(CODE, MATCH, G0), sim = createSim(seed, 4, { skills: ['great', 'decent', 'decent', 'first'] }), playAt = G0 + GO_LEAD_MS;
  const nodes = {};
  sim.runs.forEach((B, k) => { nodes[B.uid] = nodeOf(B, playAt, { goAt: G0 + k * 7 }); });
  const M = sidewaysMatch({ code: CODE, matchId: MATCH, uids: Object.keys(nodes), nodes });
  assert.ok(M.game, M.why);
  for (const B of sim.runs) assert.deepEqual([M.game.results[B.uid].c, M.game.results[B.uid].t], [B.result.corners, B.result.cornerTick]);
  assert.deepEqual(M.played.sort(), sim.runs.filter(B => swPlayed(M.game.results[B.uid])).map(B => B.uid).sort());
  for (const B of sim.runs) assert.equal(M.game.results[B.uid].m > 0, true, `the row carries the changes the judge kept (${B.uid})`);
  const host = finalPatch({ ...createGame({ matchId: MATCH, participants: Object.fromEntries(Object.keys(nodes).map(u => [u, true])), now: G0 - 5000 }), phase: 'play', seed, playAt, g0: G0, rs: RULES }, nodes, playAt + 1e5, CODE);
  for (const u of Object.keys(nodes)) assert.deepEqual([host.results[u].c, host.results[u].t, host.results[u].w], [M.game.results[u].c, M.game.results[u].t, M.game.results[u].w], `the host's row == the server's (${u})`);
  // THE SORE LOSER: the weakest appends ONE bad chunk (a hold) to his own node → his row refused, but he still PLAYED
  const low = sim.runs[3].uid, n = nodes[low], k = Object.keys(n.c).length;
  const sab = { ...nodes, [low]: { ...n, c: { ...n.c, [k]: { s: '!1', at: n.c[k - 1].at + 10 } } } };
  const M2 = sidewaysMatch({ code: CODE, matchId: MATCH, uids: Object.keys(sab), nodes: sab });
  assert.ok(M2.game.results[low].bad, 'his own row is refused');
  if (swPlayed(M.game.results[low])) { assert.ok(M2.played.includes(low), 'THE SORE LOSER still PLAYED — the winner is paid for a match of four'); assert.equal(prefixCorners(matchStart(CODE, MATCH, sab), sab[low]), sim.runs[3].result.corners); assert.equal(prefixRun(matchStart(CODE, MATCH, sab), sab[low]).m, M.game.results[low].m); }
  // THE COPYCAT: a fifth phone writes the leader's chunks into its own node, each a moment after the leader's arrived
  const lead = sim.runs[0], cp = { go: G0 + 40, rs: RULES, c: {}, e: lead.end.e };
  lead.chunks.forEach((x, i) => { cp.c[i] = { s: x.s, at: nodes[lead.uid].c[i].at + 300 }; });
  const withCopy = { ...nodes, copy: cp }, M3 = sidewaysMatch({ code: CODE, matchId: MATCH, uids: Object.keys(withCopy), nodes: withCopy });
  assert.equal(M3.game.results.copy.bad, 'copy', 'the later node is the copy'); assert.ok(!M3.game.results[lead.uid].bad, 'the leader keeps his run');
  // a late GO (past THE FIRST GO's window) = no run
  const late = { ...nodes, [sim.runs[1].uid]: { ...nodes[sim.runs[1].uid], go: G0 + 6000 } };
  assert.equal(sidewaysMatch({ code: CODE, matchId: MATCH, uids: Object.keys(late), nodes: late }).game.results[sim.runs[1].uid].bad, 'late go');
});

test('HONEST BOTS ARE NEVER COPIES: 8 bots on one road, 16 rooms — no pair is a copy (THE COPYCAT\'s line holds against real-ish hands)', () => {
  let pairs = 0;
  for (let r = 0; r < 16; r++) {
    const seed = seedOf(CODE, `c${r}`, G0 + r), sim = createSim(seed, 8, { cap: 75 * TICK_HZ }), playAt = G0 + GO_LEAD_MS, nodes = {};
    sim.runs.forEach((B, k) => { nodes[B.uid] = nodeOf(B, playAt, { goAt: G0 + k }); });
    const M = sidewaysMatch({ code: CODE, matchId: `c${r}`, uids: Object.keys(nodes), nodes: Object.fromEntries(Object.entries(nodes)) });
    if (!M.game) continue;
    for (const u of Object.keys(nodes)) assert.notEqual(M.game.results[u].bad, 'copy', `room ${r} ${u}`);
    pairs += 28;
  }
  assert.ok(pairs >= 400, `${pairs} pairs`);
});

test('THE DIRECTOR: count → THE FIRST GO → play → final when every run has ended (or the cap + its grace); the calls; matchRow', () => {
  const parts = { a: true, b: true, c: true }, g = createGame({ matchId: MATCH, participants: parts, now: G0 - 3000, look: 'day' });
  assert.deepEqual([g.mode, g.phase, g.look, g.playAt], ['match', 'count', 'day', G0]);
  assert.equal(nextStep(g, { now: G0 - 100, live: { runs: {} }, code: CODE }), null);
  const runs = { a: { go: G0 - 1500 }, b: { go: G0 - 1400 } };
  const p = nextStep(g, { now: G0 + 600, live: { runs }, code: CODE });
  assert.deepEqual([p.phase, p.playAt, p.seed, p.rs], ['play', G0 - 1500 + GO_LEAD_MS, seedOf(CODE, MATCH, G0 - 1500), RULES]);
  const play = { ...g, ...p, g0: G0 - 1500 };
  assert.equal(nextStep(play, { now: play.playAt + 1000, live: { runs }, code: CODE, online: { a: true, b: true, c: true } }), null);
  const f = nextStep(play, { now: capAt(play) + END_GRACE_MS, live: { runs }, code: CODE });
  assert.equal(f.phase, 'final', 'the cap + its grace ends any match');
  assert.deepEqual(matchRow({ ok: false, why: 'thumb' }).bad, 'thumb');
  // the calls: a caller who was OUT named a player still on the road, the right one
  const res = { a: { c: 40, t: 3000, w: 'out', e: 3100 }, b: { c: 12, t: 900, w: 'out', e: 1000 }, c: { c: 0, t: 0, w: 'out', e: 50 } };
  const calls = scoreCalls({ ...play, participants: parts }, { a: { go: G0 - 1500 }, b: { go: G0 - 1400, k: { w: 'a', at: play.playAt + 1000 * MS + 2000 } }, c: { go: G0 - 1300 } }, res);
  assert.equal(calls.b.ok, true, "a right call (one rival left: the playlist gives it no points — core/playlist.js#callBonus)");
  assert.equal(gameStandings({ participants: parts, results: res })[0].uid, 'a');
});

test('ZERO GARBAGE + NO PAGE in a frame: the ghosts\' frame functions make nothing (a static scan of their bodies)', () => {
  const src = readFileSync(new URL('../js/games/sideways/ghosts.js', import.meta.url), 'utf8');
  const body = head => { const i = src.indexOf(head); assert.ok(i >= 0, head); let d = 0, j = src.indexOf('{', i); const s = j; for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; } return src.slice(s, j + 1); };
  for (const head of ['export function stepGhost(G, tau, now) {', 'function stepOne(G, K, cur) {', 'function advance(G, K, cur, t) {', 'export function stepWatch(G, tick) {']) {
    const b = body(head).replace(/\/\/[^\n]*/g, '');
    assert.doesNotMatch(b, /new |=>|\[\]|\{ [a-z]+:|`|\.push\(|\.slice\(|\.map\(|\.filter\(/, `${head.trim()}: allocates nothing`);
    assert.doesNotMatch(b, /document|textContent|style|classList/, `${head.trim()}: no page`);
  }
});

test('A SEAT IS NOT A PLAY in a MATCH (FIX A — M2): a phone that only wrote its GO (a car nobody steers — 1 corner, 0 changes) is NOT a player; the real one is', () => {
  const seed = seedOf(CODE, MATCH, G0), sim = createSim(seed, 2, { skills: ['decent', 'decent'] }), playAt = G0 + GO_LEAD_MS;
  const real = sim.runs[0], nodes = { [real.uid]: nodeOf(real, playAt, { goAt: G0 }), idle: { go: G0 + 9, rs: RULES } };
  const M = sidewaysMatch({ code: CODE, matchId: MATCH, uids: Object.keys(nodes), nodes });
  assert.ok(M.game, M.why);
  assert.ok(M.game.results.idle.c <= 1 && M.game.results.idle.m === 0, `the idle car: ${JSON.stringify(M.game.results.idle)}`);
  assert.deepEqual(M.played, [real.uid], 'only the player who steered PLAYED — the room pays as a run alone (A RUN ALONE IN A ROOM)');
});

test('WATCH THE LEADER never parks on a dead phone (FIX A — S5): a LOST leader is left for a live car; TAP FOR THE NEXT skips lost phones while a live one is left', () => {
  const rows = [{ uid: 'a', corners: 30, over: false, lost: true, gone: false }, { uid: 'b', corners: 12, over: false, lost: false, gone: false }, { uid: 'c', corners: 20, over: true, lost: false, gone: false }, { uid: 'me', corners: 5, over: true, me: true }];
  assert.equal(follow(rows, 'a'), 'b', 'the watched leader went silent: the live car');
  assert.equal(follow(rows), 'b');
  assert.equal(nextFollow(rows, 'b'), 'b', 'the only live car stays the next');
  assert.equal(nextFollow(rows.map(r => (r.uid === 'b' ? { ...r, over: true } : r)), 'b'), 'a', 'nobody live: the lost one is still shown before the finished');
});

test('A CLOSED TAB NEVER HOLDS THE PODIUM (FIX A — S3): a silent node is ended at its OWN replayed out + the judge\'s allowances (≈ 30 s after its last word, not 93); a live node never; the server\'s live list agrees', async () => {
  const { endedFor, silentOutAt, liveOf, SILENT_MS, IDLE_OUT_MS, DROP_WAIT_MS } = await import('../js/games/sideways/match.js');
  const seed = seedOf(CODE, 'cl1', G0), sim = createSim(seed, 2, { skills: ['decent', 'decent'], cap: 120 * TICK_HZ }), playAt = G0 + GO_LEAD_MS;
  const B = sim.runs[0], cutT = 20 * TICK_HZ, node = { go: G0, rs: RULES, c: {} };
  B.chunks.filter(k => k.at <= cutT).forEach((k, i) => { node.c[i] = { s: k.s, at: Math.round(playAt + k.at * MS) }; });
  const last = Math.max(...Object.values(node.c).map(k => k.at)), game = { mode: 'match', matchId: 'cl1', seed, playAt, g0: G0, rs: RULES, phase: 'play' };
  const outAt = silentOutAt({ seed, playAt, rs: RULES }, node);
  assert.ok(outAt != null && outAt - last < 40000 && outAt - last > 20000, `the silent car's end ${((outAt - last) / 1000).toFixed(1)} s after its last word`);
  assert.equal(endedFor(game, node, last + SILENT_MS - 1, false), false, 'not before the silence');
  assert.equal(endedFor(game, node, outAt - 1, false), false, 'not before its replayed out + the allowances');
  assert.equal(endedFor(game, node, outAt, false), true, 'ended there — offline or not');
  assert.ok(outAt < last + IDLE_OUT_MS + DROP_WAIT_MS - 50000, 'long before the old 93 s');
  const tree = { [B.uid]: node, b: { go: G0 + 5, rs: RULES, c: {} } };
  const L = liveOf({ code: CODE, matchId: 'cl1', tree, now: outAt + 1, online: { [B.uid]: false, b: true } });
  assert.ok(!L.uids.includes(B.uid), `the server's live list lets the silent car go (${JSON.stringify(L)})`);
});
