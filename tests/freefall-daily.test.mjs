// FREEFALL DAILY A — G1: THE ENGINE's DAILY MODE + THE PAUSE (js/games/freefall/legs.js — THE HELD TRY = LEGS; docs/freefall.md "THE DAILY").
// REPLAY = LIVE with holds at random floors over many seeds × the four bots (a try's legs built the way the phone + the server build them:
// each leg's chunks in LOCAL ticks, stamped on the leg's own clock), a LOST chunk (the hold's chunk late → the hold did not count → the try
// ends there, scored as it stands), a hold never changes the outcome, THE BOTTOM (200), THE CAP (3:00), the ranking keys, the 4th hold.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, stepTo, turn, hold, isOver, resultOf, logOf as engineLog, floorNow } from '../js/games/freefall/engine.js';
import { judgeRun, isHold, replay } from '../js/games/freefall/replay.js';
import { makeBot, playBot, BOT_IDS } from '../js/games/freefall/bot.js';
import { RULE_SETS, TICK_HZ, SLICES, BALL, GAP, TURN } from '../js/games/freefall/tuning.js';
import { kindAtTick, sliceStart, wrap, angDiff } from '../js/games/freefall/tower-gen.js';
import { HOLDS, ROOM_HOLDS, LEAD_MS, legEnd, logOf, judgeTry, judgedLog, standAfter, resumeProblem, packLeg, ffScore, ffFloors, ffTick, nextHoldKind, holdsLeft, holdsOf, legsOf, eventsBefore } from '../js/games/freefall/legs.js';
// (FREEFALL ENDLESS, Dec 1: a run made here names no rule set = a CLASSIC run — this file's numbers are the classic row's)
const MODES = RULE_SETS.classic.modes;

const MS = 1000 / TICK_HZ;
const G0 = Date.UTC(2026, 10, 28, 18, 0, 0);

test('THE DAILY ROW: THE BOTTOM at 200, the 3:00 cap, 3 holds a try + THE ROOM WINS\' 3 free ones (MODES.daily.holds 0 → 3)', () => {
  assert.deepEqual(MODES.daily, { finish: 200, capTicks: 3 * 60 * TICK_HZ, holds: 3, roomHolds: 3 });
  assert.equal(HOLDS, 3); assert.equal(ROOM_HOLDS, 3);
  assert.equal(MODES.match.holds, 0, 'a match never holds'); assert.equal(MODES.solo.holds, 3);
});

/** a bot plays a DAILY try, HOLDING after each floor in `holdAt` (the page hidden there) — room[h] = THE ROOM WINS' free hold */
function play(seed, botId, bseed, holdAt = [], room = []) {
  const run = createRun({ seed, mode: 'daily' }), bot = makeBot(botId, bseed), holds = [];
  for (let h = 0; h <= holdAt.length; h++) {
    playBot(run, bot, { maxFloor: h < holdAt.length ? holdAt[h] : Infinity });
    if (h === holdAt.length || isOver(run)) break;
    const T = run.t + 1 + ((h * 7 + seed.length) % 13);
    if (!hold(run, T, null, !!room[h])) break;
    holds.push(T);
  }
  if (holds.length === holdAt.length) playBot(run, bot);
  return { run, holds };
}
/**
 * the try's LEGS the way the phone writes them + the server opens them: leg k = the events after hold k − 1 up to (and with) hold k, its
 * chunks cut every 250 ms of its play (the writer's beat), stamped at the leg's GO + the event's local time + `lag` — `late` = the leg whose
 * LAST chunk (the hold's) lands that long after its moment (a lost / slow chunk), `upTo` = only the legs the server has opened so far
 */
function legsFrom(run, holds, { lag = 140, late = -1, lateMs = 5000, upTo = Infinity, room = [] } = {}) {
  const ev = engineLog(run), l = {}, nodes = {};
  let start = 0;
  for (let k = 0; k <= holds.length && k < upTo; k++) {
    const T0 = k ? holds[k - 1] : 0, go = G0 + k * 600_000, z = legEnd(go, T0);
    let end = ev.length;
    if (k < holds.length) { end = ev.findIndex((e, i) => i >= start && isHold(e) && e.t === holds[k]) + 1; }
    const c = {};
    let a = 0, n = 0;
    while (a < end - start) {
      let b = a + 1;
      const t0 = ev[start + a].t;
      while (b < end - start && ev[start + b].t - t0 < 250 / MS && b - a < 30) b++;
      const s = packLeg(run, start, T0, a, b), lastT = ev[start + b - 1].t;
      let at = go + (lastT - T0) * MS + lag;
      if (k === late && b === end - start) at += lateMs;
      c[n++] = { s, at: Math.round(at) };
      a = b;
    }
    l[k] = { u: 'uid1', go, z, t: T0, ...(k > 0 && room[k - 1] ? { r: 1 } : {}) };
    nodes[k] = { go, z, p: 'pid1', ...(n ? { c } : {}) };
    start = end;
  }
  return { tr: { l }, nodes };
}
const same = (a, b, msg) => assert.deepEqual({ f: a.f, k: a.k, w: a.w, b: a.b, br: a.br }, { f: b.floor, k: b.tick, w: b.cause, b: b.bounces, br: b.bestRun }, msg);

test('REPLAY = LIVE: a try held at random floors (0 … 3 holds) — the legs\' log IS the phone\'s log, THE JUDGE\'s answer IS the phone\'s run (40 seeds × 4 bots)', () => {
  let held = 0, n = 0, made = 0;
  for (let i = 0; i < 40; i++) for (const id of BOT_IDS) {
    const seed = `f${(i * 2654435761 >>> 0).toString(16)}`, nh = (i + id.length) % 4;
    const at = Array.from({ length: nh }, (_, k) => 3 + k * (4 + (i % 9)) + (k ? 0 : i % 5));
    const { run, holds } = play(seed, id, `b${i}`, at);
    const { tr, nodes } = legsFrom(run, holds);
    const L = logOf(tr, nodes);
    assert.ok(!L.why && !L.cut, `${seed} ${id}: no refusal, no cut (${L.why || (L.cut && L.cut.why) || ''})`);
    assert.deepEqual(L.events, engineLog(run), `${seed} ${id}: the legs' log = the phone's own log (${holds.length} holds)`);
    const J = judgeTry({ seed, tr, nodes });
    same(J, resultOf(run), `${seed} ${id}: THE JUDGE = the phone`);
    assert.equal(J.h, Math.max(0, holds.length - (isHold(L.events[L.events.length - 1]) ? 1 : 0)), 'the holds the judge counts (a trailing one dropped)');
    held += holds.length; n++; if (J.made) made++;
  }
  assert.ok(held > 100, `holds played: ${held} over ${n} tries`);
});

test('EXACT RESUME: a try HELD right now — the log ends in its hold (`held`), the run rebuilt from the server\'s log stands EXACTLY where the phone\'s did; the next leg goes on at that tick', () => {
  for (let i = 0; i < 30; i++) {
    const seed = `fh${i}`, id = BOT_IDS[i % 4];
    const run = createRun({ seed, mode: 'daily' }), bot = makeBot(id, `x${i}`);
    playBot(run, bot, { maxFloor: 4 + (i % 11) });
    if (isOver(run)) continue;
    const T = run.t + 1 + (i % 9);
    assert.equal(hold(run, T), true);
    const { tr, nodes } = legsFrom(run, [T], { upTo: 1 });
    const L = logOf(tr, nodes);
    assert.deepEqual(L.held, { t: T, a: run.a }, `${seed}: held at ${T}`);
    assert.equal(resumeProblem(seed, L.events, L.held), null);
    const back = standAfter(seed, L.events);
    for (const k of ['t', 'a', 'floor', 'fl', 'pl', 'nl', 'll', 'dk', 'dn', 'clean', 'blaze', 'nb', 'holds', 'mt', 'st']) assert.deepEqual(back[k], run[k], `${seed}: ${k}`);
  }
});

test('A LOST CHUNK: the hold\'s chunk lands 5 s late → the hold did NOT count (THE PAUSE GAP): the try ends there — cut before that chunk, scored as it stands', () => {
  let cuts = 0;
  for (let i = 0; i < 40; i++) {
    const seed = `fl${i}`, id = BOT_IDS[i % 4];
    const { run, holds } = play(seed, id, `l${i}`, [5 + (i % 7)]);
    if (!holds.length) continue;
    const { tr, nodes } = legsFrom(run, holds, { late: 0, upTo: 1 });
    const L = logOf(tr, nodes);
    assert.ok(L.cut && L.cut.why === 'pause' && !L.held, `${seed}: cut at the pause (${JSON.stringify(L.cut)})`);
    // (the judge = the events BEFORE the late chunk, the tower standing still after them until the rules end the run)
    const J = judgeTry({ seed, tr, nodes });
    const v = judgeRun({ seed, mode: 'daily', log: judgedLog(L.events) });
    assert.ok(v.ok); assert.equal(J.f, v.floor); assert.equal(J.cut, 1);
    assert.ok(L.events.length < engineLog(run).findIndex(e => isHold(e)) + 1, 'the late chunk\'s events are not in the log');
    cuts++;
  }
  assert.ok(cuts >= 25, `lost-chunk tries: ${cuts}`);
});

test('A HOLD NEVER CHANGES THE OUTCOME: the judged log with its holds taken out replays to the SAME run, tick for tick', () => {
  for (let i = 0; i < 40; i++) {
    const seed = `fo${i}`, { run, holds } = play(seed, BOT_IDS[i % 4], `o${i}`, [2 + (i % 6), 9 + (i % 5), 15 + (i % 4)]);
    const log = engineLog(run), bare = log.filter(e => !isHold(e));
    const a = replay({ seed, mode: 'daily', log }), b = replay({ seed, mode: 'daily', log: bare });
    const strip = r => { const { holds: _h, rh: _r, used: _u, ...x } = r; void _h; void _r; void _u; return x; };
    assert.deepEqual(strip(a), strip(b), `${seed}: ${holds.length} holds change nothing`);
  }
});

/** THE PERFECT DIVE (the stage's `dive`): every floor's gap, the real engine — a run that reaches THE BOTTOM */
function dive(seed, upTo = 300, holdAt = -1) {
  const run = createRun({ seed, mode: 'daily' });
  while (!isOver(run) && run.floor < upTo) {
    const fl = floorNow(run), p = wrap(BALL - run.a - fl.twist);
    let best = null;
    for (let k = 0; k < SLICES; k++) if (kindAtTick(fl, k, run.nl, run.R) === GAP) { const d = angDiff(sliceStart(k) + 170, p); if (best == null || Math.abs(d) < Math.abs(best)) best = d; }
    let rest = best == null ? 0 : -best;
    for (let t = Math.max(run.mt + 1, run.ll + 1, 0); t <= run.nl && rest !== 0; t++) rest -= turn(run, t, rest);
    stepTo(run, run.nl);
    if (run.floor === holdAt && !isOver(run)) hold(run, run.t + 2);
  }
  return run;
}
test('THE BOTTOM: floor 200 ENDS the try as MADE (the judge says so through its legs) · THE CAP: a try never goes past 3:00 — a hold at / past it refused', () => {
  const run = dive('fbottom', 300, 120);
  assert.equal(run.st, 'made'); assert.equal(run.floor, 200);
  const T = run.ht[0], { tr, nodes } = legsFrom(run, [T]);
  const J = judgeTry({ seed: 'fbottom', tr, nodes });
  assert.equal(J.f, 200); assert.equal(J.made, 1); assert.equal(J.w, 'made'); assert.equal(J.ft.includes('bottom') && J.ft.includes('harbor'), true);
  // THE CAP (3:00 of PLAY): the engine refuses a hold at it; a held tick at it can not go on
  const cap = MODES.daily.capTicks, r2 = createRun({ seed: 'fcap', mode: 'daily' });
  assert.equal(hold(r2, cap), false, 'a hold at the cap: refused');
  assert.equal(resumeProblem('fcap', [], { t: cap }), 'cap');
  // a still tower: the darkness ends it long before the cap — the judge's own end
  const idle = judgeRun({ seed: 'fcap', mode: 'daily', log: [] });
  assert.ok(idle.ok && idle.end < cap && idle.cause === 'dark');
  // a run that would play on: the cap ends it where it stands, at its tick
  const longRun = replay({ seed: 'fbottom', mode: 'daily', log: engineLog(run).filter(e => !isHold(e)), until: null });
  assert.ok(longRun.end <= cap);
});

test('THE RANKING: the most floors first, then the EARLIER tick — ONE number (better: high)', () => {
  assert.ok(ffScore(51, 9000) > ffScore(50, 100), 'a floor more beats any tick');
  assert.ok(ffScore(50, 100) > ffScore(50, 200), 'the same floors: the earlier tick wins');
  assert.equal(ffFloors(ffScore(137, 4321)), 137); assert.equal(ffTick(ffScore(137, 4321)), 4321);
  assert.equal(ffFloors(ffScore(0, 0)), 0); assert.ok(ffScore(200, MODES.daily.capTicks) > ffScore(199, 0));
});

test('THE 4th HOLD: the engine refuses it, THE JUDGE refuses a log with it; THE ROOM WINS\' free holds are outside the 3 (and capped at 3)', () => {
  const run = createRun({ seed: 'f4', mode: 'daily' });
  for (let k = 0; k < 3; k++) { stepTo(run, run.t + 30); assert.equal(hold(run, run.t + 1), true, `hold ${k + 1}`); }
  stepTo(run, run.t + 30);
  assert.equal(hold(run, run.t + 1), false, 'the 4th player hold: refused by the engine');
  assert.equal(hold(run, run.t + 1, null, true), true, 'a ROOM hold still goes (free)');
  assert.equal(run.holds, 3); assert.equal(run.rh, 1);
  const H = t => ({ k: 'hold', t }), Hr = t => ({ k: 'hold', t, r: 1 });
  assert.equal(judgeRun({ seed: 'f4', mode: 'daily', log: [H(10), H(20), H(30), H(40)] }).why, 'too many holds', 'the judge: a 4th player hold');
  assert.equal(judgeRun({ seed: 'f4', mode: 'daily', log: [H(10), H(20), H(30), Hr(40), Hr(50), Hr(60)] }).ok, true, '3 + 3 room');
  assert.equal(judgeRun({ seed: 'f4', mode: 'daily', log: [Hr(10), Hr(20), Hr(30), Hr(40)] }).why, 'too many holds', 'a 4th room hold');
  assert.equal(judgeRun({ seed: 'f4', mode: 'match', log: [H(10)] }).why, 'too many holds', 'a match never holds');
  assert.equal(judgeRun({ seed: 'f4', mode: 'daily', log: [{ k: 'hold', t: 10, r: 2 }] }).why, 'entry', 'r is 1 or absent');
  // the record's side: the legs say which holds were the room's
  const tr = { l: { 0: { u: 'u', go: 1, z: 9e12, t: 0 }, 1: { u: 'u', go: 2, z: 9e12, t: 5 }, 2: { u: 'u', go: 3, z: 9e12, t: 9, r: 1 }, 3: { u: 'u', go: 4, z: 9e12, t: 12 }, 4: { u: 'u', go: 5, z: 9e12, t: 14 } } };
  assert.deepEqual(holdsOf(tr), { h: 3, r: 1 }); assert.equal(holdsLeft(tr), 0); assert.equal(nextHoldKind(tr), null, 'no player hold left');
  assert.equal(nextHoldKind({ ...tr, room: 1 }), 'room', 'a free one owed');
  assert.equal(legsOf(tr).length, 5);
  // a room hold IN THE LEGS: the log carries its `r`, the judge counts it apart
  const { run: r3, holds } = play('froom', 'good', 'r', [3, 6, 9, 12], [false, true, false, false]);
  if (holds.length === 4) {
    const { tr: t3, nodes } = legsFrom(r3, holds, { room: [false, true, false, false] });
    const L = logOf(t3, nodes);
    assert.equal(L.events.filter(e => isHold(e) && e.r === 1).length, 1);
    const J = judgeTry({ seed: 'froom', tr: t3, nodes });
    assert.ok(!J.bad, `3 player holds + 1 room: judged (${J.bad || ''})`); same(J, resultOf(r3), 'REPLAY = LIVE with a room hold');
  }
});

test('THE LEGS\' CLOCKS: a leg ahead of its own clock = REFUSED · a leg whose hold does not back the next one = cut there · another profile\'s node = refused · a slowed leg = cut', () => {
  const { run, holds } = play('fclk', 'good', 'c', [6]);
  assert.equal(holds.length, 1);
  // ahead: leg 1's chunks stamped 30 s BEFORE their moment
  const A = legsFrom(run, holds);
  for (const c of Object.values(A.nodes[1].c)) c.at = Math.round(A.nodes[1].go + (c.at - A.nodes[1].go) * 0.5);   // (its moves stamped at half their own play time: ahead)
  assert.equal(judgeTry({ seed: 'fclk', ...A }).bad, 'ahead of the clock');
  // a next leg that is not at the hold's tick
  const B = legsFrom(run, holds); B.tr.l[1].t += 5;
  const LB = logOf(B.tr, B.nodes); assert.equal(LB.cut && LB.cut.why, 'leg');
  // another profile's node (its GO is not the leg's)
  const C = legsFrom(run, holds); C.nodes[0].go += 1;
  assert.equal(judgeTry({ seed: 'fclk', ...C }).bad, 'other leg');
  // slow motion: leg 1's chunks land 20 s behind their play, no silence to explain it
  const D = legsFrom(run, holds);
  const keys = Object.keys(D.nodes[1].c || {});
  if (keys.length > 3) { let k = 0; for (const c of Object.values(D.nodes[1].c)) { c.at += 20_000 * Math.min(1, k / 3) + 500 * k; k++; } const LD = logOf(D.tr, D.nodes); assert.ok(LD.cut || LD.why, 'a slowed leg is never taken whole'); }
  // the writer's events-before (a leg's base)
  assert.equal(eventsBefore(run, holds[0]), engineLog(run).findIndex(e => isHold(e)) + 1);
  assert.equal(LEAD_MS, 3000);
});

test('AN EMPTY LEG (THE FRESH-EYES REVIEW #1 — hidden in a 3 · 2 · 1, a START whose answer was lost): the run stands at the leg\'s start — the last one = held there; one between = the next leg at the same tick, REPLAY = LIVE', () => {
  // leg 0 empty: held at tick 0 (nothing played)
  const tr0 = { l: { 0: { u: 'u', go: G0, z: legEnd(G0, 0), t: 0 } } };
  assert.deepEqual(logOf(tr0, { 0: { go: G0, z: tr0.l[0].z } }).held, { t: 0, a: 0 });
  assert.equal(resumeProblem('fe0', [], { t: 0 }), null);
  // a held run whose resumed leg 1 stayed empty, then leg 2 at the SAME tick plays on: the log = the phone's
  const { run, holds } = play('fe1', 'good', 'e', [5]);
  assert.equal(holds.length, 1);
  const { tr, nodes } = legsFrom(run, holds);
  const H = holds[0], go1 = G0 + 600_000, go2 = G0 + 1_200_000;
  tr.l[2] = { ...tr.l[1], go: go2, z: legEnd(go2, H) };
  tr.l[1] = { u: 'uid1', go: go1, z: legEnd(go1, H), t: H };
  nodes[2] = { ...(nodes[1] || {}), go: go2, z: tr.l[2].z };
  if (nodes[2].c) for (const c of Object.values(nodes[2].c)) c.at += 600_000;
  nodes[1] = { go: go1, z: tr.l[1].z, p: 'pid1' };
  const L = logOf(tr, nodes);
  assert.ok(!L.why && !L.cut, JSON.stringify(L.cut || L.why || ''));
  assert.deepEqual(L.events, engineLog(run), 'the empty leg passes through');
  same(judgeTry({ seed: 'fe1', tr, nodes }), resultOf(run), 'REPLAY = LIVE across an empty leg');
  // the empty leg as the LAST one: held at the hold's tick again
  delete tr.l[2]; delete nodes[2];
  assert.equal(logOf(tr, nodes).held.t, H);
  // a REFUSED try scores 0 (never above an honest 0-floor try)
  assert.equal(judgeTry({ seed: 'fe1', tr: { l: { 0: tr.l[0] } }, nodes: { 0: { ...nodes[0], go: nodes[0].go + 1 } } }).s, 0);
});
