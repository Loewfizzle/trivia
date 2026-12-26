// BORDERLINE — STUDY, THE MAP IN NUMBERS (js/games/borderline/study-map.js; docs/borderline.md "STUDY"): PURE, with the real maps: who is left out, how far the camera goes back between two countries, the letters on the won
// colour in every look, the names of the whole continent on their own land, a finger on the finished map.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEFT, NOWHERE, LEAST, REACH, SIZES, WON, contrast, donePose, footed, gridOf, leftOut, lettersOn, midPose, nameOn, onPage, tapped, wayTrip, wideOf, wonBy, wonOf, LOW } from '../js/games/borderline/study-map.js';
import { restPose, FRAME } from '../js/games/borderline/continent.js';
import { askPose, stopPose, eyeOf, spot, dirOf, between } from '../js/games/borderline/camera.js';
import { landOf } from '../js/games/borderline/choices.js';
import { stopOf } from '../js/games/borderline/maps.js';
import { CELL } from '../js/games/borderline/names.js';
import { LOOKS } from '../js/games/borderline/look.js';
import { newStudy, WAY } from '../js/games/borderline/study.js';
import { rng } from '../js/games/borderline/questions.js';

const at = f => new URL(`../${f}`, import.meta.url), maps = JSON.parse(readFileSync(at('assets/borderline/maps.json'), 'utf8')), LANDS = Object.keys(LEFT), D = Math.PI / 180;
const heads = new Map(), head = key => { if (!heads.has(key)) { const b = readFileSync(at(`assets/borderline/c/${key}.bin`)); heads.set(key, stopOf(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).head); } return heads.get(key); };
const world = { byCode: c => maps.countries[c] && { id: maps.countries[c][0], name: maps.countries[c][1] } }, byName = new Map(Object.values(maps.countries).map(([id, name, lat, lon]) => [name, { id, lat, lon }]));
const rows = maps.grid.map(r => { const a = new Uint8Array(360); let k = 0; for (let i = 0; i < r.length; i += 2) { a.fill(r[i + 1], k, k + r[i]); k += r[i]; } return a; }), who = (lon, lat) => rows[Math.max(0, Math.min(179, Math.floor(90 - lat / D)))][((Math.floor(lon / D + 180) % 360) + 360) % 360];
const PAGES = [{ w: 402, h: 700, top: 56, bottom: 495 }, { w: 390, h: 844, top: 56, bottom: 590 }, { w: 375, h: 667, top: 56, bottom: 465 }], all = g => { let r; do r = g.next(); while (!r.done); return r.value; };

test('WHO IS LEFT OUT: every country of the map the game does not have stands in exactly one continent\'s list (or nowhere at all), and nobody the game has does', () => {
  const game = new Set(LANDS.flatMap(id => landOf(id).all.map(s => s.name))), seen = new Map(); for (const id of [...LANDS, null]) for (const c of (id ? LEFT[id] : NOWHERE).split(' ')) { assert.ok(maps.countries[c], `${c} is on the map`); assert.ok(!seen.has(c), `${c} twice`); seen.set(c, id); assert.ok(!game.has(maps.countries[c][1]), `${maps.countries[c][1]} is in the game`); }
  const missing = Object.entries(maps.countries).filter(([c, q]) => !game.has(q[1]) && !seen.has(c)).map(([c, q]) => `${c} ${q[1]}`); assert.deepEqual(missing, []);
  for (const id of LANDS) { const s = leftOut(id, world); assert.equal(s.size, LEFT[id].split(' ').length); assert.ok(!s.has(0)); }
  assert.ok(leftOut('africa', world).has(byName.get('South Africa').id));
});

test('THE WAY to the next country: both stand on the page at its widest point, at least 40 degrees of the globe are seen (Europe 24), never more than the whole continent; it begins and ends where it should', () => {
  for (const V of PAGES) for (const id of LANDS) for (let run = 0; run < 3; run++) {
    const order = newStudy(id, rng(`way ${id} ${run}`)).left; for (let i = 0; i + 1 < order.length; i++) {
      const a = head(order[i]), b = head(order[i + 1]), from = stopPose(a, V), to = askPose(b, V), rest = restPose(id, V), up = midPose(id, V, a, b, Math.max(from.dist, to.dist) * 1.04), what = `${id} ${V.w}x${V.h} ${order[i]} > ${order[i + 1]}`;
      assert.ok(up.dist <= rest.dist + 1e-9, `${what}: farther than the continent`); assert.ok(up.dist >= rest.dist - 1e-9 || wideOf(up, V) >= LEAST[id], `${what}: only ${wideOf(up, V).toFixed(0)} degrees`);
      if (up.dist < rest.dist - 1e-9) for (const m of [a, b]) assert.ok(onPage(m, up, V), `${what}: not on the page`);
      const T = wayTrip(from, up, to), near = (p, q, t) => assert.ok(Math.abs(p.dist - q.dist) < 1e-6 && between(dirOf(p.lon, p.lat), dirOf(q.lon, q.lat)) < 1e-6, `${what}: ${t}`); near({ ...T.spin(0) }, from, 'begins'); near({ ...T.spin(1) }, up, 'out'); near({ ...T.drop(0) }, up, 'the two parts meet'); near({ ...T.drop(1) }, to, 'ends');
    }
  }
  for (const id of LANDS) assert.ok(wideOf(restPose(id, PAGES[0]), PAGES[0]) >= LEAST[id], `${id}: the whole continent is as wide as that`);
  assert.ok(FRAME.europe.stay); assert.deepEqual(Object.values(WAY.near), [600, 0, 1020]);
});

test('THE LETTERS on a won country read in all six looks and both halves (4.5 : 1); three looks paint the answer\'s own colour, darker, three mix it with the land; a capital\'s question sets all of them back to a fifth', () => {
  for (const l of LOOKS) for (const half of ['a', 'b']) { const c = wonOf(l, half), t = lettersOn(c), v = [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16) / 255); assert.ok(contrast(v, c) >= 4.5, `${l.id}: ${contrast(v, c).toFixed(2)}`); }
  assert.ok(readFileSync(at('js/games/borderline/glsl.js'), 'utf8').includes('mix(ground, uHot * uWon.y, uWon.x)'), 'glsl.js draws what this file says');
  const hex = id => `#${wonOf(LOOKS.find(l => l.id === id)).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`, near = (a, b) => [1, 3, 5].forEach(i => assert.ok(Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) <= 2, `${a} is not ${b}`));
  near(hex('hologram'), '#8bb21d'); near(hex('candy'), '#b2a92b'); near(hex('aurora'), '#b2377b'); for (const l of LOOKS) { const own = ['hologram', 'candy', 'aurora'].includes(l.id); assert.deepEqual(wonBy(l), own ? [1, 0.7] : [WON, 1], l.id); const [k, by] = wonBy(l, 1); assert.ok(Math.abs(k - LOW) < 1e-9 && by === 1 && LOW === 0.2, l.id); }
});

test('THE NAMES of the whole continent: 12 pt or more, every one whole on its own land, none over another; a finger finds the nearest middle, else the land, else nothing', () => {
  const wide = (t, px) => t.length * px * 0.44, sizes = new Set(SIZES); assert.ok(Math.min(...SIZES) >= 12); const many = {};
  for (const id of LANDS) for (const V of PAGES) for (const end of [false, true]) {
    const view = end ? footed(V) : V, p = end ? donePose(id, view) : restPose(id, view), G = all(gridOf(p, view, who)), e = eyeOf(p); let n = 0; const mids = [];
    for (const s of landOf(id).all) {
      const c = byName.get(s.name), m = spot(dirOf(c.lon * D, c.lat * D), e, p, view.w, view.h); if (m) mids.push({ id: c.id, x: m[0], y: m[1] }); const N = nameOn(G, c.id, s.name, wide, m); if (!N) continue; n++; assert.ok(sizes.has(N.px)); assert.equal(N.lines.join(' '), s.name);
      const w = Math.max(...N.lines.map(t => wide(t, N.px))) / 2, h = (N.px * 0.86 + (N.lines.length - 1) * N.px * 1.02) / 2; for (const [x, y] of [[-w, -h], [w, -h], [-w, h], [w, h], [0, 0]]) assert.equal(G.id[Math.floor((N.y + y - G.y0) / CELL) * G.w + Math.floor((N.x + x) / CELL)], c.id, `${s.name}: off its land`);
    }
    if (V === PAGES[0]) many[`${id}${end ? ' end' : ''}`] = n;
    const m = mids[0]; assert.equal(tapped(G, mids, m.x, m.y), m.id); assert.equal(tapped(G, [], 2, view.top + 1) || 0, G.id[0]); assert.equal(tapped(G, [{ id: 7, x: 100, y: 100 }], 100 + REACH, 100), 7); assert.notEqual(tapped({ ...G, id: G.id.map(() => 0) }, [{ id: 7, x: 100, y: 100 }], 100 + REACH + 1, 100), 7);
  }
  for (const [k, v] of Object.entries(many)) assert.ok(v >= 4, `${k}: ${v} names`); console.log('names at 402 x 700:', JSON.stringify(many));
});
