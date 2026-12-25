// BORDERLINE — THE LOOKS, THE CASINO SPIN, THE CLEAR MISS (docs/borderline.md): every look is whole, no colour is written anywhere but in look.js, every text reads in both halves, one look a
// day; the spin's lights: how many, how often, how they slow down, that they never give the answer away; what is solid and what is hollow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LOOKS, ORDER, FIELDS, SURF, SKY, HOLOGRAM, lookBy, lookOfDay, rgb, cssOf, paint } from '../js/games/borderline/look.js';
import { spinPlan, level, gaps, crowd, richOf, FULL, JUMPS, AGAIN, SEEN } from '../js/games/borderline/casino.js';
import { COUNTRIES } from '../js/games/borderline/countries.js';
import { deal } from '../js/games/borderline/questions.js';
import { LONG, EACH } from '../js/games/borderline/stop.js';
import { trip, spacePose, stopPose, eyeOf, spot, dirOf, OPEN_SEA, RUSH } from '../js/games/borderline/camera.js';
import { stopOf } from '../js/games/borderline/maps.js';
import { SEAM, FROM, DRAWS, RUNS, AGAIN as EVERY, way, heightAt, titleMarkup } from '../js/games/borderline/title.js';

const at = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(at(p), 'utf8'), J = 'js/games/borderline/', code = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const HALVES = LOOKS.flatMap(l => [[`${l.id} country`, l.a, l], [`${l.id} capital`, l.b, l]]);

// ---- colour, measured
const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]), ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const solid = v => { if (Array.isArray(v)) return v; if (v[0] === '#') return rgb(v); const m = v.match(/[\d.]+/g).map(Number); return [m[0] / 255, m[1] / 255, m[2] / 255]; }, seeThrough = (v, under) => { const m = /^rgba/.test(v) ? Number(v.match(/[\d.]+/g)[3]) : 1, c = solid(v); return c.map((x, i) => x * m + under[i] * (1 - m)); };
const lab = c => { const [r, g, b] = c.map(lin), f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), X = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), Y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; }, far = (a, b) => Math.hypot(...lab(solid(a)).map((v, i) => v - lab(solid(b))[i]));

test('EVERY LOOK IS WHOLE: six of them, each with its own land and its own sky, every field filled in both halves; frozen', () => {
  assert.deepEqual(LOOKS.map(l => l.id), ['hologram', 'aurora', 'candy', 'blackout', 'sunrise', 'ice']); assert.equal(new Set(LOOKS.map(l => l.surf)).size, 6); assert.equal(new Set(LOOKS.map(l => l.sky)).size, 6);
  for (const l of LOOKS) {
    assert.ok(SURF.includes(l.surf) && SKY.includes(l.sky) && l.name && Object.isFrozen(l) && Object.isFrozen(l.a) && Object.isFrozen(l.b), l.id); assert.equal(l.casino.length, 3);
    for (const h of [l.a, l.b]) { for (const k of [...FIELDS.PIC, ...FIELDS.PAGE]) assert.ok(h[k] != null, `${l.id} ${k}`); for (const v of Object.values(paint(h))) assert.ok(v.length === 3 && v.every(Number.isFinite)); }
    for (const k of FIELDS.TITLE) assert.match(l.title[k], /^#[0-9a-f]{6}$/, `${l.id} ${k}`); for (const v of Object.values(cssOf(l))) assert.doesNotMatch(v, /undefined|NaN/);
  }
  assert.deepEqual(LOOKS.filter(l => l.a.paper).map(l => l.id), ['sunrise', 'ice'], 'two bright ones'); assert.equal(lookBy('nope'), null); assert.equal(lookBy('ice').name, 'ICE');
});
test('NO STRAY COLOURS: not in the page\'s css, not in the shaders, not in the scripts, not in the lab — look.js alone', () => {
  const css = code(read('css/borderline.css')); assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|(?<![-.\w'])(white|black|red|gold|cyan|magenta|lime|yellow|orange|pink|purple|blue|green|gr[ae]y)\b(?!-)/i);
  for (const f of [...readdirSync(at(J)), ...readdirSync(at(`${J}match`)).map(f => `match/${f}`)].filter(f => f.endsWith('.js') && f !== 'look.js')) { const s = code(read(J + f)); assert.doesNotMatch(s, /#[0-9a-fA-F]{6}\b|['"`(\s]#[0-9a-fA-F]{3}['"`;\s]|\brgba?\(|\bhsla?\(/, f); }
  for (const f of ['glsl.js', 'glsl-flat.js']) for (const m of code(read(J + f)).matchAll(/vec3\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/g)) assert.ok(m[1] === m[2] && m[2] === m[3] || /^0\.299|^0\.2126/.test(m[1]), `${f}: ${m[0]} is a colour of its own`);
  const used = new Set([...css.matchAll(/var\((--bl-[a-z0-9-]+)/g)].map(m => m[1])), given = new Set([...Object.keys(cssOf(HOLOGRAM)), ...[...`${css} ${[...readdirSync(at(J)), ...readdirSync(at(`${J}match`)).map(f => `match/${f}`)].filter(f => f.endsWith('.js')).map(f => read(J + f)).join(' ')}`.matchAll(/(--bl-[a-z0-9-]+)['"]?\s*[:,]/g)].map(m => m[1])]); for (const v of used) assert.ok(given.has(v), `${v} is used, nobody sets it`);
});
test('THE TITLE\'S LINE (FIX 2): the look\'s own colour, never white, and it reads on its casing, the casing on both words; the spark is white on a dark look and coloured on a bright one', () => {
  for (const l of LOOKS) {
    const t = l.title, ink = solid(l.a.ink), word = (a, b) => Math.max(ratio(ink, rgb(t[a])), ratio(ink, rgb(t[b]))); assert.notEqual(t.line, '#ffffff', l.id); assert.ok(ratio(rgb(t.line), ink) >= 3, `${l.id}: the line on its casing ${ratio(rgb(t.line), ink).toFixed(2)}`); assert.ok(word('up1', 'up2') >= 3 && word('low1', 'low2') >= 3, `${l.id}: the casing between the words`);
    if (l.a.paper) { assert.equal(t.head, l.a.crest, `${l.id}: a white spark would vanish`); assert.equal(t.trail, l.a.crest); } else assert.equal(t.head, '#ffffff'); assert.equal(t.core, '#ffffff'); assert.equal(cssOf(l)['--bl-t-bloom'], l.a.paper ? '0.5' : '1');
  }
});
test('THE SPARK runs along the border itself: its keyframes are the border\'s own points, left to right, even in x; transform + opacity only; 1.1 s once, then 1.2 s of every 4', () => {
  const p = way(), own = [...SEAM.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[1], +m[2]]); assert.equal(p.length, own.length); p.forEach((q, i) => { assert.ok(!i || q[0] > p[i - 1][0], 'one height for every x'); assert.ok(Math.abs(q[0] - own[i][0]) <= 1 && q[1] === own[i][1], `point ${i} stays where it is`); });
  assert.deepEqual([FROM, DRAWS, RUNS, EVERY], [250, 1100, 1200, 4000]); const html = titleMarkup(), style = /<style>(.*)<\/style>/.exec(html)[1]; assert.doesNotMatch(style.replace(/@keyframes [\w-]+/g, '').replace(/(transform|opacity|translateX?|rotate|deg)/g, ''), /[a-z]/, 'transform and opacity, nothing else');
  for (const m of style.matchAll(/([\d.]+)%(?:,100%)?\{/g)) assert.ok(+m[1] >= 0 && +m[1] <= 100, m[0]); for (const [name, part] of [[1, 1], [2, 0.3]]) { const f = new RegExp(`@keyframes bl-t-head${name}\\{(.*?\\})\\}`).exec(style)[1], steps = [...f.matchAll(/([\d.]+)%\{transform:translate\((-?[\d.]+)%,(-?[\d.]+)%\)/g)].map(m => [+m[1] / 100 / part, +m[2] / 100 * 36 - 22, +m[3] / 100 * 36]); assert.ok(steps.length >= own.length); for (const [u, x, y] of steps) { assert.ok(Math.abs(x - (-22 + 374 * u)) < 0.05, 'even in x'); assert.ok(Math.abs(y - heightAt(x)) < 0.05, 'on the line'); } }
  const css = read('css/borderline.css'); for (const m of css.matchAll(/@keyframes bl-t-[^{]+\{(.*)\}/g)) assert.doesNotMatch(m[1], /filter|dash|shadow|left|width/); assert.doesNotMatch(css.split('\n').filter(l => /\.bl-t-/.test(l)).join('\n'), /filter:|stroke-dash/);
});
test('IT READS, in both halves of every look: 4.5 to 1 for small text, 3 to 1 for big', () => {
  for (const [n, h, l] of HALVES) {
    const T = [], want = (what, a, on, k) => { const r = ratio(solid(a), on); if (r < k) T.push(`${n}: ${what} ${r.toFixed(2)} < ${k}`); }, back = solid(h.sky);
    for (const [b, s] of [['btn1', 'answer'], ['btn2', 'answer']]) want(`text on ${s} (${b})`, h.text, solid(h[b]), 4.5);
    want('ink on the answer\'s colour', h.hotInk, solid(h.hot), 4.5); want('answer-coloured text', h.hotText, h.paper ? solid(h.ink) : back, h.paper ? 3 : 4.5);
    want('a name on its own edge', h.tag, solid(h.tagEdge), 4.5); want('a neighbour\'s name on its edge', h.near, solid(h.nearEdge), 4.5); want('the score\'s words on the page\'s shade', h.text, seeThrough(h.shade2, back), 4.5);
    for (const b of ['name1', 'name2', 'cur1', 'cur2', 'plate']) want(`text on ${b}`, h.text, seeThrough(h[b], back), 4.5);
    want('the big name on the answer\'s country', h.tagOn, h.tagPlate === 'transparent' && ratio(solid(h.tagOn), solid(h.hot)) < 3 ? solid(h.tagOnEdge) : solid(h.tagPlate === 'transparent' ? h.hot : h.tagPlate), 3);
    assert.deepEqual(T, []); void l;
  }
  for (const l of LOOKS) { assert.ok(ratio(rgb(l.title.up1), rgb(l.a.sky)) >= 3 || ratio(rgb(l.title.up2), rgb(l.a.sky)) >= 4.5, `${l.id}: BORDER`); assert.ok(ratio(rgb(l.title.low2), rgb(l.a.sky)) >= 2.5 || ratio(rgb(l.title.low1), rgb(l.a.sky)) >= 3, `${l.id}: LINE ${ratio(rgb(l.title.low2), rgb(l.a.sky))}`); }
});
test('THE ANSWER\'S COLOUR JUMPS OUT of both halves — far from the land, the sea, the borders, the wrong pick and every light of the spin; the looks are far from each other', () => {
  // (BLACKOUT is black and white by its own brief: its borders are thin and grey, the answer is the one thing that is FULL)
  for (const [n, h] of HALVES) for (const k of ['land', 'sea', 'line', 'dots']) if (!(n === 'blackout country' && k === 'line')) assert.ok(far(h.hot, h[k]) > 38, `${n}: hot / ${k} ${far(h.hot, h[k]).toFixed(0)}`);
  for (const l of LOOKS) { for (const c of l.casino) assert.ok(far(c, l.a.hot) > 38, `${l.id}: ${c}`); for (const c of l.casino) assert.ok(far(c, l.a.land) > 20, `${l.id}: ${c} is seen on its land (${far(c, l.a.land).toFixed(0)})`); assert.ok(far(l.a.line, l.b.line) > 45 || far(l.a.sea, l.b.sea) > 45, `${l.id}: the wave changes the world`); }
  for (const a of LOOKS) for (const b of LOOKS) if (a !== b) assert.ok(Math.max(...['line', 'land', 'edge', 'air', 'sky'].map(k => far(a.a[k], b.a[k]))) > 45, `${a.id} / ${b.id}`);
});
test("ONE LOOK A DAY, counted in the game's own playing days: twelve of them in a row, every other day, show all six looks twice, no two neighbours the same; both ways of writing a day; a strange word = HOLOGRAM", () => {
  assert.deepEqual([...ORDER].sort(), LOOKS.map(l => l.id).sort()); const key = i => new Date(Date.UTC(2026, 11, 28) + i * 864e5).toISOString().slice(0, 10), dk = i => `d${key(i).replaceAll('-', '')}`;
  for (let from = 0; from < 400; from++) { const seq = Array.from({ length: 12 }, (_, i) => lookOfDay(dk(from + i * 2)).id); for (const id of ORDER) assert.equal(seq.filter(x => x === id).length, 2, `${dk(from)}: ${seq}`); seq.forEach((x, i) => assert.notEqual(x, seq[i + 1])); assert.equal(lookOfDay(dk(from)), lookOfDay(key(from))); }
  assert.deepEqual([0, 2, 4, 6, 8, 10].map(i => lookOfDay(dk(i)).id), ORDER); assert.equal(lookOfDay('d20261228'), HOLOGRAM); for (const x of ['', null, undefined, 'today', '2026-1-1', 'd2026123', 20261230.5]) assert.equal(lookOfDay(x), HOLOGRAM);
});

// ---- THE CASINO SPIN, with the real countries and the real trips
const maps = JSON.parse(read('assets/borderline/maps.json')), grid = new Float64Array(256); maps.grid.forEach((row, y) => { for (let i = 0; i < row.length; i += 2) grid[row[i + 1]] += row[i] * Math.cos((89.5 - y) * Math.PI / 180); });
const places = Object.values(maps.countries).map(([id, name, lat, lon]) => ({ id, name, v: dirOf(lon * Math.PI / 180, lat * Math.PI / 180), area: grid[id] })).filter(p => p.area > 0.4), idOf = n => places.find(p => p.name === n)?.id;
const V = { w: 390, h: 844, top: 74, bottom: 560 }, space = spacePose(390, 844, 0.3, 0.2), head = key => { const b = readFileSync(at(`assets/borderline/c/${key}.bin`)); return stopOf(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).head; };
const RICH = richOf(places, 1 + space.dist);
const PLANS = ['a', 'b', 'c', 'd'].flatMap(seed => { let from = space; return deal(seed, { part: 'world' }).stops.map((s, i) => { const kind = i === 0 ? 'first' : i === 4 ? 'last' : 'hop', m = head(s.key), to = stopPose(m, V), T = trip(from, to, { kind, space, rich: RICH }), ms = LONG.spin[kind]; from = to;
  const seen = t => { const p = { ...T.spin(Math.min(1, t / ms)) }, e = eyeOf(p); return v => { if (v[0] * e.C[0] + v[1] * e.C[1] + v[2] * e.C[2] < 1.05) return false; const q = spot(v, e, p, V.w, V.h); return !!q && q[0] > 0 && q[0] < V.w && q[1] > 0 && q[1] < V.h; }; }, q = { ms, kind, places, goal: m.id, choices: s.asks[0].choices.map(idOf), seen, seed: `${seed} ${i}` };
  return { ...q, name: s.key, ...spinPlan(q), again: () => spinPlan(q) }; }); });
const litAt = (p, t, over = 0.35) => { const see = p.seen(t); return p.lights.filter(l => level(l, t) > over && see(places.find(q => q.id === l.id).v)); };      // (what the player sees)
test('ITS TIMES: 3.5 s, 1.9 s, 2.8 s; the last 4 to 6 jumps go one by one, each gap longer than the one before, the doubt the longest', () => {
  assert.deepEqual({ ...LONG.spin }, { first: 3500, hop: 1900, last: 2800 }); assert.deepEqual([JUMPS.first.n, JUMPS.hop.n, JUMPS.last.n], [6, 4, 5]);
  for (const p of PLANS) { const J = JUMPS[p.kind], L = p.lights.slice(-J.n); assert.equal(p.path.length, J.n, p.name); assert.equal(p.alone, p.ms - J.ms); assert.deepEqual(L.map(l => l.id), p.path); assert.equal(new Set(p.path).size, J.n); const g = L.map((l, i) => (i + 1 < L.length ? L[i + 1].at : p.ms) - l.at); for (let i = 1; i < g.length; i++) assert.ok(g[i] > g[i - 1] * 1.2, `${p.name} ${g}`); assert.ok(g.at(-1) > 340, 'one clear beat of doubt'); assert.ok(g[0] > 85); }
  const x = gaps(5, 1000); assert.equal(x[0], 0); assert.ok(x.every((v, i) => !i || v > x[i - 1]) && x.at(-1) < 1000); assert.ok(crowd(0) === crowd(0.5) && crowd(1) < 2.01 && crowd(0.8) < crowd(0.7));
});
test('MANY AT ONCE: 12 clearly lit at least, usually 15 to 25, all through the storm; big and small, in three colours; then fewer and fewer; the same seed = the same lights', () => {
  const clear = (p, t) => { const see = p.seen(t); return p.lights.filter(l => level(l, t) > 0.6 * l.peak && see(places.find(q => q.id === l.id).v)).length; }, all = [];
  for (const p of PLANS) {
    const n = []; for (let t = p.kind === 'first' ? 100 : 300; t <= p.alone * FULL; t += 50) n.push(clear(p, t)); all.push(...n); assert.ok(Math.min(...n) >= 12 && Math.max(...n) <= 32, `${p.name}: ${n}`);
    assert.ok(litAt(p, p.alone - 5).length <= 8, `${p.name}: ${litAt(p, p.alone - 5).length} left`); assert.equal(new Set(p.lights.map(l => l.c)).size, 3); const A = p.lights.map(l => places.find(q => q.id === l.id).area); assert.ok(A.filter(a => a < 12).length >= 5 && Math.max(...A) > 80, p.name); assert.deepEqual(p.again().lights, p.lights);
  }
  all.sort((a, b) => a - b); assert.ok(all[all.length * 0.1 | 0] >= 15 && all[all.length >> 1] >= 18 && all[all.length * 0.9 | 0] <= 27, `${all}`); assert.equal(new Set(PLANS.map(p => JSON.stringify(p.lights.slice(0, 6).map(l => l.id)))).size, PLANS.length);
});
test('SAFE: every light fades in and out, no country more than 3 times a second, never many in one frame, never more than 45 % of the land on the page, no flashing red', () => {
  for (const p of PLANS) {
    const by = new Map(), at_ = new Map(); for (const l of p.lights) { if (by.has(l.id)) assert.ok(l.at - by.get(l.id) >= 334, `${p.name}: ${l.id} again after ${l.at - by.get(l.id)}`); by.set(l.id, l.at); at_.set(l.at, (at_.get(l.at) || 0) + 1); assert.ok(level(l, l.at) === 0 && level(l, l.end) === 0 && level(l, l.at + 16) < 0.25 && level(l, l.end - 16) < 0.25); }
    for (const [t, n] of at_) assert.ok(n <= (t < 30 ? 4 : t < 80 ? 3 : 2), `${p.name}: ${n} begin at ${t}`);
    for (let t = 0; t < p.ms; t += 40) { const on = litAt(p, t, 0.5), see = p.seen(t), all = places.filter(q => see(q.v)).reduce((s, q) => s + q.area, 0), lit = on.reduce((s, l) => s + places.find(q => q.id === l.id).area, 0); if (all > 3000) assert.ok(lit / all < 0.45, `${p.name} at ${t}: ${(lit / all).toFixed(2)}`); }
  }
  assert.ok(1000 / AGAIN < 3);
  for (const l of LOOKS) for (const [i, k] of l.casino.entries()) { const [r, g, b] = rgb(k), hi = Math.max(r, g, b), lo = Math.min(r, g, b); assert.ok((hi - lo) / hi > 0.7, `${l.id}: ${k} is strong`); assert.ok(!(r === hi && r > 0.6 && Math.max(g, b) < r * 0.36), `${l.id}: ${k} is a red`); for (const o of l.casino.slice(i + 1)) assert.ok(far(k, o) > 45, `${l.id}: ${k} / ${o} ${far(k, o).toFixed(0)}`); }
});
test('IT NEVER GIVES THE ANSWER AWAY: the real one is not among the jumps, nor lit as they go; half of them at least are no answer at all; the doubt is close by; every jump is seen', () => {
  for (const p of PLANS) { assert.ok(!p.path.includes(p.goal), p.name); assert.ok(p.path.filter(id => !p.choices.includes(id)).length * 2 >= p.path.length, p.name); assert.ok(!p.lights.some(l => l.id === p.goal && l.end > p.alone - 200), `${p.name}: lit too early`); const see = p.seen(p.ms); for (const id of p.path) { const q = places.find(x => x.id === id); assert.ok(q.area >= SEEN && see(q.v), `${p.name}: ${q.name}`); } }
});
test('THE TICKS follow the lights: each one is a light\'s own start, at most 15 a second; every jump has one', () => {
  for (const p of PLANS) { for (const [i, t] of p.ticks.entries()) { assert.ok(p.lights.some(l => l.at === t)); if (i) assert.ok(t - p.ticks[i - 1] >= 1000 / 15, `${p.name} ${t - p.ticks[i - 1]}`); } for (const l of p.lights.slice(-p.path.length)) assert.ok(p.ticks.includes(l.at), `${p.name}: a silent jump`); }
});
test('BETWEEN THE FIVE STATES the light hops the same way: 8 lights, then 5; at most 15 ticks a second, slower and slower, no state more than 3 times a second; 0.3 s longer than it was', () => {
  assert.deepEqual(LONG.hop, { first: 1500, then: 800 }); assert.match(read(`${J}america.js`), /n = r\.j \? 5 : 8;/); assert.match(read(`${J}america.js`), /gaps\(n - 1, ms \* 0\.73, 1\.2, 1\.2\), ms \* 0\.73\]/);
  for (const [n, ms] of [[8, 1500], [5, 800]]) { const at_ = [...gaps(n - 1, ms * 0.73, 1.2, 1.2), ms * 0.73], g = at_.slice(1).map((v, i) => v - at_[i]); assert.ok(g[0] >= 1000 / 15 && g.every((v, i) => !i || v > g[i - 1]) && ms - at_.at(-1) > 200, `${g}`); for (let i = 0; i + 4 < at_.length; i++) assert.ok(at_[i + 4] - at_[i] > 334); }
});
test("THE GLOBE KEEPS LAND IN VIEW: the open sea is crossed in a third of a second at most, wherever it starts and ends (0.42 s when the player flicks it out over the ocean); never too fast to see, never idle, a flick's own way kept; almost still in the last jumps", () => {
  for (const kind of ['first', 'last']) for (const way of kind === 'first' ? [0, 1, -1] : [0]) for (let i = 0; i < 40; i++) {
    const a = { ...space, lon: i * 0.26 }, b = stopPose(head(COUNTRIES[(i * 7) % COUNTRIES.length].key), V), T = trip(a, b, { kind, space, way, rich: RICH }), ms = LONG.spin[kind], home = RICH(b.lon, b.lat) < OPEN_SEA, out = RICH(a.lon, a.lat) < OPEN_SEA; let all = 0, most = 0, last = null, late = 0, sea = 0;
    for (let t = 0; t <= ms; t += 1000 / 60) { const o = T.spin(t / ms), q = [o.lon, o.lat]; if (last) { const d = Math.hypot((q[0] - last[0]) * Math.cos(q[1]), q[1] - last[1]); all += d; most = Math.max(most, d); if (t > ms - 500) late += d; } last = q; if (RICH(...q) < OPEN_SEA && !(home && t > ms / 2) && !(out && t < ms * 0.2)) sea += 1000 / 60; }
    const id = `${kind} ${way} ${i}`; assert.ok(sea <= (way ? 420 : RUSH + 17), `${id}: ${sea} ms of open sea`); assert.ok(all > 1.35 && all < 7.6, `${id}: turns ${all}`); assert.ok(most < 0.09, `${id}: ${most} a frame`); assert.ok(late < 0.2, `${id}: ${late}`); if (way) assert.equal(T.sign, way);
  }
});
test('THE CLEAR MISS: the true one stands filled with its name, the wrong pick is an outline (dashes) with its name after one flash; a missed state keeps 2 s; the answer\'s name covers at most 15 % of its country', () => {
  assert.equal(EACH.miss, 2000); assert.match(read(`${J}names.js`), /COVERS = 0\.15\b/); const css = read('css/borderline.css'); assert.match(css, /\.bl-choice\.is-miss \{ border: 2\.5px dashed/); const st = code(read(`${J}stage.js`)); assert.match(st, /HERE = 400/); assert.match(st, /'your pick'/); for (const l of LOOKS) for (const h of [l.a, l.b]) assert.ok(far(h.hollow, h.land) > 30, `${l.id}: an outline is seen on the land`);
});
