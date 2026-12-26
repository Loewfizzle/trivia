// BORDERLINE P3 — THE WHOLE WORLD (docs/borderline.md "THE WORLD"): the country table, the five groups, the deal over 20,000 runs, what a phone remembers, the names on the globe. All pure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COUNTRIES } from '../js/games/borderline/countries.js';
import { TOUCH } from '../js/games/borderline/touch.js';
import { GROUPS, TIERS, groupOf, clash, deal, byKey, remember } from '../js/games/borderline/questions.js';
import { plan, standOff, sums, twoLines, CELL, MOST } from '../js/games/borderline/names.js';
import { dirOf } from '../js/games/borderline/camera.js';

const maps = JSON.parse(readFileSync(new URL('../assets/borderline/maps.json', import.meta.url), 'utf8')), LAND = new Map(Object.entries(maps.countries).map(([code, [id, name, lat, lon, un]]) => [name, { code, id, lat, lon, un }])), capital = new Map(COUNTRIES.map(c => [c.capital, c]));
const plain = s => s.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase();

test('THE LIST: 130 to 150 members of the United Nations, one line each; who is left out stays out', () => {
  assert.ok(COUNTRIES.length >= 130 && COUNTRIES.length <= 150, `${COUNTRIES.length}`); assert.equal(new Set(COUNTRIES.map(c => c.key)).size, COUNTRIES.length); assert.equal(new Set(COUNTRIES.map(c => c.name)).size, COUNTRIES.length); assert.equal(Object.values(maps.countries).filter(c => c[4]).length, 193);
  for (const c of COUNTRIES) { assert.match(c.key, /^[a-z]+$/); assert.equal(LAND.get(c.name)?.code, c.code, c.name); assert.equal(LAND.get(c.name).un, 1, c.name); for (const r of [c.find, c.cap]) assert.ok(Number.isInteger(r) && r >= 1 && r <= 5, c.key); assert.notEqual(plain(c.name), plain(c.capital), `${c.name}: the same name`); }
  for (const n of ['South Africa', 'Bolivia', 'Eswatini', 'Sri Lanka', 'Israel', 'Palestine', 'Taiwan', 'Kosovo', 'Western Sahara', 'Luxembourg', 'Djibouti', 'Indonesia', 'Equatorial Guinea', 'South Sudan', 'Singapore', 'Nauru']) assert.ok(!COUNTRIES.some(c => c.name === n), n);
});
test('EVERY QUESTION: four different answers, all of them on the map; no wrong country is a wrong one twice; no city that could be argued about', () => {
  // (a seat of government, an old or a coming capital that somebody could defend)
  const never = ['Cotonou', 'La Paz', 'Sucre', 'Bujumbura', 'Valparaíso', 'Malabo', 'Ciudad de la Paz', 'Lobamba', 'Abidjan', 'Putrajaya', 'Cetinje', 'The Hague', 'Cape Town', 'Pretoria', 'Bloemfontein', 'Sejong', 'Colombo', 'Dar es Salaam', 'Aden', 'Mount Hampden', 'Nusantara', 'Jakarta', 'Benghazi', 'Kandahar', 'Tel Aviv', 'Jerusalem', 'Arequipa', 'Cusco', 'Comayagüela', 'Port Sudan', 'Ramciel', 'Tiraspol', 'Pristina', 'Hargeisa', 'Laayoune'].map(plain);
  for (const c of COUNTRIES) {
    assert.equal(c.countries.length, 4); assert.equal(c.cities.length, 4); assert.equal(new Set(c.countries).size, 4, c.key); assert.equal(new Set(c.cities.map(plain)).size, 4, c.key); assert.equal(c.countries[0], c.name); assert.equal(c.cities[0], c.capital);
    for (const n of c.countries) { assert.ok(LAND.get(n), `${c.key}: ${n} is on the map`); assert.equal(LAND.get(n).un, 1, `${c.key}: ${n}`); }
    for (const [i, n] of c.cities.entries()) { const q = maps.cities[n]; assert.ok(q, `${c.key}: ${n} has a place`); assert.ok(!never.includes(plain(n)), `${c.key}: ${n}`); if (!i || !capital.has(n)) continue; assert.equal(capital.get(n).code, q[0]); assert.notEqual(q[0], c.code); }
    assert.equal(maps.cities[c.capital][0], c.code); for (const n of c.cities.slice(1)) if (!capital.has(n) && maps.cities[n][0] !== c.code) assert.ok(['Mbabane', 'Juba', 'Kingston', 'Honiara', 'Port of Spain', 'Manama'].includes(n), `${c.key}: ${n} is in ${maps.cities[n][0]}`);
  }
});
test('WHO TOUCHES WHOM comes from the map: both ways, and what everybody knows', () => {
  assert.deepEqual(Object.keys(TOUCH).sort(), COUNTRIES.map(c => c.key).sort()); for (const [a, l] of Object.entries(TOUCH)) for (const b of l.split(' ').filter(Boolean)) assert.ok(TOUCH[b].split(' ').includes(a), `${a} ${b}`);
  const has = (a, b) => TOUCH[a].split(' ').includes(b); for (const [a, b] of [['france', 'spain'], ['chad', 'niger'], ['brazil', 'peru'], ['russia', 'northkorea'], ['zambia', 'botswana'], ['morocco', 'algeria'], ['ukraine', 'russia']]) assert.ok(has(a, b), `${a} ${b}`);
  for (const [a, b] of [['morocco', 'mauritania'], ['japan', 'russia'], ['unitedkingdom', 'france'], ['kenya', 'rwanda'], ['iran', 'syria']]) assert.ok(!has(a, b), `${a} ${b}`); assert.equal(TOUCH.japan + TOUCH.australia + TOUCH.cuba + TOUCH.madagascar, '');
});
test('THE FIVE GROUPS: all alike in size, from easy to hard', () => {
  assert.deepEqual(GROUPS.flat().map(c => c.key).sort(), COUNTRIES.map(c => c.key).sort()); const n = GROUPS.map(g => g.length); assert.ok(Math.max(...n) - Math.min(...n) <= 1, `${n}`); const sum = c => c.find + c.cap; for (let i = 1; i < 5; i++) assert.ok(Math.max(...GROUPS[i - 1].map(sum)) <= Math.min(...GROUPS[i].map(sum)));
  assert.equal(groupOf('france'), 0); assert.equal(groupOf('suriname'), 4);
});
test('THE DEAL, 20,000 runs: five countries, one of each group, none touching another, none an answer in another one\'s question, no capital of one a choice in another; all of a group about equally often', () => {
  const n = new Map(COUNTRIES.map(c => [c.key, 0])), RUNS = 20000, bad = new Set(); for (const a of COUNTRIES) for (const b of COUNTRIES) if (a !== b && (TOUCH[a.key].split(' ').includes(b.key) || a.countries.includes(b.name) || a.cities.includes(b.capital))) { bad.add(`${a.key} ${b.key}`); bad.add(`${b.key} ${a.key}`); }
  for (let i = 0; i < RUNS; i++) { const s = deal(`run ${i}`, { part: 'world' }).stops.map(q => q.key); assert.equal(s.length, 5); for (let k = 0; k < 5; k++) { n.set(s[k], n.get(s[k]) + 1); assert.ok(GROUPS[k].some(c => c.key === s[k]), 'from easy to hard'); for (let m = 0; m < k; m++) if (bad.has(`${s[k]} ${s[m]}`)) assert.fail(`${s[k]} + ${s[m]}`); } }
  for (const g of GROUPS) { const want = RUNS / g.length, c = g.map(q => n.get(q.key)); assert.ok(Math.min(...c) > want * 0.85 && Math.max(...c) < want * 1.15, `${g.map(q => `${q.key} ${n.get(q.key)}`).join(', ')} (${want.toFixed(0)})`); }
  assert.ok(clash(byKey('chad'), byKey('niger')) && clash(byKey('mongolia'), byKey('kyrgyzstan')) && !clash(byKey('chad'), byKey('peru')));
});
test('ONE COUNTRY WANTED: it leads, the other four still fit it and come from the other groups — for every country; one stop = one', () => {
  for (const c of COUNTRIES) { const s = deal('w', { part: 'world', country: c.key }).stops; assert.equal(s[0].key, c.key); assert.equal(s.length, 5); assert.deepEqual(s.map(q => groupOf(q.key)).sort(), [0, 1, 2, 3, 4]); for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) assert.ok(!clash(byKey(s[i].key), byKey(s[j].key)), `${c.key}: ${s[i].key} ${s[j].key}`); assert.deepEqual(deal('w', { part: 'world', n: 1, country: c.key }).stops.map(q => q.key), [c.key]); }
});
test('WHAT THE PHONE HAS HAD comes last: nothing twice until (nearly) all of its group has been seen; a broken memory changes nothing', () => {
  let had = { c: new Set(), s: new Set() }; const seen = [], states = [];
  for (let i = 0; i < 27; i++) { const d = deal(`day ${i}`, { had }); for (const q of d.stops) { seen.push(q.key); had.c = remember(had.c, q.key); } for (const q of d.states) { states.push(q.key); had.s = remember(had.s, q.key, TIERS); } }
  assert.ok(seen.length - new Set(seen).size <= 6, `${seen.length - new Set(seen).size} countries came twice in 27 runs`); assert.equal(new Set(states.slice(0, 50)).size, 50, 'ten runs: all fifty states'); assert.equal(new Set(states.slice(50, 95)).size, 45, 'and then all over again');
  const g = GROUPS[2]; let h = new Set(['nobody']); for (const c of g) h = remember(h, c.key); assert.deepEqual([...h].filter(k => k !== 'nobody'), [g.at(-1).key], 'a group that is through starts over'); assert.deepEqual(deal('x', { had: { c: new Set(['nobody', 7]), s: new Set() } }), deal('x')); assert.deepEqual(deal('x', { had: null }), deal('x'));
});

// ---- THE NAMES. A page of 390 × 844 that looks straight down on a made-up piece of the globe: `paint(x, y)` (0 … 1 of the picture) says who is where
const VIEW = { w: 390, h: 844, top: 56, bottom: 605 }, at = { lon: 0, lat: 0, tilt: 0, fov: 30 * Math.PI / 180, sy: 0.39, dist: 1.5 }, EXT = 0.4, head = { id: 1, c: [0, 0, 1], e: [1, 0, 0], n: [0, 1, 0], wext: EXT };
const page = paint => { const who = new Uint8Array(512 * 512); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) who[j * 512 + i] = paint((i + 0.5) / 512, (j + 0.5) / 512); return who; }, NAMES = { 1: 'Answer', 2: 'Westland', 3: 'Eastern Sahel Republic', 4: 'Tiny', 5: 'Iceberg', 6: 'Later', 7: 'Southland' };
const run = (paint, more = {}) => { const g = plan({ pose: at, view: VIEW, head, who: page(paint), up: 0.004, own: { id: 1, w: 120, h: 38, at: null }, picks: [2, 3, 4].map(id => ({ id, name: NAMES[id], w: 70, h: 34, at: null })), wrong: [2, 3, 4], next: [2, 3, 4, 5, 6, 7], never: [6], land: id => ({ name: NAMES[id], un: id !== 5, at: null }), wide: t => t.length * 7.6, keep: [[330, 60, 384, 100]], ...more }); let n = 0, r; while (!(r = g.next()).done) n++; return { ...r.value, n }; };
const quilt = (x, y) => (Math.hypot(x - 0.5, y - 0.5) < 0.045 ? 1 : y > 0.62 ? (x < 0.5 ? 7 : 6) : x < 0.42 ? 2 : x > 0.56 ? 3 : y < 0.3 ? 5 : y > 0.58 && y < 0.6 ? 4 : 0), hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
test('A NAME BESIDE ITS COUNTRY: the answer\'s never hides more than a third of it; it stands next to it, under it when there is room', () => {
  const small = run(quilt), G = small.grid, cells = b => { let n = 0, all = 0; for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) if (G.id[j * G.w + i] === 1) { all++; const x = (i + 0.5) * CELL, y = G.y0 + (j + 0.5) * CELL; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) n++; } return n / all; };
  assert.ok(cells(small.name.b) <= 0.36, `${cells(small.name.b)}`); assert.ok(Math.abs(small.name.x - 195) < 60 && Math.abs(small.name.y - 330) < 90, `${small.name.x} ${small.name.y}`);
  const big = run((x, y) => (Math.hypot(x - 0.5, y - 0.5) < 0.3 ? 1 : 0), { own: { id: 1, w: 120, h: 38, at: [190, 300] } }); assert.ok(Math.hypot(big.name.x - 190, big.name.y - 300) < 5, 'a big one carries its name');
});
test('THE NEIGHBOURS\' NAMES: at most four, the wrong choices first; whole on their own land; no two touch, nor the answer\'s, nor the pick\'s; never the pick again, never one still to come, never one that is no member', () => {
  const r = run(quilt), G = r.grid; assert.equal(r.near.length, 4); assert.equal(MOST, 4);
  r.near.forEach((l, k) => {
    assert.ok(l.length <= 4 && l.length >= 2, `${k}: ${l.map(n => n.name)}`); const pick = k ? [2, 3, 4][k - 1] : 0, all = [r.name.b, ...(k && r.picks[k - 1] ? [r.picks[k - 1].b] : []), ...l.map(n => n.b)];
    for (const n of l) { assert.ok(![pick, 1, 5, 6].includes(n.id), `${k}: ${n.name}`); assert.equal(n.lines.join(' '), n.name, 'no short form'); for (let y = n.b[1] + 1; y < n.b[3]; y += 2) for (let x = n.b[0] + 1; x < n.b[2]; x += 2) assert.equal(G.id[Math.floor((y - G.y0) / CELL) * G.w + Math.floor(x / CELL)], n.id, `${n.name} leaves its land`); }
    for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) assert.ok(!hit(all[i], all[j]), `${k}: two names touch`); for (const b of all) assert.ok(b[0] >= 0 && b[2] <= 390 && b[1] >= VIEW.top && b[3] <= VIEW.bottom + CELL && !hit(b, [330, 60, 384, 100]));
  });
  assert.deepEqual(r.near[0].map(n => n.id).slice(0, 2).sort(), [2, 3]); assert.deepEqual(r.near[1].map(n => n.id).slice(0, 1), [3]); assert.ok(r.near.every(l => l.every(n => n.id !== 4)), 'too small for its name: left out'); assert.ok(r.n > 12, `${r.n} pieces: no frame waits for it`);
});
test('ONLY HOME IS NAMED: France\'s piece of South America stays without a name', () => {
  const guiana = { 2: { name: 'France', un: true, at: null } }, r = run(quilt, { land: id => guiana[id] || { name: NAMES[id], un: true, at: null }, spot: () => [-53, 4] }); assert.ok(r.near.flat().every(n => n.name !== 'France')); const home = run(quilt, { land: id => guiana[id] || { name: NAMES[id], un: true, at: null }, spot: () => [2, 47] }); assert.ok(home.near[0].some(n => n.name === 'France'));
});
test('TWO LINES: as even as they come', () => { assert.deepEqual(twoLines('Saudi Arabia'), ['Saudi', 'Arabia']); assert.deepEqual(twoLines('Central African Republic'), ['Central African', 'Republic']); assert.deepEqual(twoLines('Bosnia and Herzegovina'), ['Bosnia and', 'Herzegovina']); assert.equal(twoLines('Niger'), null); assert.ok(dirOf(0, 0)[2] === 1); });
test('YOUR PICK is named whenever it can be seen: a very small country, one squeezed in beside the answer\'s own name — and never when it is not in the picture', () => {
  const dot_ = run((x, y) => (Math.hypot(x - 0.5, y - 0.5) < 0.1 ? 1 : x > 0.66 && x < 0.69 && y > 0.5 && y < 0.53 ? 2 : 0)); assert.ok(dot_.picks[0], 'a dot'); assert.equal(dot_.picks[1], null); assert.equal(dot_.picks[2], null);
  const squeezed = run((x, y) => (x > 0.47 && x < 0.56 && y > 0.48 && y < 0.52 ? 1 : x > 0.4 && x < 0.47 && y > 0.46 && y < 0.5 ? 2 : 3)); assert.ok(squeezed.picks[0], 'next door, right where the answer\'s name is'); assert.ok(!hit(squeezed.picks[0].b, squeezed.name.b));
});
test('WHO ELSE IS NAMED: after the choices and those next door, the nearest — not the biggest', () => {
  const r = run((x, y) => (Math.hypot(x - 0.5, y - 0.5) < 0.05 ? 1 : x > 0.62 && y > 0.4 && y < 0.6 ? 7 : y > 0.75 ? 2 : 0), { picks: [], wrong: [], next: [] }); assert.deepEqual(r.near[0].map(n => n.id), [7, 2]);
});

test('the answer\'s name and a country that was offered: with the switch it stands off that land, without it nothing changes; ONE SWITCH for the daily', () => {
  // (a page of cells: the answer in the middle, the pick all along its left, open sea on its right behind a strip where a neighbour's name would like to stand)
  const w = 134, h = 180, id = new Uint8Array(w * h); for (let j = 40; j < 140; j++) for (let i = 2; i < w - 2; i++) if (i < 60) id[j * w + i] = 2; else if (i < 74 && j > 70 && j < 104) id[j * w + i] = 1;
  const G = { w, h, y0: 0, id }, A = sums(G, 1), P = sums(G, 2), view = { w: w * CELL, h: h * CELL }, t = { sizes: [{ px: 34, w: 120, h: 34 }] }, near = [{ b: [74 * CELL, 60 * CELL, (w - 2) * CELL, 112 * CELL], worth: 1.6 }], run = aside => { const g = standOff(G, view, A, t, A.mid, { near, spare: [P], aside }); let q; do q = g.next(); while (!q.done); return q.value; }, on = n => P.in(Math.floor(n.b[0] / CELL), Math.floor(n.b[1] / CELL), Math.ceil(n.b[2] / CELL), Math.ceil(n.b[3] / CELL)) / ((n.b[2] - n.b[0]) * (n.b[3] - n.b[1]) / CELL / CELL);
  const off = run(false), aside = run(true); assert.ok(on(off) > 1 / 3, `without it the name lies on the pick (${on(off).toFixed(2)})`); assert.ok(on(aside) < 0.1, `with it, beside (${on(aside).toFixed(2)})`); assert.equal(aside.on, false);
  assert.match(readFileSync(new URL('../js/games/borderline/names.js', import.meta.url), 'utf8'), /aside = false/); const daily = readFileSync(new URL('../js/games/borderline/daily-run.js', import.meta.url), 'utf8'); assert.match(daily, /^export const DAILY_VIEW = (true|false);$/m); assert.match(daily, /^export const DAILY_FINGERS = (true|false);$/m); assert.equal(daily.match(/createStage\(/g).length, daily.match(/wider: DAILY_VIEW, aside: DAILY_VIEW, fingers: DAILY_FINGERS/g).length, 'both of its stages (the run, a finished ticket) hang on the one switch');
});
