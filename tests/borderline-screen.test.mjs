// BORDERLINE — what a match says on the page (docs/borderline.md "A MATCH"): the squares' faces, the small line, the podium's rows, solo's look.
import test from 'node:test';
import assert from 'node:assert/strict';
const { faceOf } = await import('../js/games/borderline/match/squares.js'), { lineOf } = await import('../js/games/borderline/match/line.js'), { rowsOf } = await import('../js/games/borderline/match/podium.js');
const { ORDER, LOOKS, lookBy, nextLook } = await import('../js/games/borderline/look.js'), { contrast } = await import('../js/games/borderline/ink.js'), { createRoom, botAnswer } = await import('../js/games/borderline/match/room.js'), { STEPS, orderOf, shorts } = await import('../js/games/borderline/match/logic.js');

const people = n => ['BO', 'MIA', 'MIKE', 'ZOE', 'SAM', 'ANA', 'OLI', 'BEN'].slice(0, n).map((name, i) => ({ uid: `p${i}`, name, color: 'cyan' })), run = (phase, x = {}) => ({ phase, i: 0, q: 0, j: 0, leg: 0, at: 0, states: [{}, {}, {}, {}, {}], ...x });
const on = n => Object.fromEntries(people(n).map(p => [p.uid, true])), game = (n, x = {}) => ({ phase: 'play', k: 0, participants: on(n), names: {}, ...x }), names = Object.fromEntries(people(8).map(p => [p.uid, p.name]));
const say = (g, r, x = {}) => lineOf({ game: g, run: r, me: 'p0', done: {}, ready: {}, online: on(8), nameOf: u => names[u], watching: false, ...x });

test('a square says thinking, locked in, right, missed, and never more before the answer', () => {
  const g = game(3), f = (r, u, x, gg = g) => faceOf(gg, r, 0, u, x); assert.deepEqual(f(run('q'), 'p1', { done: {} }), { s: 'think' }); assert.deepEqual(f(run('held'), 'p1', { done: { p1: true } }), { s: 'in' });
  const told = game(3, { k: 1, res: { 0: { p0: { a: 2, r: 1 }, p1: { a: 1, r: 0 }, p2: { a: -1, r: 0 } } } }); assert.deepEqual(['p0', 'p1', 'p2'].map(u => f(run('tell'), u, {}, told).s), ['right', 'miss', 'miss']); assert.deepEqual(['p0', 'p1', 'p2'].map(u => f(run('held'), u, {}, told).s), ['in', 'in', 'think'], 'closed, not told yet: who was in, no more');
  assert.equal(f(run('open'), 'p1', { ready: { p1: true } }).s, 'in'); assert.equal(f(run('fly', { q: 1 }), 'p1', { done: { p1: true } }).s, 'think', 'a new question: everyone is dark again');
});
test('the small line: one name, or how many; the last one on the map is told so; nobody offline is waited for; a watcher is told why', () => {
  assert.equal(say(game(4), run('held'), { done: { p0: true, p2: true, p3: true } }), 'Waiting for MIA'); assert.equal(say(game(4), run('held'), { done: { p0: true } }), 'Waiting for 3'); assert.equal(say(game(4), run('q')), null, 'who still thinks reads the question');
  const { p1, ...gone } = on(4); assert.equal(say(game(4), run('held'), { done: { p0: true }, online: gone }), 'Waiting for MIKE and ZOE'); assert.equal(say(game(2), run('held'), { done: { p0: true, p1: true } }), 'All in');
  const shut = (a, b) => say(game(2, { k: 1, res: { 0: { p0: { a, r: 1 }, p1: { a: b, r: 0 } } } }), run('held')); assert.equal(shut(1, 0), 'All in'); assert.equal(shut(1, -1), null, 'somebody never answered: the clock says it');
  const m = game(4, { k: 10, last: 'p0' }); assert.equal(say(m, run('find', { leg: 1 })), 'Everyone else is in. Hurry!'); assert.equal(say({ ...m, last: 'p1' }, run('find', { leg: 1 })), null);
  assert.equal(say(game(4), run('q'), { watching: true }), 'Watching. You play in the next one.'); assert.equal(say(game(4, { phase: 'ready' }), run('open'), { ready: { p0: true, p2: true, p3: true } }), 'Waiting for MIA'); assert.equal(say(game(4, { phase: 'ready' }), run('open')), 'Get ready');
});
test('the podium: one row a player, the time only where it broke a tie', () => {
  for (const n of [2, 8]) for (const seed of ['a', 'b', 'c']) { let t = 1e6; const R = createRoom({ people: people(n), seed, now: t }); for (const p of R.people) R.ready[p.uid] = true;
    for (; R.game.phase !== 'final' && t < 1e6 + 2e6; t += 250) { R.tick(t); if (R.game.phase === 'play' && t >= R.game.at) R.people.forEach((p, i) => { const b = botAnswer(R.game, p.uid, i, R.game.k); if (t - R.game.at >= b.ms) R.lock(p.uid, R.game.k, b.a, t); }); }
    const rows = rowsOf(R.game), by = r => rows.filter(x => x.right === r.right).length; assert.equal(rows.length, n); assert.equal(Object.keys(R.game.res).length, STEPS); for (const r of rows) assert.equal(!!r.time, by(r) > 1, `${n} ${seed} ${JSON.stringify(rows)}`); assert.ok(rows.every((r, i) => !i || r.right <= rows[i - 1].right)); }
});
test('solo: a new visit never starts on the look this phone wore last; each further run goes one step round the circle', () => { for (const last of ORDER) for (let i = 0; i < 40; i++) assert.notEqual(nextLook(null, last, () => i / 40), last); assert.equal(nextLook(ORDER[5], null), ORDER[0]); assert.equal(nextLook(ORDER[0], ORDER[1]), ORDER[1]); });
test('the letters on a locked-in square read in every look, both halves; two letters tell eight friends apart', () => {
  for (const l of LOOKS) for (const h of [lookBy(l.id).a, lookBy(l.id).b]) assert.ok(Math.max(contrast(h.hotInk, h.placed), contrast(h.text, h.placed)) >= 4.5, `${l.id} ${h.placed}`);
  const g = game(8), s = shorts(orderOf(g).map(uid => ({ uid, name: names[uid] }))); assert.equal(new Set(Object.values(s)).size, 8); assert.equal(s.p1, 'MA'); assert.equal(s.p2, 'MK');
});
