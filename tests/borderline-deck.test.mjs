// BORDERLINE'S DAILY — THE DECK (api/_lib/borderline-deck.js; docs/borderline.md "THE DAILY"): 400 playing days dealt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dealDay, follows, REST, STATE_REST, EMPTY } from '../api/_lib/borderline-deck.js';
import { NAMED } from '../api/_lib/borderline-near.js';
import { GROUPS, TIERS, STOPS, clash, byKey, groupOf } from '../js/games/borderline/questions.js';
import { STATES } from '../js/games/borderline/states.js';
import { dayOf, dayNum } from '../js/core/streak.js';
import { altPlays } from '../js/core/alt-pairs.js';
import { createRun, start, step, answer, askOf, choose, tapState, lockIn, scoreOf } from '../js/games/borderline/stop.js';

const SECRET = 'a'.repeat(64), FIRST = 'd20261228', N = 400;
const deal = (secret = SECRET, n = N) => { let deck = null; const out = []; for (let i = 0; i < n; i++) { const day = dayOf(dayNum(FIRST) + 2 * i), d = dealDay(deck, day, secret); deck = JSON.parse(JSON.stringify(d.deck)); out.push({ day, set: d.set, deck }); } return out; };
const days = deal();

test('400 playing days: five countries (one of each group, easy to hard) + five states (one of each group), no rule broken', () => {
  for (const { set, day } of days) {
    assert.equal(set.w.length, 5); assert.equal(set.s.length, 5); assert.deepEqual(set.w.map(s => groupOf(s.key)), [0, 1, 2, 3, 4], day);
    assert.deepEqual(set.s.map(s => TIERS.findIndex(t => t.some(x => x.key === s.key))).sort(), [0, 1, 2, 3, 4], day); assert.ok(set.s.every((s, i) => !i || set.s[i - 1].find <= s.find), 'the easiest to find first');
    set.w.forEach((a, i) => set.w.forEach((b, j) => { if (j <= i) return; const A = byKey(a.key), B = byKey(b.key); assert.ok(!clash(A, B), `${day}: ${a.name} + ${b.name}`); assert.ok(follows(A, B)); assert.ok(!(NAMED[a.key] || '').split(' ').includes(b.key), `${day}: ${a.name}'s reveal names ${b.name}, asked later`); }));
    for (const s of set.w) { const c = byKey(s.key); assert.equal(s.asks[0].choices[s.asks[0].right], c.name); assert.equal(s.asks[1].choices[s.asks[1].right], c.capital); assert.deepEqual([...s.asks[0].choices].sort(), [...c.countries].sort()); assert.deepEqual([...s.asks[1].choices].sort(), [...c.cities].sort()); }
    for (const s of set.s) assert.equal(s.ask.choices[s.ask.right], s.capital);
  }
});

test('no country again before its group is used up; every country and every state comes up', () => {
  const round = GROUPS.map(() => new Set()), at = new Map(), times = new Map(); let early = 0, close = Infinity;
  days.forEach(({ set }, n) => set.w.forEach((s, g) => {
    if (round[g].size === GROUPS[g].length) round[g].clear(); if (round[g].has(s.key)) early++; round[g].add(s.key);
    if (at.has(s.key)) close = Math.min(close, n - at.get(s.key)); at.set(s.key, n); times.set(s.key, (times.get(s.key) || 0) + 1);
  }));
  assert.ok(early <= 4, `${early} of ${N * 5} came before their group was used up (the rules left no other five)`); assert.ok(close > REST, `the same country after ${close} games`);
  assert.equal(times.size, STOPS.length); assert.ok(Math.min(...times.values()) >= 12 && Math.max(...times.values()) <= 15, `each ${Math.min(...times.values())} to ${Math.max(...times.values())} times`);
  const seen = new Map(); days.forEach(({ set }, n) => set.s.forEach(s => { if (seen.has(s.key)) assert.ok(n - seen.get(s.key) >= STATE_REST, `${s.name} after ${n - seen.get(s.key)} games`); seen.set(s.key, n); })); assert.equal(seen.size, STATES.length);
});

test('A STATE RESTS SEVEN GAMES: never again before, and the five of a game mix anew: two that came together are hardly ever together the next time', () => {
  assert.equal(STATE_REST, 7); const last = new Map(), gaps = {}, five = days.map(({ set }) => set.s.map(s => s.key).sort()), times = new Map(), pairs = new Map(); let again = 0, met = 0;
  five.forEach((l, n) => { l.forEach(k => { if (last.has(k)) { const g = n - last.get(k); gaps[g] = (gaps[g] || 0) + 1; met += 4; again += five[last.get(k)].filter(x => x !== k && l.includes(x)).length; } }); l.forEach(k => { last.set(k, n); times.set(k, (times.get(k) || 0) + 1); }); l.forEach((a, i) => l.slice(i + 1).forEach(b => pairs.set(a + b, (pairs.get(a + b) || 0) + 1))); });
  const G = Object.keys(gaps).map(Number), t = [...times.values()], same = N - new Set(five.map(l => l.join())).size; console.log(`     back after ${Math.min(...G)} to ${Math.max(...G)} games; each state ${Math.min(...t)} to ${Math.max(...t)} times of ${N}; ${(again / met * 100).toFixed(0)} % of a state's four companions are with it again the next time; ${pairs.size} pairs seen, one at most ${Math.max(...pairs.values())} times; ${same} fives came twice`);
  assert.ok(Math.min(...G) >= 7 && Math.max(...G) <= 40); assert.equal(times.size, STATES.length); assert.ok(Math.min(...t) >= 30 && Math.max(...t) <= 50); assert.ok(again / met < 0.2, 'its companions change'); assert.ok(same <= 4); assert.ok(pairs.size > 900, 'nearly every state meets every one of the other groups (1,000 pairs are possible)'); assert.ok(Math.max(...pairs.values()) <= 14);
});

test('the right answers are spread over all four places, and the choices of a day tell nothing about the next day', () => {
  const n = [0, 0, 0, 0]; for (const { set } of days) { for (const s of set.w) for (const a of s.asks) n[a.right]++; for (const s of set.s) n[s.ask.right]++; } for (const v of n) assert.ok(v > 1350 && v < 1650, n.join(' '));
});

test('a day already dealt never changes: asked again, or with another country list', () => {
  const a = days[7], again = dealDay(a.deck, a.day, SECRET); assert.deepEqual(again.set, a.set); assert.equal(again.deck.n, a.deck.n);
  const fewer = GROUPS.map(g => g.slice(3)), same = dealDay(a.deck, a.day, SECRET, { groups: fewer }); assert.deepEqual(same.set, a.set);
  let deck = a.deck; for (let i = 0; i < 40; i++) { const d = dealDay(deck, dayOf(dayNum(FIRST) + 100 + 2 * i), SECRET, { groups: fewer }); deck = d.deck; for (const s of d.set.w) assert.ok(fewer.flat().some(x => x.key === s.key), 'one taken off the list is not dealt any more'); }
});

test('it takes the secret: another secret = another run; none = refused; the 32-bit generator of the lab is never used', () => {
  const b = deal('b'.repeat(64), 60), same = b.filter((d, i) => d.set.w[0].key === days[i].set.w[0].key).length; assert.ok(same < 12, `${same} of 60 days open with the same country`);
  assert.throws(() => dealDay(EMPTY, FIRST, '')); assert.ok(!/\brng\(|Math\.random/.test(readFileSync(new URL('../api/_lib/borderline-deck.js', import.meta.url), 'utf8').replace(/^\/\/.*$/gm, '')));
});

test('THE NAMES OF EVERY VIEW (Dec 26: before the wider one, that morning, the middle): 1,000 playing days with each of five secrets: five countries, five states, no clash, nobody a reveal named comes up later in the run, every country within 40 games, none back within 10', () => {
  const pairs = Object.values(NAMED).reduce((n, l) => n + l.split(' ').length, 0); assert.equal(pairs, 495); for (const [k, l] of Object.entries(NAMED)) for (const n of l.split(' ')) { assert.ok(byKey(k) && byKey(n), `${k}: ${n}`); assert.ok(!clash(byKey(k), byKey(n)), `${k} + ${n} are kept apart anyway`); }
  for (const c of ['a', 'b', 'c', 'd', 'e']) {
    const at = new Map(); let last = null; deal(c.repeat(64), 1000).forEach(({ set, day }, n) => {
      assert.equal(new Set(set.w.map(s => s.key)).size, 5, day); assert.equal(new Set(set.s.map(s => s.key)).size, 5, day); set.w.forEach((a, i) => set.w.slice(i + 1).forEach(b => assert.ok(follows(byKey(a.key), byKey(b.key)), `${c} ${day}: ${a.key}, then ${b.key}`)));
      for (const s of set.w) { if (at.has(s.key)) assert.ok(n - at.get(s.key) > 10, `${c} ${day}: ${s.key} after ${n - at.get(s.key)} games`); at.set(s.key, n); } if (n === 39) assert.equal(at.size, STOPS.length, `${c}: seen in 40 games`); last = day;
    }); assert.ok(last);
  }
});

test('ITS FIRST FIVE WEEKS, Dec 28 to Jan 31: every day it plays is dealt and played through to its end, all twenty right and all twenty wrong', () => {
  const list = Array.from({ length: 35 }, (_, i) => dayOf(dayNum(FIRST) + i)).filter(d => altPlays('borderline', d)); assert.ok(list.length >= 17 && list[0] === FIRST, list.join()); let deck = null;
  for (const day of list) { const d = dealDay(deck, day, SECRET); deck = JSON.parse(JSON.stringify(d.deck)); for (const good of [true, false]) {
    const r = createRun(structuredClone({ stops: d.set.w, states: d.set.s }), 0); let t = 0; start(r, t); for (; r.phase !== 'end' && t < 600_000; t += 20) { step(r, t, () => true); if (r.phase === 'q' && t - r.at > 700) { const a = askOf(r); answer(r, good ? a.right : (a.right + 1) % 4, t); } if (r.phase === 'find' && t - r.at > 3000) { r.states.forEach((s, i) => { choose(r, i, t); tapState(r, r.states[good ? i : (i + 1) % 5].key, t); }); lockIn(r, t); } }
    const s = scoreOf(r); assert.equal(r.phase, 'end', day); assert.equal(s.right, good ? 20 : 0, `${day}: ${s.right}`);
  } }
});
