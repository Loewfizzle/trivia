// BORDERLINE — THE GLOBE AND A CONTINENT (js/games/borderline/continent.js; docs/borderline.md "A CONTINENT ON THE GLOBE"): PURE, with the real countries, the real maps and the real trips. The whole continent on the page, the way
// out and in, the lights and their limits. The whole world, the full game and the daily read none of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLACE, FRAME, ONLY, BEGIN, HOPS, PAGE, SPREAD, FAINT, restPose, landTrip, landLights, landFor, needsRing, faint, swayAt, SWAY, heavy } from '../js/games/borderline/continent.js';
import { inEurope, LIST, landOf, dealChoice, timesOf } from '../js/games/borderline/choices.js';
import { LONG, SKIP_AFTER, createRun, start, step, hurry, answer } from '../js/games/borderline/stop.js';
import { spinPlan, level, richOf, AGAIN, BIG } from '../js/games/borderline/casino.js';
import { WIDE, spacePose, askPose, stopPose, eyeOf, spot, dirOf } from '../js/games/borderline/camera.js';
import { stopOf } from '../js/games/borderline/maps.js';

const at = f => new URL(`../${f}`, import.meta.url), heads = new Map(), head = key => { if (!heads.has(key)) { const b = readFileSync(at(`assets/borderline/c/${key}.bin`)); heads.set(key, stopOf(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).head); } return heads.get(key); };
const maps = JSON.parse(readFileSync(at('assets/borderline/maps.json'), 'utf8')), grid = new Float64Array(256); maps.grid.forEach((row, y) => { for (let i = 0; i < row.length; i += 2) grid[row[i + 1]] += row[i] * Math.cos((89.5 - y) * Math.PI / 180); });
const all = Object.values(maps.countries).map(([id, name, lat, lon]) => ({ id, name, lat, lon, v: dirOf(lon * Math.PI / 180, lat * Math.PI / 180), area: grid[id] })), places = all.filter(p => p.area > 0.4), byId = new Map(places.map(p => [p.id, p])), world = { country: n => all.find(p => p.name === n) || null };
const PAGES = [{ w: 402, h: 700, top: 56, bottom: 495 }, { w: 390, h: 844, top: 56, bottom: 590 }, { w: 375, h: 667, top: 56, bottom: 465 }, { w: 430, h: 932, top: 56, bottom: 660 }], LANDS = Object.keys(PLACE), on = (p, V, c) => spot(c, eyeOf(p), p, V.w, V.h);

test('THE WHOLE CONTINENT stands between the header and the question on every phone; where the light lands is clear of the rim; Europe is never pulled east for Russia', () => {
  assert.deepEqual(LANDS.sort(), LIST.filter(c => c.kind === 'land').map(c => c.id).sort());
  for (const V of PAGES) for (const id of LANDS) {
    const base = restPose(id, V), space = spacePose(V.w, V.h, 0, 0), off = []; assert.ok(base.dist < space.dist, `${id}: closer than the whole globe`);
    for (const c of landOf(id).all) {
      const m = head(c.key), p = restPose(id, V, m.c, m.r), s = on(p, V, m.c), rim = Math.min(s[0], V.w - s[0], s[1] - V.top, V.bottom - s[1]); assert.equal(p.dist, base.dist);
      if (c.key === 'russia') { assert.deepEqual(p, base); continue; } assert.ok(rim >= FRAME[id].edge, `${V.w}x${V.h} ${c.key}: ${rim.toFixed(0)} pt from the rim`);
      const b = on(base, V, m.c); if (Math.min(b[0], V.w - b[0], b[1] - V.top, V.bottom - b[1]) < 4) off.push(c.key);
    }
    assert.ok(off.every(k => ['newzealand', 'papuanewguinea', 'australia', 'fiji', 'mauritius', 'russia'].includes(k)), `${V.w}x${V.h} ${id}: not on the page of the whole continent: ${off}`);
  }
});

/** a round's five trips, one after the other, as the stage makes them */
function round(id, seed, V) {
  const c = LIST.find(x => x.id === id), D = dealChoice(seed, c), L = landFor(id, world), T = timesOf(c), space = spacePose(V.w, V.h, PLACE[id].lon * Math.PI / 180, 0.2), rich = richOf(places, 1 + space.dist); let from = space;
  return D.stops.map((s, i) => {
    const kind = i === 0 ? 'first' : i === 4 ? 'last' : 'hop', m = head(s.key), to = askPose(m, V, { space, km: inEurope(s.key) ? WIDE.europe : WIDE.far }), rest = restPose(id, V, m.c, m.r), ms = T.spin[kind], trip = landTrip(from, rest, to, { id, kind, ms, space, rich }); const start = from; from = stopPose(m, V);
    const pages = new Map(), seen = t => { const k = Math.round(Math.min(ms, t) / 20) * 20; if (!pages.has(k)) { const p = { ...trip.spin(k / ms) }, e = eyeOf(p), set = new Set(places.filter(q => { if (q.v[0] * e.C[0] + q.v[1] * e.C[1] + q.v[2] * e.C[2] < 1.05) return false; const x = spot(q.v, e, p, V.w, V.h); return x && x[0] > 0 && x[0] < V.w && x[1] > 0 && x[1] < V.h; }).map(q => q.v)); pages.set(k, v => set.has(v)); } return pages.get(k); };
    const own = landLights({ ids: L.ids, size: L.ids.size, rest, space, kind, trip_: trip, ms, view: V }), q = { ms, kind, places, goal: m.id, choices: s.asks[0].choices.map(n => world.country(n).id), seen, seed: `${seed} ${i}`, ...own };
    return { name: `${id} ${s.key}`, id, kind, ms, trip, rest, to, start, L, own, seen, goal: m.id, ...spinPlan(q) };
  });
}
const V = PAGES[0], ROUNDS = LANDS.flatMap(id => ['a', 'b', 'c'].flatMap(seed => round(id, seed, V)));

test('THE RING stands round what is hard to find on the whole continent: the small ones and the long thin ones, never a big one', () => {
  const V = PAGES[2], rung = LANDS.flatMap(id => landOf(id).all.filter(c => { const m = head(c.key); return needsRing(m.r, all.find(p => p.id === m.id).area, restPose(id, V, m.c, m.r), V.h); }).map(c => c.key));
  for (const k of ['panama', 'cuba', 'gambia', 'qatar', 'montenegro', 'belize']) assert.ok(rung.includes(k), k); for (const k of ['italy', 'chile', 'vietnam', 'kenya', 'japan', 'norway']) assert.ok(!rung.includes(k), k); assert.ok(rung.length < 45, `${rung.length}`);
});
test('ITS TIMES: out by 0.7 s (Asia + Oceania: over by 1.5 s), lights 0.4 to 1.7 s, the landing to 2.2 s, in by 3.72 s, the clock at 4.1 s; the first one takes the big spin\'s time', () => {
  for (const id of LANDS) { const T = timesOf(LIST.find(c => c.id === id)); assert.equal(T.spin.first, LONG.spin.first); for (const k of ['hop', 'last']) { assert.equal(T.spin[k], 1700); assert.equal(T.spin[k] + T.look[k], 2200); assert.equal(T.spin[k] + T.look[k] + T.drop[k], 3720); assert.equal(T.spin[k] + T.look[k] + T.drop[k] + LONG.ask, 4100); } }
  for (const id of ['full', 'world']) assert.equal(timesOf(LIST.find(c => c.id === id)), null); assert.equal(BEGIN, 400); assert.equal(1700 - HOPS.ms, 840); assert.equal(HOPS.n, 4);
});
test('THE WAY is one move: it starts where the camera is, rests in the whole continent before the light lands, ends over the country; no jump, never too fast', () => {
  const near = (a, b, e = 1e-6) => ['dist', 'lat', 'tilt', 'fov', 'sy'].every(k => Math.abs(a[k] - b[k]) < e) && Math.abs(Math.sin((a.lon - b.lon) / 2)) < e;
  for (const r of ROUNDS) {
    assert.ok(near(r.trip.spin(0), r.start), `${r.name}: its first frame`); assert.ok(near({ ...r.trip.spin(1) }, r.rest) && near({ ...r.trip.drop(0) }, r.rest) && near({ ...r.trip.drop(1) }, r.to), r.name);
    const still = r.kind === 'first' ? 3150 : FRAME[r.id].glide; for (const t of [still, (still + r.ms) / 2]) assert.ok(near({ ...r.trip.spin(t / r.ms) }, r.rest, 1e-4), `${r.name}: at rest from ${still}`);
    for (const [f, ms] of [['spin', r.ms], ['drop', 1520]]) { let a = { ...r.trip[f](0) }; for (let t = 1000 / 60; t <= ms; t += 1000 / 60) { const b = { ...r.trip[f](t / ms) }, over = Math.hypot(Math.sin((b.lon - a.lon) / 2) * 2 * Math.cos(b.lat), b.lat - a.lat); assert.ok(over < 0.09 && Math.abs(Math.log(b.dist / a.dist)) < 0.2, `${r.name} ${f} at ${t | 0}: ${over.toFixed(3)}, ${Math.log(b.dist / a.dist).toFixed(3)}`); a = b; } }
  }
});
test('THE LIGHTS: only the continent\'s own countries (in the big spin from 1.7 s on), the last four one by one and slower, the real one stays dark; the same seed = the same lights', () => {
  for (const r of ROUNDS) {
    const first = r.kind === 'first', path = r.lights.slice(-r.path.length); assert.equal(r.path.length, first ? 6 : 4, r.name); assert.ok(!r.path.includes(r.goal)); assert.ok(r.path.every(i => r.L.ids.has(i)), `${r.name}: the jumps stay in it`);
    for (const l of r.lights) { assert.ok(l.at >= (first ? 0 : BEGIN), `${r.name}: a light at ${l.at}`); if (!first || l.at >= ONLY) assert.ok(r.L.ids.has(l.id), `${r.name}: ${byId.get(l.id).name} at ${l.at}`); }
    assert.ok(!r.lights.some(l => l.id === r.goal && l.at > r.ms - 1300), r.name); const g = path.map((l, i) => (i + 1 < path.length ? path[i + 1].at : r.ms) - l.at); for (let i = 1; i < g.length; i++) assert.ok(g[i] > g[i - 1] * 1.2, `${r.name} ${g}`); if (!first) assert.equal(path[0].at, 840);
    assert.ok(r.ticks.every((t, i) => !i || t - r.ticks[i - 1] >= 1000 / 15), 'never more than fifteen ticks a second');
  } const again = round('africa', 'a', V); assert.deepEqual(again.map(r => r.lights), ROUNDS.filter(r => r.id === 'africa').slice(0, 5).map(r => r.lights));
});
test('SAFE, though the continent fills the page: the whole globe\'s limits hold, and never more than a twentieth of the page is meant to shine at once', () => {
  for (const r of ROUNDS) {
    const by = new Map(), at_ = new Map(), begin = r.own.begin; for (const l of r.lights) { if (by.has(l.id)) assert.ok(l.at - by.get(l.id) >= Math.min(AGAIN, 334), `${r.name}: ${l.id} again after ${l.at - by.get(l.id)}`); by.set(l.id, l.at); at_.set(l.at, (at_.get(l.at) || 0) + 1); }
    for (const [t, n] of at_) assert.ok(n <= (t - begin < 30 ? 4 : t - begin < 80 ? 3 : 2), `${r.name}: ${n} begin at ${t}`);
    for (let t = begin; t < r.ms; t += 30) {
      const see = r.seen(t), lit = r.lights.filter(l => level(l, t) > 0.55 && see(byId.get(l.id).v)), sum = lit.reduce((s, l) => s + byId.get(l.id).area, 0), land = places.filter(q => see(q.v)).reduce((s, q) => s + q.area, 0); assert.ok(lit.filter(l => byId.get(l.id).area > r.own.huge).length <= BIG + 1, `${r.name} at ${t}: too many big ones`);
      if (land > 1500 && lit.length > 1) assert.ok(sum / land < 0.4, `${r.name} at ${t}: ${(sum / land).toFixed(2)} of the land`); if (lit.length > 2) assert.ok(sum <= r.own.field(t) * 1.5, `${r.name} at ${t}: ${(sum / r.own.field(t) * PAGE * 100).toFixed(1)} % of the page`);
    }
  }
});
test('SOLO\'s START SCREEN: the continent comes up from its middle out in half a second and stays faintly lit; the globe sways 8 degrees each way', () => {
  for (const id of LANDS) { const L = landFor(id, world); assert.equal(L.ids.size, landOf(id).all.length, id); assert.equal(Math.max(...L.wait.values()), 1); for (const i of L.ids) { assert.equal(faint(L, i, 0), 0); assert.ok(faint(L, i, SPREAD) > 0.95 * FAINT); assert.ok(Math.abs(faint(L, i, 5000) - FAINT) < 1e-9); assert.equal(faint(L, i, 0, true), FAINT); } assert.equal(faint(L, 255, 5000), 0); }
  assert.equal(landFor('full', world), null); assert.equal(landFor('world', world), null); let most = 0; for (let t = 0; t < 30000; t += 50) most = Math.max(most, Math.abs(swayAt(t))); assert.ok(Math.abs(most - SWAY) < 1e-3 && Math.abs(SWAY * 180 / Math.PI - 8) < 1e-9);
});

test('A BIG COUNTRY LANDS SOFTER: the one that covers more than a twentieth of the page: Russia, Canada, the United States, on every phone; nobody else', () => {
  for (const V of PAGES) { const big = []; for (const id of LANDS) for (const c of landOf(id).all) { const m = head(c.key); if (heavy(byId.get(m.id).area, m.c, restPose(id, V, m.c, m.r), V)) big.push(c.key); } assert.ok(big.includes('russia') && big.every(k => ['russia', 'canada', 'unitedstates'].includes(k)), `${big} ${V.w}x${V.h}`); }
});
test('SOLO: a tap once the light has landed goes straight to the question; not while it spins, not in its first moment, never in a match or a run that is judged elsewhere', () => {
  const c = LIST.find(x => x.id === 'africa'), D = dealChoice('tap', c), at_ = (phase, x = {}) => { const r = createRun({ stops: D.stops, times: timesOf(c), ...x }, 0); start(r, 0); let t = 0; while (r.phase !== phase) step(r, t += 10); return [r, t]; };
  { const [r, t] = at_('spin'); assert.equal(hurry(r, t + 900), null); } { const [r, t] = at_('look'); assert.equal(hurry(r, t + SKIP_AFTER - 20), null); assert.equal(hurry(r, t + SKIP_AFTER + 20), 'ask'); assert.equal(r.at, t + SKIP_AFTER + 20); assert.deepEqual([r.i, r.q], [0, 0]); step(r, r.at + LONG.ask); assert.equal(r.phase, 'q'); assert.ok(answer(r, 0, r.at + 9900), 'the whole clock is his'); }
  { const [r, t] = at_('drop'); assert.equal(hurry(r, t), 'ask'); } for (const x of [{ far: true }, { pace: { open: 1e9, ends: 2e9, due: 3e9 } }]) { const r = createRun({ stops: D.stops, ...x }, 0); r.phase = 'drop'; assert.equal(hurry(r, 500), null); }
  for (const p of ['ask', 'q', 'held', 'tell', 'turn', 'home']) { const r = createRun({ stops: D.stops }, 0); r.phase = p; assert.equal(hurry(r, 900), null, p); }
});
