// BORDERLINE — CHANGE YOUR ANSWER (docs/borderline.md "A MATCH"): the last chance under the real director, a phone's own side of it, the words, the frame that runs down, and the server's check of matches full of changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { play, stored, right } from './fixtures/borderline-match.mjs';
import { createRoom } from '../js/games/borderline/match/room.js';
import { nextStep } from '../js/games/borderline/match/director.js';
import { createMatchSource } from '../js/games/borderline/match/source.js';
import { FIND_AT, STEPS, CHANCE, BEAT, BEAT_ALL, LEAD, GRACE, closeOf, limitOf, scores, ranking } from '../js/games/borderline/match/logic.js';
import { step, answer } from '../js/games/borderline/stop.js';
import { stepOf } from '../js/games/borderline/steps.js';
import { lineOf } from '../js/games/borderline/match/line.js';
import { burnFrames } from '../js/games/borderline/match/picks.js';
import { judgeMatch } from '../api/_lib/borderline-match.js';

const T0 = 1_800_000_000_000, NAMES = ['BO', 'MIA', 'MIKE', 'ZOE'], judge = R => judgeMatch(stored(R.game), { marks: stored({ ...R.done, ready: R.ready }), seal: stored(R.seal) });
/** a room at its first question, everything by hand: at(ms after it opened) ticks the host there */
function open(n = 3) { const R = createRoom({ people: NAMES.slice(0, n).map((name, i) => ({ uid: `u${i}`, name })), seed: 'c', now: T0 }); for (const p of R.people) R.ready[p.uid] = true; R.tick(T0 + 10); const at = R.game.at; return { R, at, to: ms => R.tick(at + ms), say: (i, a, ms) => R.lock(`u${i}`, R.game.k, a, at + ms) }; }

test('THE LAST CHANCE: stamped once when the last one is in, the question closes 1.5 s later; a change, a drop, a comeback, another host: the stamp never moves', () => {
  const { R, at, to, say } = open(); say(0, 1, 500); say(1, 2, 900); assert.equal(to(1000), null); say(2, 3, 1200); assert.deepEqual(to(1250), { allIn: at + 1250, phaseStartAt: at + 1250 }); assert.equal(R.game.allIn, at + 1250);
  assert.ok(say(0, 2, 1400)); assert.equal(to(1500), null, 'a change restarts nothing'); delete R.online.u1; assert.equal(to(1750), null); R.online.u1 = true; assert.ok(say(1, 0, 2600), 'back, and he taps until the close'); assert.equal(to(2700), null);
  R.game = JSON.parse(JSON.stringify(R.game)); assert.equal(to(2749), null, 'another host reads the same'); const p = to(1250 + CHANCE); assert.equal(p['unseal/bl'], '0'); assert.equal(p.ca, at + 1250 + CHANCE); assert.equal(say(1, 3, 1250 + CHANCE + 5), false, 'closed');
  const q = to(1250 + CHANCE + 5); assert.equal(q.ta, at + 1250 + CHANCE + 5 + LEAD); assert.equal(q.allIn, null); assert.equal('allIn' in R.game, false); assert.deepEqual([q['res/0'].u0, q['res/0'].u1].map(v => [v.a, v.t]), [[2, 1400], [0, 2600]], 'what counts is the last one, at its own time');
  assert.equal(BEAT_ALL, 350);
});
test('… its clock ends inside it: then it closes with the clock, no second of grace, and the answer comes as after any clock', () => {
  const { R, at, to, say } = open(2); say(0, 1, 500); say(1, 1, 9200); to(9250); assert.equal(closeOf(R.game), at + 10000); assert.equal(to(9990), null); assert.ok(to(10000)['unseal/bl']); assert.equal(to(10010).ta, at + 10000 + BEAT);
  const B = open(2); B.say(0, 1, 500); B.to(10000); B.say(1, -1, 10100); assert.ok(B.to(10110)['unseal/bl'], 'everybody in after zero: no chance is left'); const C = open(2); C.say(0, 1, 500); assert.equal(C.to(10000 + GRACE - 1), null); assert.ok(C.to(10000 + GRACE)['unseal/bl'], 'somebody never answers: as ever');
});
test('NEVER ON THE FIVE STATES: LOCK IN closes them at once, and is final; "nothing" never replaces a pick', () => {
  const R = play({ n: 3, seed: 'five', say: (g, u, j, k) => ({ ms: 1000 + j * 300, a: right(g, k) }) }), all = R.steps.filter(s => s.p.allIn); assert.equal(all.length, STEPS - 1); const g = R.steps.findIndex(s => s.p.k === FIND_AT), shut = R.steps.findIndex(s => s.p['unseal/bl'] === String(FIND_AT)); assert.ok(shut > g && !R.steps.slice(g, shut + 1).some(s => s.p.allIn), 'no stamp there');
  const { R: Q, say } = open(2); say(0, 2, 500); assert.equal(say(0, -1, 9999), false); assert.equal(Q.seal[0].u0.a, 2); Q.old = true; assert.equal(say(0, 1, 800), false, 'rules that know no change');
});
test('THE SERVER reads the last pick: matches full of changes pass, to right and to wrong, with 2 to 8 players; a tie is decided by the time of the change', () => {
  for (const n of [2, 3, 8]) for (let i = 0; i < 4; i++) { let moves = 0; const R = play({ n, seed: `chg ${n} ${i}`, move: (g, u, j, k) => (k === FIND_AT ? null : (moves++, { ms: 1500 + j * 700 + i * 400, a: (j + k + i) % 4 })) }), J = judge(R); assert.ok(J.ok, `${n} ${i}: ${J.why}`); assert.ok(moves > 10); }
  const say = (g, u, j, k) => ({ ms: 1000, a: right(g, k) }), base = play({ n: 2, what: 'asia', seed: 't', say }); assert.ok(judge(base).ok); assert.deepEqual(ranking(base.game).map(p => p.rank), [1, 1]);
  const late = play({ n: 2, what: 'asia', seed: 't', say: (g, u, j, k) => ({ ms: 1000, a: j === 0 && k === 4 ? (right(g, k) + 1) % 4 : right(g, k) }), move: (g, u, j, k) => (j === 0 && k === 4 ? { ms: 2000, a: right(g, k) } : null) }); assert.ok(judge(late).ok, judge(late).why); assert.deepEqual(ranking(late.game).map(p => [p.uid, p.rank, p.right]), [['u1', 1, 10], ['u0', 2, 10]]); const [a, b] = [late.game.res[4].u0.t, late.game.res[4].u1.t]; assert.ok(a >= 2000 && b < 1500, `${a} ${b}`); assert.equal(scores(late.game).u0.ms - scores(late.game).u1.ms, a - b);
  const gone = structuredClone(late.game); gone.res[4].u0 = { ...gone.res[4].u0, t: gone.res[4].u1.t }; assert.equal(judgeMatch(stored(gone), { marks: stored({ ...late.done, ready: late.ready }), seal: stored(late.seal) }).ok, false, 'the first pick\'s time with the last pick: refused');
});

/** one phone beside the room: what is sent reaches the database `wait` ms later; `may`: do its rules know a change */
function phone(R, uid, { wait = 60, may = () => true } = {}) {
  const box = [], sent = {}, env = { me: uid, game: () => R.game, skew: () => 0, may, mine: k => (sent[k] != null ? { a: sent[k] } : R.seal[k] && R.seal[k][uid] ? { a: R.seal[k][uid].a } : null), draft: () => [], lock: (k, a, moved) => { sent[k] = a; box.push({ t: P.now + wait, k, a, moved }); } };
  const src = createMatchSource(env); let r = src.deal(T0); const P = { now: T0, env, sent, src, get run() { return r; }, put: v => { r = v; }, all: [], frame(t) { P.now = t; while (box.length && box[0].t <= t) { const b = box.shift(); P.all.push([b.k, b.a, b.moved, R.lock(uid, b.k, b.a, b.t)]); }
    if (r.phase === 'open' || src.follow(r, t) === 'land') { const n = src.deal(t), L = src.land(n, t); if (L) { r = n; if (L.held) { src.hold(r, L.pick, t); src.lock(r); } src.follow(r, t); } } for (const p of step(r, t, () => true)) if (p === 'held' || p === 'fheld') src.lock(r); } }; return P;
}
test('A PHONE: a tap moves the pick until the question closes on its own clock; the same button again is nothing; after the close, before an answer, on the five states: no', () => {
  const { R, at, to, say } = open(2), p = phone(R, 'u0'); p.frame(at + 10); assert.equal(p.src.chance(p.run, at + 10), null); assert.ok(answer(p.run, 1, at + 600)); p.src.lock(p.run); p.frame(at + 700); const C = p.src.chance(p.run, at + 700); assert.deepEqual([C.free, C.all, C.shut], [true, null, false]);
  assert.equal(p.src.change(p.run, 1, at + 710), false); assert.ok(p.src.change(p.run, 3, at + 720)); assert.ok(p.src.change(p.run, 2, at + 760)); assert.equal(p.run.pick, 2); assert.equal(p.run.picks[0][0], 2); p.frame(at + 900); assert.deepEqual(p.all, [[0, 1, undefined, true], [0, 3, true, true], [0, 2, true, true]]); assert.equal(R.seal[0].u0.a, 2);
  say(1, 0, 1000); to(1250); p.frame(at + 1300); const D = p.src.chance(p.run, at + 1300); assert.deepEqual([D.free, D.all, D.end], [true, at + 1250, at + 1250 + CHANCE]); assert.ok(p.src.change(p.run, 0, at + 1250 + CHANCE - 200)); assert.equal(p.src.change(p.run, 1, at + 1250 + CHANCE), false, 'the last chance is over');
  p.frame(at + 1250 + CHANCE + 5); assert.deepEqual([p.src.chance(p.run, at + 1250 + CHANCE + 5).shut, R.seal[0].u0.a], [true, 0]); to(1250 + CHANCE + 10); to(1250 + CHANCE + 20); p.frame(at + 1250 + CHANCE + 30); assert.ok(p.run.told); assert.equal(p.run.pick, 0); assert.equal(p.src.chance(p.run, at + 3000).free, false);
});
test('AT ZERO, a refresh, a comeback: "nothing" never goes out over a pick; a phone that lands may still change; a change the database refuses falls back to the pick before', () => {
  const { R, at, say } = open(2), a = phone(R, 'u0'); a.frame(at + 10); answer(a.run, 1, at + 600); a.src.lock(a.run); a.frame(at + 700); const b = phone(R, 'u0'); b.frame(at + 3000); assert.equal(b.run.phase, 'held'); assert.equal(b.run.pick, 1); assert.ok(b.src.change(b.run, 3, at + 3100)); b.frame(at + 3300); for (const t of [9990, 10000, 10400]) b.frame(at + t); assert.deepEqual(b.all, [[0, 3, true, true]]); assert.equal(R.seal[0].u0.a, 3);
  const c = open(2), p = phone(c.R, 'u0'); c.R.old = true; p.frame(c.at + 10); answer(p.run, 1, c.at + 600); p.src.lock(p.run); p.frame(c.at + 700); p.src.change(p.run, 2, c.at + 800); p.frame(c.at + 900); assert.equal(p.all.at(-1)[3], false); p.sent[0] = 1; p.frame(c.at + 1000); assert.equal(p.run.pick, 1, 'the first one stands there again'); void say;
  const z = open(2), q = phone(z.R, 'u0'); q.frame(z.at + 10); q.frame(z.at + 9999); q.frame(z.at + 10001); assert.deepEqual([q.run.phase, q.run.pick, q.src.chance(q.run, z.at + 10001)], ['held', -1, null], 'nothing picked: nothing to change'); const old = phone(open(2).R, 'u0', { may: () => false }); old.frame(T0 + 9e3); void old;
});
test('THE WORDS: a tap changes it, as long as it does; one long name is measured too; the last chance; without the new rules as before', () => {
  const nameOf = u => ({ b: 'MIA', c: 'MIKE', d: 'ZOE' })[u], on = { a: true, b: true, c: true, d: true }, o = { game: { phase: 'play', k: 0, participants: on }, run: { phase: 'held', i: 0, q: 0, j: 0, leg: 0 }, me: 'a', done: { a: true, d: true, b: true }, ready: {}, online: on, nameOf, free: true };
  assert.equal(lineOf(o), 'Waiting for MIKE. Tap to change'); assert.equal(lineOf({ ...o, done: { a: true, d: true } }), 'Waiting for MIA and MIKE. Tap to change'); assert.equal(lineOf({ ...o, done: { a: true } }), 'Waiting for 3. Tap to change'); const no = { ...o, fits: (w, where) => { assert.equal(where, 'own'); return !/M/.test(w); } };
  assert.equal(lineOf(no), 'Waiting for 1 more. Tap to change'); assert.equal(lineOf({ ...no, done: { a: true, d: true } }), 'Waiting for 2. Tap to change'); assert.equal(lineOf({ ...o, done: on }), 'Last chance to change'); assert.equal(lineOf({ ...o, done: { a: true }, game: { ...o.game, allIn: 5 } }), 'Last chance to change', 'one who dropped in between changes nothing');
  assert.equal(lineOf({ ...o, free: false }), 'Waiting for MIKE'); assert.equal(lineOf({ ...o, free: false, done: on }), 'All in'); assert.equal(lineOf({ ...o, run: { ...o.run, leg: 1, phase: 'fheld' }, game: { ...o.game, k: 10 }, free: false }), 'Waiting for MIKE');
});
test('THE FRAME RUNS DOWN once round the button, one window after the other, the frame in it standing still; transform only', () => {
  for (const [w, high] of [[185, 65], [172, 55]]) { const F = burnFrames(w, high); assert.equal(F.length, 4); assert.equal(F[0].from, 0); assert.equal(F[3].to, 1); F.forEach((p, i) => { if (i) assert.equal(p.from, F[i - 1].to); p.window.forEach((k, n) => { assert.deepEqual(Object.keys(k).sort(), ['offset', 'transform']); const v = s => Number(s.match(/\((-?[\d.]+)px\)/)[1]); assert.equal(v(k.transform) + v(p.frame[n].transform), 0); }); }); }
  const css = readFileSync(new URL('../css/borderline.css', import.meta.url), 'utf8'); assert.match(css, /\.is-burning \.bl-choice\.is-pick\.is-pick\.is-pick::after \{ opacity: 0; animation: none; \}/); assert.match(css, /\.was-pick::before \{ transition: none; \}/); assert.match(css, /\.is-done:not\(\.is-open\) \.bl-choice:not\(\.is-pick\)/);
});
test('ONE STEP of the director says the same for the same state, whoever asks', () => { const { R, at, say } = open(2); say(0, 1, 10); say(1, 1, 20); const c = R.ctx(at + 100); assert.deepEqual(nextStep(R.game, c), nextStep(structuredClone(R.game), structuredClone(c))); assert.equal(limitOf(0), 10000); assert.equal(stepOf({ leg: 0, i: 0, q: 0 }), 0); });
