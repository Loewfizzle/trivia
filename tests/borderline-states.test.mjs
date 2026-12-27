// BORDERLINE — THE 50 STATES (js/games/borderline/choices.js + state-names.js; docs/borderline.md "THE 50 STATES"): PURE. The owner's list of wrong names and the borders against the map's own, the deal (10,000 rounds, whole laps, broken-off
// rounds), its memory in a room and on a phone, what a match and the server's judge make of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIST, EMPTY, choiceOf, landOf, shortOf, landAdd, dealLand, dealChoice, roomKey, roomMemory, cardOf } from '../js/games/borderline/choices.js';
import { WRONG, BESIDE } from '../js/games/borderline/state-names.js';
import { STATES, stateBy, stateOf } from '../js/games/borderline/states.js';
import { TIERS, stopFor, rng } from '../js/games/borderline/questions.js';
import { parseBin, sheetsOf } from '../js/games/borderline/maps.js';
import { createRoom } from '../js/games/borderline/match/room.js';
import { deckOf, marksAt, nightOf, dealMatch } from '../js/games/borderline/match/logic.js';
import { keysOk } from '../api/_lib/borderline-match.js';

const C = choiceOf('states'), L = landOf('states'), KEYS = STATES.map(s => s.key), tierOf = k => TIERS.findIndex(t => t.some(s => s.key === k));
/** what the brief forbids between two states of one round, written down again from the tables alone */
const clash = (a, b) => BESIDE[a].includes(b) || WRONG[a].includes(b) || WRONG[b].includes(a) || stateBy(a).cities.includes(stateBy(b).capital) || stateBy(b).cities.includes(stateBy(a).capital);
const fair = (five, say = '') => { assert.equal(new Set(five).size, 5); five.forEach((a, i) => five.forEach((b, j) => { if (j > i) assert.ok(!clash(a, b), `${say}: ${a} + ${b}`); })); };

test('THE TABLE: all fifty, three wrong names each, never itself, no name twice; the borders are both ways, and are the map\'s own lines + the two corners + Delaware and New Jersey, who meet in the water', () => {
  assert.deepEqual(Object.keys(WRONG).sort(), [...KEYS].sort()); assert.deepEqual(Object.keys(BESIDE).sort(), [...KEYS].sort());
  for (const k of KEYS) { assert.equal(WRONG[k].length, 3, k); assert.equal(new Set([k, ...WRONG[k]]).size, 4, k); for (const w of [...WRONG[k], ...BESIDE[k]]) assert.ok(stateBy(w), `${k}: ${w}`); for (const b of BESIDE[k]) assert.ok(b !== k && BESIDE[b].includes(k), `${k} + ${b}`); }
  const A = new URL('../assets/borderline/', import.meta.url), usa = JSON.parse(readFileSync(new URL('usa.json', A), 'utf8')), buf = readFileSync(new URL('usa.bin', A)), sheets = sheetsOf(parseBin(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)), Object.keys(usa.sheets)), drawn = new Set(), pair = (a, b) => [a, b].sort().join('-');
  for (const D of Object.values(sheets)) for (let i = 1; i < D.a.length; i += 2) { const a = D.a[i] & 255, b = D.a[i] >> 8; if (a && b && a !== b) drawn.add(pair(stateOf(a).key, stateOf(b).key)); }
  const mine = new Set(KEYS.flatMap(k => BESIDE[k].map(b => pair(k, b)))); assert.ok(drawn.size > 95, `${drawn.size} borders on the map`); assert.deepEqual([...mine].filter(p => !drawn.has(p)).sort(), ['AZ-CO', 'DE-NJ', 'NM-UT'], 'what is no line on the map'); assert.deepEqual([...drawn].filter(p => !mine.has(p)), []);
});

test('THE SAME SHAPE as a continent: fifty, five levels of ten, each asked like a country: its own name first, its own capital first', () => {
  assert.equal(C.kind, 'states'); assert.equal(C.states, false); assert.deepEqual([C.first, C.last, C.of, C.places], [0, 9, 10, 5]); assert.equal(L.all.length, 50); assert.equal(L.by.size, 50); assert.deepEqual(L.levels.map(l => l.map(s => s.key)), TIERS.map(t => t.map(s => s.key)));
  for (const s of L.all) { const q = stateBy(s.key); assert.deepEqual([s.name, s.capital, s.cities], [q.name, q.capital, q.cities]); assert.deepEqual(s.countries, [q.name, ...WRONG[s.key].map(k => stateBy(k).name)]); assert.equal(shortOf(s), s.key.toLowerCase()); for (const o of L.all) assert.equal(L.hits.get(s).has(o), s === o || clash(s.key, o.key), `${s.key} ${o.key}`); }
  assert.equal(cardOf(C, 'chad'), null); assert.equal(cardOf(choiceOf('world'), 'chad').name, 'Chad'); assert.ok(LIST.filter(c => c.kind !== 'states').every(c => cardOf(c, 'CO') === null));
});

test('10,000 ROUNDS, lap after lap: one of every level in its order, never two that clash, all fifty before any returns (ten rounds), a new lap without the last two rounds; the right one stands in every place equally often', () => {
  const at = [[0, 0, 0, 0], [0, 0, 0, 0]], times = new Map(); let rounds = 0;
  for (let s = 0; rounds < 10000; s++) {
    let mem = EMPTY, seen = new Set(), past = [];
    for (let k = 0; k < 40; k++, rounds++) {
      const D = dealLand(`${s} ${k}`, 'states', mem); assert.equal(D.n, k + 1); assert.deepEqual(D.keys.map(tierOf), [0, 1, 2, 3, 4]); fair(D.keys, `${s} ${k}`);
      if (k % 10 === 0) { for (const p of past.slice(-2)) assert.ok(!D.keys.some(x => p.includes(x)), 'a new lap'); seen = new Set(); } assert.ok(!D.keys.some(x => seen.has(x)), `${s} ${k}: one returned early`);
      const r = rng(`${s} ${k}`); for (const x of D.keys) { mem = landAdd(mem, 'states', D.n, x); seen.add(x); times.set(x, (times.get(x) || 0) + 1); const q = stopFor(cardOf(C, x), r); assert.equal(q.key, x); q.asks.forEach((a, i) => { at[i][a.right]++; assert.equal(new Set(a.choices).size, 4); assert.equal(a.choices[a.right], i ? stateBy(x).capital : stateBy(x).name); }); } past.push(D.keys);
      if (k % 10 === 9) assert.equal(seen.size, 50);
    }
  }
  const n = rounds * 5 / 4; for (const p of at) for (const c of p) assert.ok(Math.abs(c / n - 1) < 0.03, `${p}`); assert.ok([...times.values()].every(v => v === rounds / 10)); console.log(`     ${rounds} rounds; places of the right name ${at[0]}, of the right capital ${at[1]}`);
});

test('ROUNDS THAT WERE BROKEN OFF, every third one (only what was asked counts): still one of every level, still no clash; a level with nothing left gives the one asked longest ago, never one of the round before; the lap ends', () => {
  let early = 0, longest = 0;
  for (let s = 0; s < 300; s++) {
    let mem = EMPTY, prev = [], seen = new Set(), len = 0; const r = rng(`broken ${s}`);
    for (let k = 0; k < 60; k++) {
      const D = dealLand(`b${s} ${k}`, 'states', mem), got = r() < 1 / 3 ? D.keys.slice(0, 1 + (r() * 4 | 0)) : D.keys; assert.deepEqual(D.keys.map(tierOf), [0, 1, 2, 3, 4]); fair(D.keys, `${s} ${k}`); assert.ok(!D.keys.some(x => prev.includes(x)), 'not twice running'); if (D.keys.some(x => seen.has(x))) early++;
      for (const x of got) { mem = landAdd(mem, 'states', D.n, x); seen.add(x); } prev = got; len++; if (seen.size === 50) { longest = Math.max(longest, len); seen = new Set(); len = 0; } assert.ok(len < 30, 'the lap ends');
    }
  }
  assert.ok(early > 0); console.log(`     the longest lap of broken rounds: ${longest}`);
});

test('ON A PHONE AND IN A ROOM: the same five for the same seed and memory; the room writes what was asked, "x-st-3-co", apart from the full game\'s own', () => {
  assert.equal(roomKey('states', 3, 'CO'), 'x-st-3-co'); assert.deepEqual(roomMemory({ 'x-st-3-co': true, 'x-af-1-tcd': true, 's-TX': true, 'x-st-0-tx': true, 'x-st-2-zz': true }, 'states'), { n: 3, from: 1, at: { co: 3 } });
  const used = {}; let mem = EMPTY; for (let k = 0; k < 25; k++) {
    const g = { settings: { what: 'states' }, seed: `r${k}`, ...dealMatch(`r${k}`, used, C) }, D = dealLand(`r${k}`, 'states', mem); assert.deepEqual(g.keys, { c: D.keys.join(' '), s: '' }); assert.equal(g.round, k + 1); assert.equal(g.laps, ''); assert.ok(keysOk(g), g.keys.c);
    for (let i = 0; i < 10; i++) { const m = marksAt(g, i); assert.deepEqual(m, i & 1 ? {} : { [`x-st-${k + 1}-${D.keys[i >> 1].toLowerCase()}`]: true }); Object.assign(used, m); } for (const x of D.keys) mem = landAdd(mem, 'states', D.n, x); const deck = deckOf(g); assert.deepEqual(deck.stops.map(s => s.name), D.keys.map(x => stateBy(x).name)); assert.deepEqual(deck.states, []);
  }
  const N = nightOf(used); assert.equal(N.s.size, 0); assert.equal(N.c.size, 0); assert.ok(Object.keys(used).every(k => /^x-st-\d+-[a-z]{2}$/.test(k)));
  const d = dealChoice('q', C, { x: { states: mem } }); assert.equal(d.n, 26); assert.deepEqual(d.states, []); assert.equal(d.stops.length, 5);
  for (const k of KEYS) { const f = dealChoice('lab', C, {}, k); assert.equal(f.stops[0].key, k, 'the lab: one state leads'); fair(f.stops.map(s => s.key), k); }
});

test('THE JUDGE takes only a round that was dealt like one: five states, one of every level, nothing else', () => {
  const R = createRoom({ people: [{ uid: 'a', name: 'A' }, { uid: 'b', name: 'B' }], seed: 'j', matchId: 'm', used: {}, now: 1, settings: { what: 'states' } }), g = R.game, k = g.keys.c.split(' '), bad = c => !keysOk({ ...g, keys: { c, s: '' } }); assert.ok(keysOk(g));
  assert.ok(bad(k.slice(0, 4).join(' '))); assert.ok(bad([k[0], k[0], ...k.slice(2)].join(' '))); assert.ok(bad(TIERS[0].slice(0, 5).map(s => s.key).join(' ')), 'five of one level'); assert.ok(bad('chad italy peru japan ghana')); assert.ok(!keysOk({ ...g, keys: { c: g.keys.c, s: 'TX' } }));
  for (const c of LIST) if (c.id !== 'states') assert.ok(!keysOk({ ...g, settings: { what: c.id } }), c.id);
});
