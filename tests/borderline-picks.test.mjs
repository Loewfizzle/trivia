// BORDERLINE — WHAT FRIENDS PICKED (js/games/borderline/match/picks.js; docs/borderline.md "A MATCH"): the words, the widths, the places; how long an answer is told; who has left. PURE.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { TAG, WHEN, TEXT, wordsOf, tagWide, textSize, textMiddle, onButtons, onStates, groupSize, placeGroup, spotsOf, lineTo } = await import('../js/games/borderline/match/picks.js');
const { createRoom } = await import('../js/games/borderline/match/room.js'), { nextStep } = await import('../js/games/borderline/match/director.js'), { placeOf, createMatchSource } = await import('../js/games/borderline/match/source.js');
const { FIND_AT, tellFor, tellMs, arriveMs, deckOf, askAt, packPut, RISE, choiceIn } = await import('../js/games/borderline/match/logic.js'), { LONG, longOf, step } = await import('../js/games/borderline/stop.js'), { lineOf } = await import('../js/games/borderline/match/line.js');

const wide = w => w.length * 7.4, line = (...names) => names.map((name, i) => ({ uid: `u${i}`, name, short: name.slice(0, 2).toUpperCase() })), T0 = 1e9;
const right = (g, k) => (k === FIND_AT ? packPut(deckOf(g).states.map(s => s.key)) : askAt(deckOf(g), k).right), wrong = (g, k) => (k === FIND_AT ? ',,,,' : (askAt(deckOf(g), k).right + 1) % 4);

test('NAMES OR LETTERS, once a match: up to four first names if all of them fit on one button; never two the same; from five players on letters', () => {
  assert.deepEqual(wordsOf(line('Bo', 'Mia', 'Mike Smith'), 'u0', wide), { names: true, of: { u0: 'YOU', u1: 'MIA', u2: 'MIKE' } }); const long = wordsOf(line('Bo', 'Alexander', 'Christopher', 'Maximilian'), 'u0', wide); assert.equal(long.names, false); assert.equal(long.of.u1, 'AL'); assert.equal(long.of.u0, 'YOU');
  assert.equal(wordsOf(line('A', 'Ben X', 'Ben Y'), 'u0', wide).names, false, 'two BENs'); assert.equal(wordsOf(line('A', 'B', 'C', 'D', 'E'), 'u0', wide).names, false, 'five'); assert.equal(wordsOf(line('Ann', 'Bob'), null, wide).of.u0, 'ANN', 'a watcher has no YOU');
});
test('THE WIDTHS: a name + 6, 22 a pair of letters, seven or eight on one button 18 and YOU 22: never more than the 164 a button has', () => {
  assert.equal(tagWide('MIKE', 4, true, () => 24.2), 31); for (let n = 1; n <= 8; n++) { const l = ['YOU', ...Array(n - 1).fill('MK')], sum = l.reduce((a, w) => a + tagWide(w, n, false, wide), 0) + TAG.gap * (n - 1); assert.ok(sum <= TAG.most, `${n}: ${sum}`); if (n === 8) assert.equal(sum, 162); }
  assert.deepEqual([groupSize(1), groupSize(4), groupSize(5), groupSize(8)], [{ w: 22, h: 17 }, { w: 94, h: 17 }, { w: 94, h: 36 }, { w: 94, h: 36 }]);
});
test('THE TEXT over the tags: 22 at the most, smaller to fit, never under 15; its middle 18 from the top of a button 52 high', () => { assert.equal(textSize(80, 158), 22); assert.equal(textSize(200, 158), 17); assert.equal(textSize(400, 158), TEXT.least); assert.equal(textMiddle(52), 18); assert.ok(textMiddle(62) + 11 < 62 - TAG.h); });
test('WHO PICKED WHAT: the tag stands on the button that was picked, no pick = no tag; the five states: only the wrong places, together', () => {
  const l = line('A', 'B', 'C', 'D'), res = { u0: { a: 2 }, u1: { a: -1 }, u2: { a: 2 }, u3: { a: 0 } }; assert.deepEqual(onButtons(res, l), [['u3'], [], ['u0', 'u2'], []]); assert.deepEqual(onButtons({}, l), [[], [], [], []]);
  const st = { u0: { a: 'TX,OH,,,' }, u1: { a: 'NM,TX,,,' }, u2: { a: 'NM,,,,' }, u3: { a: ',,,,' } }; assert.deepEqual(onStates(st, l, 'TX', 0), [{ key: 'NM', who: ['u1', 'u2'] }]); assert.deepEqual(onStates(st, l, 'OH', 1), [{ key: 'TX', who: ['u1'] }]); assert.deepEqual(onStates(st, l, 'TX', 0, 'u1'), [{ key: 'NM', who: ['u2'] }], 'mine has "your pick"'); assert.deepEqual(onStates(st, l, 'OH', 1, 'u1'), []); assert.deepEqual(onStates(st, l, 'RI', 4), []);
});
test('WHERE A GROUP STANDS: on its state where nothing is in the way; never on the asked one, on a name, on another group; whole inside the picture', () => {
  const view = [6, 70, 369, 460], state = (x, y, s = 20) => ({ at: [x, y], box: [x - s, x + s, y - s, y + s] }), on = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], rect = ([x, y], w = 46, h = 17) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  assert.deepEqual(placeGroup({ ...state(200, 200), w: 46, h: 17, asked: () => false, view }).slice(0, 2), [200, 200]); let r = 12345; const dice = () => (r = (r * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 300; i++) {
    const S = state(20 + dice() * 330, 80 + dice() * 370, 6 + dice() * 20), q = state(S.at[0] + 30, S.at[1], 14), n = [S.at[0] - 40, S.at[1] + 6, S.at[0] + 40, S.at[1] + 24], t = [S.at[0] - 30, S.at[1] - 40, S.at[0] + 16, S.at[1] - 23], inQ = (x, y) => x > q.box[0] && x < q.box[1] && y > q.box[2] && y < q.box[3];
    const me = rect(placeGroup({ ...S, w: 46, h: 17, beside: i % 2 === 1, asked: inQ, names: [n], taken: [t], view })); assert.ok(!on(me, n) && !on(me, t), `${i}: over a name or a group`); assert.ok(!on(me, [q.box[0] + 2, q.box[2] + 2, q.box[1] - 2, q.box[3] - 2]), `${i}: on the asked state`); assert.ok(me[0] >= 5.9 && me[2] <= 369.1 && me[1] >= 69.9 && me[3] <= 460.1);
  }
  const b = placeGroup({ ...state(200, 200, 6), w: 22, h: 17, beside: true, asked: () => false, view }); assert.ok(!on(rect(b, 22, 17), [196, 196, 204, 204]), 'a small Northeast one: beside it');
});

test('THE LINE OF A ROW OF TAGS: none if its middle is on its state; else one that shows, never over the asked state: the tags go to another side; two rows never touch', () => {
  const box = [190, 210, 190, 210], own = (x, y) => x >= 190 && x <= 210 && y >= 190 && y <= 210, spots = spotsOf({ at: [200, 200], box, own }); assert.equal(lineTo(205, 195, 46, 17, spots, own), null, 'its middle is on it'); assert.deepEqual(lineTo(260, 200, 46, 17, spots, own), [200, 200]);
  const peek = lineTo(214, 200, 60, 6, spots, own); assert.ok(peek && own(...peek) && Math.abs(peek[1] - 200) > 3 + 5, `the tags cover its place: a place of it they leave free ${peek}`); assert.equal(lineTo(215, 200, 90, 60, spots, own), false, 'they cover all of it');
  // the asked state is a wall beside it; a name stands on the free side, so the tags would go behind the wall
  const view = [6, 70, 369, 460], wall = (x, y) => x >= 214 && x <= 224 && y >= 120 && y <= 280, r = placeGroup({ at: [200, 200], box, own, w: 46, h: 17, asked: wall, names: [[120, 170, 212, 230]], view }), to = r[3]; assert.ok(to, 'a line'); for (let i = 0; i <= 40; i++) assert.ok(!wall(r[0] + (to[0] - r[0]) * i / 40, r[1] + (to[1] - r[1]) * i / 40), `over the wall: ${r}`);
  const all = []; for (let i = 0; i < 7; i++) { const q = placeGroup({ at: [200 + i, 200], box, own, w: 46, h: 17, asked: wall, taken: all, view }); const n = [q[0] - 23, q[1] - 8.5, q[0] + 23, q[1] + 8.5]; for (const o of all) assert.ok(n[0] >= o[2] + 3 || o[0] >= n[2] + 3 || n[1] >= o[3] + 3 || o[1] >= n[3] + 3, 'they touch'); all.push(n); }
});

/** a match to its end; `leave` = { uid number: from step k on } */
function play(n, say, { leave = {}, settings } = {}) {
  const R = createRoom({ people: Array.from({ length: n }, (_, i) => ({ uid: `u${i}`, name: `N${i}` })), seed: 's', now: T0, settings }); let t = T0; for (const p of R.people) R.ready[p.uid] = true;
  for (let i = 0; i < 30000 && R.game.phase !== 'final'; i++) { t += 50; const g = R.game; for (const [j, k] of Object.entries(leave)) if (g.k >= k) delete R.online[`u${j}`]; if (g.phase === 'play' && t >= g.at + 500) R.people.forEach((p, j) => { if (R.online[p.uid]) R.lock(p.uid, g.k, say(j, g.k, g), t); }); R.tick(t); } assert.equal(R.game.phase, 'final'); return R;
}
const told = R => R.steps.filter(s => s.p.ta && s.p.tl).map(s => s.p);
test('FASTER WHEN ALL WERE RIGHT: a country 2500, a capital 1500, the five states as ever; one miss and it is the longest again; every number of the next question follows', () => {
  const all = told(play(3, (i, k, g) => right(g, k))); assert.equal(all.length, 16); all.forEach((p, k) => assert.equal(p.tl, k === FIND_AT ? tellMs(k) : k < FIND_AT && !(k & 1) ? LONG.named : LONG.right, `step ${k}`)); assert.deepEqual([LONG.named, LONG.right, LONG.wrong], [2500, 1500, 4000]);
  const one = told(play(3, (i, k, g) => (i === 2 && k % 3 === 0 ? wrong(g, k) : right(g, k)))); one.forEach((p, k) => { assert.equal(p.tl === tellMs(k), k % 3 === 0 || k === FIND_AT, `step ${k}: ${p.tl}`); if (p.at) assert.equal(p.at, p.ta + p.tl + arriveMs(k + 1)); else assert.equal(p.fa, p.ta + p.tl + RISE); });
});
test('… counting only who is still here; nobody here: the longest', () => { const R = play(3, (i, k, g) => right(g, k), { leave: { 2: 4 } }), l = told(R); assert.equal(R.game.res[6].u2.r, 0); assert.equal(l[6].tl, LONG.named); assert.equal(l[7].tl, LONG.right); assert.equal(tellFor(0, { a: { r: 1 } }, []), LONG.wrong); });
test('WHO HAS LEFT is written once, with the last answer; nobody: nothing', () => { assert.deepEqual(play(3, (i, k, g) => right(g, k), { leave: { 1: 6 } }).game.gone, { u1: true }); assert.equal(play(2, (i, k, g) => right(g, k)).game.gone, undefined); });
test('A PHONE keeps the same time: its run tells an answer as long as the state says, and lands in the next step when that is over; a match without the word (an older host) has the old times', () => {
  const D = play(2, (i, k, g) => right(g, k)).game, g0 = { ...D, phase: 'play', k: 1, ck: '1', res: { 0: D.res[0] }, unseal: {}, ta: T0 + 1000 }; for (const [tl, long] of [[LONG.named, 2500], [undefined, 4000]]) {
    const g = { ...g0, tl, at: T0 + 1000 + long + arriveMs(1) }; g.ends = g.at + 8000; const src = createMatchSource({ me: 'u0', game: () => g, skew: () => 0, mine: () => null, draft: () => [], lock() {} }), r = src.deal(T0), L = src.land(r, T0 + 500); assert.ok(L.held); src.hold(r, L.pick, T0 + 500); let turn = null;
    for (let t = T0 + 500; t < T0 + 9000 && turn == null; t += 16) { src.follow(r, t); for (const p of step(r, t, () => true)) if (p === 'turn') turn = r.at; if (r.phase === 'tell') assert.equal(longOf(r), long); } assert.equal(turn, T0 + 1000 + long);
  }
  const last = { ...D, phase: 'last', k: 15, ta: T0, tl: 1500 }; assert.equal(placeOf(last, T0 + 1400).phase, 'held'); assert.equal(placeOf(last, T0 + 1600).phase, 'home'); assert.equal(placeOf({ ...last, tl: undefined }, T0 + 1600).phase, 'held');
});
test('THE SMALL LINE: two that are waited for are named if both fit', () => { const g = { phase: 'play', k: 0, participants: { a: true, b: true, c: true, d: true } }, o = { game: g, run: { phase: 'held', i: 0, q: 0, j: 0, leg: 0 }, me: 'a', done: { a: true, d: true }, ready: {}, online: { a: true, b: true, c: true, d: true }, nameOf: u => ({ b: 'MIA', c: 'MIKE' })[u] }; assert.equal(lineOf(o), 'Waiting for MIA and MIKE'); assert.equal(lineOf({ ...o, fits: () => false }), 'Waiting for 2'); assert.equal(lineOf({ ...o, done: { a: true } }), 'Waiting for 3'); });
test('it writes nothing, and the daily never loads it', () => { const src = f => readFileSync(new URL(`../js/games/borderline/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(src('match/picks.js'), /firebase|getBoundingClientRect|offsetWidth|clientWidth|innerWidth/); assert.doesNotMatch(src('daily-run.js') + src('stage.js') + src('hud.js'), /match\/picks/); assert.ok(WHEN.up === 400 && WHEN.each === 50 && WHEN.rise === 180 && WHEN.state === 250 && WHEN.off === 150); assert.equal(choiceIn({}).last, 15); void nextStep; });

test('THE PICKED BUTTON (Dec 26): filled in every look and both halves with letters that read on it; never the answer\'s colour; BLACKOUT lighter than its squares; the text is up by 120 ms; the frame breathes, the button does not', async () => {
  const { LOOKS, cssOf } = await import('../js/games/borderline/look.js'), { contrast } = await import('../js/games/borderline/ink.js'), css = readFileSync(new URL('../css/borderline.css', import.meta.url), 'utf8');
  for (const l of LOOKS) for (const h of [l.a, l.b]) { assert.ok(contrast(h.taken, h.takenInk) >= 4.5, `${l.id} ${h.taken}`); assert.notEqual(h.taken, h.hot); assert.equal(h.taken, l.id === 'blackout' ? '#b4b4b4' : h.placed); } assert.ok(cssOf(LOOKS[0])['--bl-taken'] && cssOf(LOOKS[0])['--bl-b-taken-ink']);
  assert.ok(WHEN.own <= 120 - 1000 / 60 && WHEN.slide === 180 && WHEN.slide < WHEN.up); const rule = css.match(/\.is-pick:not\(\.is-right\):not\(\.is-miss\)::before \{[^}]*\}/)[0]; assert.match(rule, /transition: none/); assert.match(css, /::after \{[^}]*border: 2\.5px solid var\(--bl-text\)[^}]*animation: bl-frame 1\.2s/); assert.doesNotMatch(css, /\.is-pick[^{}]*\{[^}]*bl-breathe/); assert.match(css, /prefers-reduced-motion: reduce\) \{ :is\(\.is-match, \.is-wait\) \.bl-choice\.is-pick::after \{ animation: none !important/);
});
