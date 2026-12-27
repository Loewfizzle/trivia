// BORDERLINE — WHOLE MATCHES (js/games/borderline/match/; docs/borderline.md "A MATCH"): PURE. The real director over a room in memory, every phone's own run beside it, a clock by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRoom, botAnswer, apply } from '../js/games/borderline/match/room.js';
import { nextStep, createSolo, createGame, waitedFor } from '../js/games/borderline/match/director.js';
import { createMatchSource, placeOf, verdictOf } from '../js/games/borderline/match/source.js';
import { FIND_AT, STEPS, GRACE, BEAT, LAST_ONE, LAST_OF_TWO, TWO_GETS, READY_MAX, CHANCE, BEAT_ALL, limitOf, arriveMs, tellMs, deckOf, askAt, scores, ranking, finalRanks, shorts, dealMatch, nightOf, packPut, orderOf, grade } from '../js/games/borderline/match/logic.js';
import { LONG, EACH, step, answer, choose, tapState, lockIn, skip, leftOf, scoreOf, shownOf } from '../js/games/borderline/stop.js';
import { stepOf } from '../js/games/borderline/steps.js';
import { GROUPS, TIERS, groupOf } from '../js/games/borderline/questions.js';
import { ORDER } from '../js/games/borderline/look.js';

const T0 = 1_800_000_000_000, NAMES = ['MIA', 'MIKE', 'BEN', 'ZOE', 'ANA', 'LEO', 'KIM', 'TOM'], people = n => NAMES.slice(0, n).map((name, i) => ({ uid: `u${i}`, name }));
const right = (g, k) => (k === FIND_AT ? packPut(deckOf(g).states.map(s => s.key)) : askAt(deckOf(g), k).right), wrong = (g, k) => (k === FIND_AT ? ',,,,' : (askAt(deckOf(g), k).right + 1) % 4);
/** a match played to its end: say(uid number, k, game) → { ms, a } or null (never answers) · each(room, t) once a tick · → the room */
function play(n, say, { seed = 's1', used = {}, each = null, ready = () => true, dt = 50, matchId = 'm1' } = {}) {
  const R = createRoom({ people: people(n), seed, used, now: T0, matchId }); let t = T0; for (const [i, p] of R.people.entries()) if (ready(i)) R.ready[p.uid] = true;
  for (let i = 0; i < 40000 && R.game.phase !== 'final'; i++) {
    t += dt; const g = R.game; if (g.phase === 'play' && t >= g.at) R.people.forEach((p, j) => { if (!R.online[p.uid] || (R.done[g.k] && R.done[g.k][p.uid])) return; const s = say(j, g.k, g); if (s && t >= g.at + s.ms) R.lock(p.uid, g.k, s.a, g.at + s.ms); });
    R.tick(t); if (each) each(R, t);
  }
  assert.equal(R.game.phase, 'final', 'the match ends'); R.t = t; return R;
}
const S = (R, i) => scores(R.game)[`u${i}`];

test('TWO PLAYERS, a whole match: 16 steps, 20 answers each, the smaller time breaks the tie, the places', () => {
  const R = play(2, (i, k, g) => ({ ms: 1000 + i * 500, a: right(g, k) })); assert.equal(Object.keys(R.game.res).length, STEPS); assert.deepEqual([S(R, 0).right, S(R, 1).right], [20, 20]); assert.deepEqual([S(R, 0).ms, S(R, 1).ms], [16000, 24000]);
  assert.deepEqual(finalRanks(R.game), [{ uid: 'u0', rank: 1 }, { uid: 'u1', rank: 2 }]); assert.ok(ranking(R.game).every(p => p.tie), 'the time is said: it decided');
});
test('EIGHT PLAYERS as people play: everyone graded at every step, the places in order; nobody waits for more than the clock', () => {
  const R = play(8, (i, k, g) => botAnswer(g, `u${i}`, i, k)), l = ranking(R.game); assert.equal(l.length, 8); for (let k = 0; k < STEPS; k++) assert.equal(Object.keys(R.game.res[k]).length, 8);
  for (let i = 1; i < 8; i++) assert.ok(l[i - 1].right > l[i].right || (l[i - 1].right === l[i].right && l[i - 1].ms <= l[i].ms)); assert.ok(l.every(p => p.right >= 0 && p.right <= 20)); assert.ok(R.t - T0 < 6 * 60_000, `${(R.t - T0) / 1000} s`);
});
test('ONE MOMENT FOR EVERYONE: question by question the clock opens exactly after the reveal + the way, the same for all; a reveal is as long as the longest there is', () => {
  const R = play(3, (i, k, g) => ({ ms: 700, a: i ? right(g, k) : wrong(g, k) })); let last = null;
  for (const { p } of R.steps) { if (p.at == null) continue; if (last != null) { const k = p.k; assert.equal(p.at, p.ta + p.tl + arriveMs(k)); assert.ok(p.tl <= tellMs(k - 1)); assert.equal(p.ends, p.at + limitOf(k)); } last = p.at; }
  assert.equal(tellMs(0), LONG.wrong); assert.equal(tellMs(3), LONG.wrong); assert.equal(tellMs(FIND_AT), 5 * EACH.miss + EACH.beat);
});
test('IT GOES ON when all who are here have answered, or when the clock is out (+ 1 s for a last-moment tap); the last chance to change; then a short beat', () => {
  const at = []; const R = play(3, (i, k, g) => (k === 2 && i === 1 ? null : { ms: 900 + i * 100, a: right(g, k) }), { each: (r, t) => { const s = r.steps.at(-1); if (s && s.t === t) at.push([t, s.p]); } });
  const shut = at.filter(([, p]) => p.ca); assert.equal(shut.length, STEPS); shut.forEach(([t], k) => { const tell = at.find(([u, p]) => u > t && p.ta)[1].ta, open = k ? at.filter(([, p]) => p.at)[k][1].at : at[0][1].at; const last = shut[k][1], all = at.filter(([, p]) => p.allIn)[k > 10 ? k - 2 : k > 2 ? k - 1 : k], free = k !== 2 && k !== FIND_AT; assert.equal(tell - t, free ? BEAT_ALL + 50 : BEAT, `step ${k}: the beat`); void last; let late = t - open; if (free) { assert.equal(t - all[0], CHANCE); late -= CHANCE; } if (k === 2) assert.ok(late >= limitOf(2) + GRACE && late < limitOf(2) + GRACE + 60, `${late}`); else assert.ok(late >= 1100 && late < 1160, `step ${k}: ${late}`); });
  assert.deepEqual(R.game.res[2].u1, { a: -1, t: limitOf(2), r: 0 }); assert.ok(BEAT >= 500 && BEAT <= 1000);
});
test('A LAST-MOMENT TAP counts: stamped up to a second after zero it is taken, its time is the whole clock and no more', () => {
  const zero = k => (k === FIND_AT ? 500 + TWO_GETS : limitOf(k)), R = play(2, (i, k, g) => ({ ms: i ? zero(k) + 700 : 500, a: right(g, k) })); assert.equal(S(R, 1).right, 20);
  for (let k = 0; k < STEPS; k++) { const t = R.game.res[k].u1.t; assert.ok(t <= zero(k) + (k === FIND_AT ? 50 : 0) && t >= zero(k), `step ${k}: ${t}`); }
});
test('THE LAST ONE ON THE MAP: 10 s once all the others have locked in, 25 s with two players, never more than was left, said once', () => {
  for (const [n, most] of [[2, TWO_GETS], [4, LAST_ONE]]) {
    const R = play(n, (i, k, g) => (k === FIND_AT ? (i === n - 1 ? null : { ms: 5000 + i * 100, a: right(g, k) }) : { ms: 500, a: right(g, k) })), hurry = R.steps.filter(s => s.p.last); assert.equal(hurry.length, 1); assert.equal(hurry[0].p.last, `u${n - 1}`); assert.equal(hurry[0].p.ends - hurry[0].t, most);
    const shut = R.steps.find(s => s.p.ca && s.t > hurry[0].t); assert.ok(Math.abs(shut.t - hurry[0].p.ends - GRACE) < 60); assert.equal(R.game.res[FIND_AT][`u${n - 1}`].r, '00000');
  }
  assert.deepEqual([LAST_ONE, TWO_GETS, LAST_OF_TWO], [10000, 25000, 15000]); /* (the last one: the server's judge and pages opened before Dec 27 read it) */ assert.match(readFileSync(new URL('../js/ui/help.js', import.meta.url), 'utf8'), /gets 10 seconds, or 25 with two players/);
  const late = play(3, (i, k, g) => (k === FIND_AT ? (i === 2 ? { ms: 44000, a: right(g, k) } : { ms: 37000, a: right(g, k) }) : { ms: 500, a: right(g, k) })); assert.ok(!late.steps.some(s => s.p.last), 'eight seconds were left: nothing is said'); assert.equal(late.game.res[FIND_AT].u2.r, '11111');
});
test('A PLAYER WHO LEAVES or loses the signal is not waited for; what is missing costs the whole clock; one who comes back plays on', () => {
  const R = play(3, (i, k, g) => ({ ms: 800, a: right(g, k) }), { each: r => { if (r.game.k >= 5 && r.game.k < 8) delete r.online.u1; else r.online.u1 = true; if (r.game.k >= 12) delete r.online.u2; } });
  assert.equal(S(R, 0).right, 20); assert.equal(S(R, 1).right, 17); assert.ok(S(R, 2).right < 20); const D = R.steps.filter(s => s.p.at).map(s => s.p.at); assert.ok(D.length === STEPS); assert.ok(R.t - T0 < 200_000, 'nobody waited for them'); assert.equal(finalRanks(R.game)[0].uid, 'u0');
});
test('A REFRESH IS NOT GOING AWAY: a phone that dropped less than five seconds ago is still waited for; whoever comes back while the last one places is the last one next, without new seconds', () => {
  const g = { participants: { a: true, b: true, c: true } }, now = 1e6, was = ms => ({ b: { online: false, lastSeen: now - ms }, c: { online: false, lastSeen: 0 } }); assert.deepEqual(waitedFor(g, { a: true }, was(4900), now), { a: true, b: true }); assert.deepEqual(waitedFor(g, { a: true }, was(5000), now), { a: true }); assert.deepEqual(waitedFor(g, { a: true }, null, now), { a: true });
  const m = { ...createGame({ matchId: 'm', participants: g.participants, names: {}, seed: 's', now }), phase: 'play', k: FIND_AT, ck: String(FIND_AT), at: now, ends: now + 45000 }, on = { a: true, b: true, c: true };
  const one = nextStep(m, { now: now + 8000, online: { a: true, b: true }, done: { a: true } }); assert.deepEqual([one.last, one.ends], ['b', now + 18000]); const two = { ...m, ...one }; assert.equal(nextStep(two, { now: now + 9000, online: on, done: { a: true } }), null);
  const three = nextStep(two, { now: now + 12000, online: on, done: { a: true, b: true } }); assert.deepEqual([three.last, three.ends], ['c', now + 18000]);
});
test('ONE WHO NEVER ANSWERS, all wrong, all right: 0 and 20, the whole clock for nothing', () => {
  const R = play(3, (i, k, g) => (i === 0 ? null : { ms: 1000, a: i === 1 ? wrong(g, k) : right(g, k) })); assert.deepEqual(['u2', 'u1', 'u0'], ranking(R.game).map(p => p.uid)); assert.deepEqual([S(R, 0).right, S(R, 1).right, S(R, 2).right], [0, 0, 20]);
  assert.equal(S(R, 0).ms, Array.from({ length: STEPS }, (_, k) => limitOf(k)).reduce((a, b) => a + b, 0)); assert.deepEqual(ranking(R.game).map(p => p.tie), [false, true, true], 'a time only where it broke a tie');
});
test('A TIE to the millisecond is a shared place (1, 1, 3); everyone the same = everyone first', () => {
  const R = play(3, (i, k, g) => ({ ms: i === 2 ? 2000 : 1000, a: right(g, k) })); assert.deepEqual(finalRanks(R.game).map(p => p.rank), [1, 1, 3]); const all = play(4, (i, k, g) => ({ ms: 1000, a: right(g, k) })); assert.deepEqual(finalRanks(all.game).map(p => p.rank), [1, 1, 1, 1]); assert.ok(ranking(all.game).every(p => !p.tie));
});
test('A CHANGE OF HOST at every step: another phone goes on from the shared state alone; the same step twice gives the same patch', () => {
  const R = createRoom({ people: people(3), seed: 'h', now: T0 }); let t = T0, hosts = 0; for (const p of R.people) R.ready[p.uid] = true;
  for (let i = 0; i < 40000 && R.game.phase !== 'final'; i++) {
    t += 250; const g = R.game; if (g.phase === 'play' && t >= g.at + 800) for (const p of R.people) R.lock(p.uid, g.k, right(g, g.k), g.at + 800);
    const c = R.ctx(t), a = nextStep(JSON.parse(JSON.stringify(g)), structuredClone(c)), b = nextStep(g, c); assert.deepEqual(a, b); if (a) { hosts++; t += 10_500; }      // (the host dies right before it writes: the next one is there ten seconds later)
    R.tick(t);
  }
  assert.equal(R.game.phase, 'final'); assert.ok(hosts > 2 * STEPS); assert.deepEqual(Object.values(scores(R.game)).map(s => s.right), [20, 20, 20]); assert.equal(Object.values(scores(R.game))[0].ms, 16 * 800, 'a slow host costs nobody any time');
});
test('THE MAPS: question 1 waits until everyone has them, six seconds at most', () => {
  const quick = play(2, () => null, { ready: () => true }), slow = play(2, () => null, { ready: i => i === 0 }); assert.ok(quick.steps[0].t - T0 <= 50); assert.ok(slow.steps[0].t - T0 >= READY_MAX && slow.steps[0].t - T0 <= READY_MAX + 50);
});

// ---- the phones
/** a phone beside the room: its own clock is `off` ms wrong; it answers by hand · away(t): the page stands still */
function phone(R, uid, { off = 0, say, away = () => false, forget = () => false, sees = () => R.game }) {
  let r = null, src = null; const mine = {}, seen = [], P = { seen, land: 0, went: [], get run() { return r; } };
  const env = { me: uid, game: () => sees(P.now), skew: () => off, mine: k => (R.seal[k] && R.seal[k][uid] ? { a: R.seal[k][uid].a } : null), draft: () => mine.put || [], lock: (k, a) => R.lock(uid, k, a, P.now) };
  P.frame = now => {
    P.now = now; const t = now - off; if (away(now)) return; if (!src || forget(now)) { src = createMatchSource(env); r = src.deal(t); }
    const land = () => { const n = src.deal(t), L = src.land(n, t); if (!L) return; r = n; P.land++; if (L.held) { src.hold(r, L.pick, t); src.lock(r); } src.follow(r, t); };
    if ((r.phase !== 'open' && t - r.last >= 1000) || src.follow(r, t) === 'land') land();
    const go = p => { P.went.push([p, stepOf(r), now]); if (p === 'q' || p === 'find') seen.push([stepOf(r), now]); if (p === 'held' || p === 'fheld') src.lock(r); }; for (const p of step(r, t, () => true)) go(p);
    if (r.phase === 'q' || r.phase === 'find') { const k = stepOf(r), s = say(k, R.game); if (s && t - r.pace.open >= s.ms) { if (k === FIND_AT) { deckOf(R.game).states.forEach((q, i) => { if (r.find.put[i] !== q.key) { choose(r, i, t); tapState(r, q.key, t); } }); if (lockIn(r, t)) go('fheld'); } else if (answer(r, s.a, t)) go('held'); } }
    assert.equal(skip(r, t), null, 'nothing is skipped in a match');
  }; return P;
}
function together(n, opts, dt = 16) {
  const R = createRoom({ people: people(n), seed: 'phones', now: T0 }), ph = opts.map((o, i) => phone(R, `u${i}`, o)); for (const p of R.people) R.ready[p.uid] = true; let t = T0, i = 0;
  while (R.game.phase !== 'final' && i++ < 40000) { t += dt; if (i % 15 === 0) R.tick(t); for (const [j, p] of ph.entries()) { const a = opts[j].away && opts[j].away(t); R.online[`u${j}`] = !a; if (!a) p.frame(t); } if (opts.each) opts.each(R, t, ph); } assert.equal(R.game.phase, 'final'); for (let j = 0; j < 4000; j++) { t += dt; for (const [x, p] of ph.entries()) if (!(opts[x].away && opts[x].away(t))) p.frame(t); } return { R, ph, t };
}
test('EVERY PHONE THE SAME QUESTION AT THE SAME MOMENT, its own clock seconds wrong: within one frame of the server\'s opening, at every step', () => {
  const { R, ph } = together(3, [0, 7300, -4100].map((off, i) => ({ off, say: (k, g) => ({ ms: 900 + i * 300, a: right(g, k) }) }))); const open = [R.steps[0].p.at, ...R.steps.filter(s => s.p.k).map(s => s.p.at)];
  for (const p of ph) { assert.equal(p.seen.length, STEPS); p.seen.forEach(([k, t], i) => { assert.equal(k, i); assert.ok(t >= open[k] && t - open[k] < 40, `step ${k}: ${t - open[k]} ms`); }); assert.equal(p.land, 1); assert.deepEqual([scoreOf(p.run).right, p.run.phase === 'home' || p.run.phase === 'end'], [20, true]); }
  assert.deepEqual(Object.values(scores(R.game)).map(s => s.right), [20, 20, 20]);
});
test('AWAY AND BACK: a phone that stood still for 3, 12 or 40 seconds, or that was closed and opened at any moment, lands in the step that is on, its own marks and picks as they were', () => {
  for (const [gap, forget] of [[3000, false], [12000, false], [40000, false], [50, true]]) for (let from = 9000; from < 190_000; from += 13_700) {
    let gone = false; const { R, ph } = together(2, [{ say: (k, g) => ({ ms: 2500, a: right(g, k) }) }, { say: (k, g) => ({ ms: 1500, a: k % 3 ? right(g, k) : wrong(g, k) }), away: t => t - T0 > from && t - T0 < from + gap, forget: t => { if (forget && !gone && t - T0 > from + gap) return gone = true; return false; } }], 32), p = ph[1], res = R.game.res;
    assert.ok(p.land <= 3, `${p.land} landings`); for (let k = 0; k < STEPS; k++) { const v = verdictOf(R.game, k, 'u1'), r = p.run, m = k === FIND_AT ? r.smarks.map(x => x[0]) : k < FIND_AT ? r.marks[k >> 1][k & 1] : r.smarks[r.order[k - FIND_AT - 1]][1]; assert.deepEqual(m, v.ok, `gone at ${from} for ${gap}: step ${k}`); assert.ok(res[k].u1); }
  }
});
test('AWAKE ON THE OLD STATE (the review, no. 1): a phone asleep in a question wakes in the next one, sees for a moment what it saw last, then the new state: the reveal it slept through is never played (it named the capital in the capital\'s own question); one that was only a moment late still plays it', () => {
  for (const what of ['full', 'states']) for (const [s, late] of [[2, false], [2, true], ...(what === 'full' ? [[FIND_AT, false], [FIND_AT, true]] : [[4, false]])]) {
    const R = createRoom({ people: people(3), seed: 'wake', now: T0, settings: { what } }); for (const p of R.people) R.ready[p.uid] = true; let t = T0, from = 0, till = Infinity, old = null, fresh = Infinity;
    const others = (k, g) => ({ ms: 1500, a: right(g, k) }), P = phone(R, 'u0', { say: (k, g) => (k < s ? others(k, g) : null), sees: now => (old && now < fresh ? old : R.game) }), O = ['u1', 'u2'].map(u => phone(R, u, { say: others }));
    for (let i = 1; i < 40000 && t < till + 400; i++) {
      t += 16; const g = R.game; if (i % 15 === 0) R.tick(t); O.forEach(p => p.frame(t));
      if (!from && g.k === s && t >= g.at + 500 && (late ? R.steps.at(-1).p.ca : true)) { from = t; old = structuredClone(g); if (!late) delete R.online.u0; } if (from && till === Infinity && R.game.k === s + 1 && t >= (late ? R.game.ta + 250 : R.game.at + 600)) { till = t; fresh = t + 100; R.online.u0 = true; }
      if (!from || t >= till) P.frame(t);
    }
    const after = P.went.filter(w => w[2] >= till), told = after.filter(w => ['tell', 'turn', 'show', 'gold', 'hop'].includes(w[0])); assert.ok(from && till < Infinity);
    if (late) { assert.equal(told[0] && told[0][0], s === FIND_AT ? 'show' : 'tell', `${what} ${s}: a moment late, its reveal is played`); continue; }
    assert.deepEqual(told, [], `${what} ${s}: nothing of the reveal it slept through`); assert.deepEqual([stepOf(P.run), P.run.phase], [s + 1, 'q'], `${what} ${s}: it stands in the question that is on`); assert.ok(P.run.pick < 0 && P.run.pace.ends === R.game.ends);
  }
});
test('THE CLOCK RUNS ON for the one who has answered, drops for the last one on the map; a reveal of the five states is the same state on every phone', () => {
  let low = null, told = []; const { R } = together(3, Object.assign([1500, 2500, 60_000].map(ms => ({ say: (k, g) => ({ ms: k === FIND_AT ? ms : 700, a: right(g, k) }) })), { each: (r, t, ph) => {
    if (r.game.k === FIND_AT && r.game.last) { const l = ph.map(p => Math.round(leftOf(p.run, t))); if (ph.every(p => ['find', 'fheld'].includes(p.run.phase)) && !r.game.unseal[FIND_AT] && t < r.game.ends) { assert.ok(Math.max(...l) - Math.min(...l) < 40, l.join(' ')); low = Math.max(low || 0, l[0]); } }
    const sh = ph.map(p => (p.run.phase === 'show' ? shownOf(p.run, t) : 0)); if (sh.every(Boolean)) { assert.equal(new Set(sh).size, 1); told.push(sh[0]); } } }));
  assert.ok(low <= LAST_ONE && low > LAST_ONE - 400, `${low}`); assert.deepEqual([...new Set(told)], [1, 2, 3, 4, 5]); assert.equal(R.game.res[FIND_AT].u2.r, '00000');
});
test('THE PLACE of the match at every moment of it, never a hole: what a phone would land in follows the run of one that was never away', () => {
  let n = 0; together(2, Object.assign([{ say: (k, g) => ({ ms: 3000, a: right(g, k) }) }, { say: () => null }], { each: (R, t, [p]) => { const g = R.game, P = placeOf(g, t), r = p.run; if (!P || r.phase === 'open') return; n++; const ahead = ['look', 'drop'].includes(r.phase) ? 'spin' : ['tell', 'turn', 'show', 'q', 'find', 'fheld', 'held'].includes(r.phase) ? null : r.phase === 'gold' ? null : r.phase; const k = stepOf(r); assert.ok(P.k === k || Math.abs(P.k - k) === 1, `${r.phase} ${k} ${JSON.stringify(P)}`); if (ahead && P.k === k && !P.told) assert.ok(P.phase === ahead || P.phase === 'ask' || P.phase === 'fask' || P.phase === 'home', `${r.phase} ${JSON.stringify(P)}`); } })); assert.ok(n > 5000);
});

// ---- what is dealt
test('NO REPEATS: a room sees no country and no state again until its group has been through; then the group starts over, never with the one it just had', () => {
  let used = {}; const had = new Map(), all = [...GROUPS, ...TIERS], seen = all.map(() => []);
  for (let m = 0; m < 45; m++) { const R = createRoom({ people: people(2), seed: `n${m}`, matchId: `m${m}`, used, now: T0 }); for (const p of R.people) R.ready[p.uid] = true; let t = T0; while (R.game.phase !== 'last') { t += 250; const g = R.game; if (g.phase === 'play' && t >= g.at) for (const p of R.people) R.lock(p.uid, g.k, right(g, g.k), t); R.tick(t); }
    [...R.game.keys.c.split(' ').map(k => [groupOf(k), k]), ...R.game.keys.s.split(' ').map(k => [5 + TIERS.findIndex(x => x.some(s => s.key === k)), k])].forEach(([g, k]) => seen[g].push(k)); }
  seen.forEach((l, g) => { const n = all[g].length; assert.equal(l.length, 45); if (g >= 5) { assert.equal(new Set(l.slice(0, n)).size, n, `tier ${g - 5}: ${l}`); } for (let i = 1; i < l.length; i++) assert.notEqual(l[i], l[i - 1]); const lap = new Set(l.slice(0, Math.min(n, 45))); assert.ok(lap.size >= Math.min(n, 45) - 1, `group ${g}: ${lap.size} of ${n}`); }); void had;
  assert.ok(Object.keys(used).every(k => k.length <= 64 && /^[clms]-/.test(k))); assert.ok(Object.values(used).every(v => v === true));
});
test('THE LOOKS: a room\'s first match has any of the six, each further one the next in the circle, also after another game in between; the questions of the same seed are the same on every phone and in no order anybody could guess', () => {
  const first = new Set(); for (let i = 0; i < 80; i++) first.add(dealMatch(`x${i}`, {}).look); assert.equal(first.size, 6); const used = {}, looks = []; for (let m = 0; m < 8; m++) looks.push(createRoom({ people: people(2), seed: `l${m}`, matchId: `mm${m}`, used, now: T0 }).game.look);
  looks.forEach((l, i) => { if (i) assert.equal(l, ORDER[(ORDER.indexOf(looks[i - 1]) + 1) % 6]); }); assert.equal(nightOf(used).n, 8);
  const g = createRoom({ people: people(2), seed: 'z', now: T0 }).game, D = JSON.stringify(deckOf(g)); deckOf(createRoom({ people: people(2), seed: 'y', now: T0 }).game); assert.equal(JSON.stringify(deckOf(JSON.parse(JSON.stringify(g)))), D);
  assert.ok(!/"right"|"ok":|"caps?":/.test(JSON.stringify(g)), 'no right answer in the shared state'); const spots = [0, 0, 0, 0]; for (let i = 0; i < 40; i++) deckOf(createRoom({ people: people(2), seed: `q${i}`, now: T0 }).game).stops.forEach(s => s.asks.forEach(a => spots[a.right]++)); assert.ok(Math.min(...spots) > 60, spots.join(' '));
});
test('THE SQUARES\' LETTERS: two each; two that begin alike take the first that differs; the same name twice is numbered; never two the same', () => {
  const s = l => Object.values(shorts(l.map((name, i) => ({ uid: `u${i}`, name })))); assert.deepEqual(s(['BEN', 'ZOE']), ['BE', 'ZO']); assert.deepEqual(s(['MIA', 'MIKE']), ['MA', 'MK']); assert.deepEqual(s(['ALEX', 'ALEX']), ['A1', 'A2']); assert.deepEqual(s(['mike', 'MIKA', 'MILO']), ['ME', 'MA', 'ML']);
  for (const l of [['MI', 'MIA'], ['AL', 'AL', 'A1'], ['ALEX', 'ALEX', 'ALEXA', 'ALAN'], ['★', '★★', '.'], ['MA', 'MIA', 'MIKE'], ['A', 'A', 'A', 'A', 'A', 'A', 'A', 'A'], ['ÖZ', 'OZ']]) { const o = s(l); assert.equal(new Set(o).size, l.length, `${l}: ${o}`); assert.ok(o.every(x => [...x].length >= 1 && [...x].length <= 2), `${l}: ${o}`); }
  assert.deepEqual(orderOf({ participants: { b: true, a: true, c: true }, names: { a: 'ZED', b: 'AL', c: 'AL' } }), ['b', 'c', 'a']);
});
test('AN ENVELOPE FROM ELSEWHERE is worth nothing: a number that is no choice, a word that is no state, a stamp far too late, an empty one', () => {
  const R = createRoom({ people: people(2), seed: 'e', now: T0 }), g = apply(structuredClone(R.game), { at: T0, ends: T0 + 10000 }); for (const e of [null, {}, { a: 9, at: T0 + 5 }, { a: '1', at: T0 + 5 }, { a: 1.5, at: T0 + 5 }, { a: right(g, 0), at: T0 + 13000 }]) assert.deepEqual(grade(g, 0, e), { a: -1, t: 10000, r: 0 }); assert.equal(grade(g, 0, { a: right(g, 0), at: T0 - 300 }).t, 0);
  assert.equal(grade({ ...g, ends: T0 + 45000 }, FIND_AT, { a: 'x,,,,,,,', at: T0 + 5 }).r, '00000');
});
test('SOLO in a room never reaches the end of a match: the director has nothing to say', () => { const g = createSolo({ matchId: 'm', participants: { a: true }, now: T0 }); assert.equal(g.phase, 'solo'); for (const t of [0, 1e6, 1e9]) assert.equal(nextStep(g, { now: T0 + t, online: { a: true } }), null); });
