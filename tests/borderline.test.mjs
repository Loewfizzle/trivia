// BORDERLINE (America: borderline-america.test.mjs · the fingers: borderline-finger.test.mjs · the list, the deal, the names: borderline-world.test.mjs · the sound: borderline-sound.test.mjs; docs/borderline.md): the map files read back (every country has its block, a capital inside its own border, four different choices), the steps + the clock, a
// skip at every moment, the camera's frames, and the page as source: hidden, no server, no pill, its size.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { STOPS, GROUPS, deal as dealAll, byKey } from '../js/games/borderline/questions.js';
import { createRun, step, start, answer, skip, askOf, longOf, leftOf, kindOf, limitOf, clockOf, CLOCK, NAME, HOLD, LONG, GAP, SKIP_AFTER } from '../js/games/borderline/stop.js';
import { inEurope } from '../js/games/borderline/choices.js';
import { WIDE, WIDE_WAS, OUT, kmAcross, outlineOn, stopPose, askPose, TINY, spacePose, eyeOf, spot, horizonOf, trip, dirOf, between } from '../js/games/borderline/camera.js';
import { parseBin, stopOf, segments } from '../js/games/borderline/maps.js';

/** the world's stops of a deal */
const deal = (seed, n = 5, country = null) => dealAll(seed, { part: 'world', n, country }).stops, run = (seed, n) => createRun({ stops: deal(seed, n), states: [] }, 0);
const at = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(at(p), 'utf8'), A = 'assets/borderline/', J = 'js/games/borderline/', files = readdirSync(at(J)).filter(f => f.endsWith('.js'));
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const maps = JSON.parse(read(`${A}maps.json`)), bin = new Map(STOPS.map(s => { const b = readFileSync(at(`${A}c/${s.key}.bin`)); return [s.key, stopOf(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))]; }));
const D = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], codeOf = name => Object.keys(maps.countries).find(c => maps.countries[c][1] === name);
/** the block's own rings, flat, in the stop's frame */
const rings = key => { const { head: H, block } = bin.get(key), S = H.bs / 32767; let at_ = 0; return H.rings.map((m, j) => { const R = Array.from({ length: m }, (_, i) => { const p = [0, 1, 2].map(k => H.c[k] + block.top[(at_ + i) * 3 + k] * S); return [dot(p, H.e), dot(p, H.n)]; }); at_ += H.pv[j]; return R; }); };
const inside = ([x, y], R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > y) !== (R[j][1] > y) && x < (R[j][0] - R[i][0]) * (y - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
/** an 8-bit grey PNG → its bytes */
function png(p) {
  const b = readFileSync(at(p)); let i = 8, w = 0, h = 0; const z = [];
  while (i < b.length) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8); if (t === 'IHDR') { w = b.readUInt32BE(i + 8); h = b.readUInt32BE(i + 12); assert.equal(b[i + 16], 8); assert.equal(b[i + 17], 0, 'grey'); } if (t === 'IDAT') z.push(b.subarray(i + 8, i + 8 + n)); i += 12 + n; }
  const d = inflateSync(Buffer.concat(z)), o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { const f = d[y * (w + 1)]; for (let x = 0; x < w; x++) { const l = x ? o[y * w + x - 1] : 0, u = y ? o[(y - 1) * w + x] : 0, c = x && y ? o[(y - 1) * w + x - 1] : 0, pa = Math.abs(u - c), pb = Math.abs(l - c), pc = Math.abs(l + u - 2 * c); o[y * w + x] = d[y * (w + 1) + 1 + x] + [0, l, u, (l + u) >> 1, pa <= pb && pa <= pc ? l : pb <= pc ? u : c][f]; } }
  return { w, h, o };
}

test('THE MAPS: every country has its block; the capital stands inside its own border; four different choices, everyone on the map', () => {
  for (const s of STOPS) {
    const { head: H, block: m, pics, lines, wide } = bin.get(s.key), n = m.top.length / 3; assert.equal(H.key, s.key); for (const k of ['id', 'wide', 'sdf']) assert.equal(Buffer.from(pics[k].subarray(0, 16)).toString('latin1').replace(/[^A-Z8L]/g, '').slice(0, 4), 'RIFF', `${s.key} ${k}`); assert.ok(lines.n > 300 && wide.n > 300, `${s.key}: its borders`);
    assert.ok(n > 60 && m.faces.length % 3 === 0 && m.faces.length > 150, `${s.key}: a block`); assert.ok(m.faces.every(i => i < n)); assert.ok(m.sides.every(i => i < m.walls.length / 7)); assert.equal(H.id, maps.countries[codeOf(s.name)][0]);
    assert.equal(new Set(s.countries).size, 4); assert.equal(new Set(s.cities).size, 4); assert.equal(s.countries[0], s.name); assert.equal(s.cities[0], s.capital);
    for (const c of s.countries) assert.ok(codeOf(c), `${c} is on the map`);
    for (const c of s.cities) { assert.ok(maps.cities[c], `${c} has a place`); }
    const [code_, lat, lon] = maps.cities[s.capital], p = dirOf(lon * D, lat * D); assert.equal(code_, codeOf(s.name)); const q = [dot(p, H.e), dot(p, H.n)], off = Math.min(...rings(s.key).flatMap(R => R.map((a, i) => { const b = R[(i + 1) % R.length], X = b[0] - a[0], Y = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * X + (q[1] - a[1]) * Y) / (X * X + Y * Y || 1))); return Math.hypot(a[0] + X * t - q[0], a[1] + Y * t - q[1]); }))); assert.ok(rings(s.key).some(R => inside(q, R)) || off < H.r * 0.004, `${s.capital} lies in ${s.name}`);      // (Monrovia + Rabat stand right on the thinned coast: half a point)
    assert.ok(rings(s.key).some(R => inside([dot(H.label, H.e), dot(H.label, H.n)], R)), `${s.name}'s name stands on it`);
  }
});

test('THE BLOCK IS WHOLE: its top covers its outline (the triangles\' area = the rings\' area), nothing sticks out, the walls look outwards', () => {
  for (const s of STOPS) {
    const { head: H, block: m } = bin.get(s.key), S = H.bs / 32767, flat = i => { const p = [0, 1, 2].map(k => H.c[k] + m.top[i * 3 + k] * S); return [dot(p, H.e), dot(p, H.n)]; }; let tri = 0, neg = 0;
    for (let i = 0; i < m.faces.length; i += 3) { const [a, c, d] = [0, 1, 2].map(k => flat(m.faces[i + k])), q = ((c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0])) / 2; tri += Math.abs(q); if (q < -1e-9) neg -= q; }
    const area = rings(s.key).reduce((t, R) => t + Math.abs(R.reduce((q, p, i) => { const n = R[(i + 1) % R.length]; return q + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2, 0);
    assert.ok(Math.abs(tri / area - 1) < 0.012, `${s.key}: ${(tri / area).toFixed(4)}`); assert.ok(neg / area < 0.004);
    const R = rings(s.key)[0]; let out = 0, seen = 0; for (let i = 0; i < R.length; i += 3) { const o = i * 2 * 7, N = [m.walls[o + 3], m.walls[o + 4], m.walls[o + 5]], e = H.r * 0.0002; seen++; if (!inside([R[i][0] + dot(N, H.e) * e, R[i][1] + dot(N, H.n) * e], R)) out++; } assert.ok(out / seen > 0.99, `${s.key}: ${out} of ${seen} look out`);
  }
});

test('NO LINE INSIDE a country: Somalia, Kazakhstan and Ukraine stand as one piece — no ring in a ring, no wall where two of its pieces meet', () => {
  assert.equal(bin.get('kazakhstan').head.rings.length, 1); assert.equal(bin.get('somalia').head.rings.length, 1);
  for (const s of STOPS) { const R = rings(s.key); for (let i = 0; i < R.length; i++) for (let j = 0; j < R.length; j++) if (i !== j) assert.ok(!inside(R[i][0], R[j]) || !inside(R[i][Math.floor(R[i].length / 2)], R[j]), `${s.key}: a ring in a ring`); }
});
test('WHO IS WHERE: Somaliland is Somalia, Northern Cyprus is Cyprus, the Caspian is water, both sides of the date line are Russia; CRIMEA is Ukraine; WESTERN SAHARA is one area of its own, all of it', () => {
  const W = png(`${A}world-id.png`), who = (lat, lon) => W.o[Math.floor((90 - lat) / 180 * W.h) * W.w + Math.floor((lon + 180) / 360 * W.w)], id = c => maps.countries[c][0]; assert.deepEqual([W.w, W.h], [2048, 1024]);
  assert.equal(who(9.56, 44.06), id('SOM')); assert.equal(who(35.25, 33.6), id('CYP')); assert.equal(who(41.5, 51), 0); assert.equal(who(66.5, -174), id('RUS')); assert.equal(who(67, 178), id('RUS')); assert.equal(who(46, 9.0) > 0, true); assert.equal(who(0, -30), 0);
  for (const c of ['SOL', 'CYN', 'CNM']) assert.ok(!maps.countries[c], `${c} is nobody of its own`);
  for (const [lat, lon] of [[44.95, 34.1], [45.4, 33.2], [45.2, 36.1], [46.1, 33.6]]) assert.equal(who(lat, lon), id('UKR'), `${lat} ${lon}`); assert.equal(who(45.1, 38.5), id('RUS')); for (const [lat, lon] of [[27.2, -12.8], [26.7, -11.7], [24, -14.5], [23.7, -13], [22, -14.5], [26.5, -9]]) assert.equal(who(lat, lon), id('SAH'), `${lat} ${lon}`); assert.equal(who(28.4, -11), id('MAR')); assert.ok(!maps.countries.SAH[4] && !maps.countries.TWN[4] && !maps.countries.KOS[4] && !maps.countries.PSX[4], 'drawn, not named');
  // (and no line across the isthmus of Crimea, none along the wall in the desert: a border has two different sides, or the sea)
  for (const k of ['ukraine', 'morocco']) { const { lines, head: H } = bin.get(k), S = H.ls / 32767, a = id(k === 'ukraine' ? 'UKR' : 'MAR'), other = id(k === 'ukraine' ? 'RUS' : 'SAH'); let near = 0, on = 0; for (let i = 0; i < lines.n; i++) { if (lines.I[i * 4] === lines.I[i * 4 + 1]) assert.fail('a border inside one country'); const p = [0, 1, 2].map(j => H.c[j] + lines.P[i * 4 + j] * S), lat = Math.asin(p[1]) / D, lon = Math.atan2(p[0], p[2]) / D, both = [lines.I[i * 4], lines.I[i * 4 + 1]]; if (!(both.includes(a) && both.includes(other))) continue; if (k === 'ukraine' && lon < 37 && lat < 47) near++; if (k === 'morocco') { on++; assert.ok(Math.abs(lat - 27.66) < 0.05, `${lat}`); } } assert.equal(near, 0, 'nobody\'s border at Crimea'); if (k === 'morocco') assert.ok(on >= 2, 'the straight line at 27.67° N'); }
});

test('NO SEAM: no border is drawn along the date line or twice; a line\'s points come back where they were', () => {
  const b = readFileSync(at(`${A}world.bin`)), W = parseBin(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), s = segments(W.part('p', Int16Array), W.part('a', Uint16Array)); let along = 0; const seen = new Set();
  for (let i = 0; i < s.n; i++) { if (!s.P[i * 4 + 3]) continue; const p = k => [0, 1, 2].map(j => s.P[(i + k) * 4 + j] / 32767), a = p(0), c = p(1); if (Math.abs(a[0]) < 2e-4 && Math.abs(c[0]) < 2e-4 && a[2] < 0 && c[2] < 0) along++; const k = [a.join(), c.join()].sort().join('|'); assert.ok(!seen.has(k) || a.join() === c.join(), 'twice'); seen.add(k); assert.ok(Math.abs(Math.hypot(...a) - 1) < 1e-4); }
  assert.equal(along, 0);
});

test('THE FILES are the manifest\'s, byte for byte; the whole world stays under 10 MB, a country under 110 KB (70 on the average), a run (the globe, America, the five heaviest of its groups, the sounds, the code) under 2 MB; no raw source is in git', () => {
  const man = JSON.parse(read(`${A}manifest.json`)); let all = 0;
  for (const [f, m] of Object.entries(man)) { const b = readFileSync(at(A + f)); assert.equal(b.length, m.bytes, f); assert.equal(createHash('sha256').update(b).digest('hex'), m.sha256, f); all += b.length; }
  assert.deepEqual(readdirSync(at(`${A}c`)).map(f => `c/${f}`).sort(), Object.keys(man).filter(f => f.startsWith('c/')).sort());
  const c = Object.entries(man).filter(([f]) => f.startsWith('c/')).map(([f, m]) => [f.slice(2, -4), m.bytes]), size = new Map(c), sum = l => l.reduce((a, b) => a + b, 0); assert.ok(all < 10e6, `${all}`); assert.ok(sum(c.map(q => q[1])) / c.length < 70e3, `${sum(c.map(q => q[1])) / c.length}`); for (const [k, b] of c) assert.ok(b < 110e3, `${k}: ${b}`);
  const own = sum([...files.map(f => J + f), 'css/borderline.css', 'borderline-lab.html'].map(f => statSync(at(f)).size)), base = all - sum(c.map(q => q[1])), five = sum(GROUPS.map(g => Math.max(...g.map(q => size.get(q.key))))); assert.ok(base + own + five < 2e6, `a run: ${base} + ${own} + ${five}`);
});

test('THE DEAL: the same seed = the same day, five different countries, the answers shuffled, the wanted one leads', () => {
  assert.deepEqual(deal('x'), deal('x')); assert.notDeepEqual(deal('x').map(s => s.key), deal('y').map(s => s.key)); assert.equal(deal('x', 5, 'qatar')[0].key, 'qatar'); assert.equal(deal('x', 1, 'chad').length, 1);
  const spots = [0, 0, 0, 0]; for (let i = 0; i < 300; i++) { const d = deal(`d${i}`); assert.equal(new Set(d.map(s => s.key)).size, 5); for (const s of d) { assert.equal(s.asks[0].choices[s.asks[0].right], s.name); assert.equal(s.asks[1].choices[s.asks[1].right], byKey(s.key).capital); spots[s.asks[0].right]++; } } assert.ok(Math.min(...spots) > 300, `${spots}`);
});

/** plays a run by the frame; `at(run, now)` may act → every step with when it began */
const play = (n, act = () => {}, ms = 16) => { const r = run('t', n), log = []; let t = 0; start(r, 0); log.push(['spin', 0]); while (r.phase !== 'end' && t < 2e5) { t += ms; for (const p of step(r, t)) log.push([p, r.at]); act(r, t, p => log.push([p, r.at])); } return { r, log, t }; };
test('ONE STOP: its steps in order; the spins 3.5 / 1.9 / 2.8 s (THE CASINO SPIN), then the whole globe for 0.9 s, then 1.9 s of falling; the clock is 10 s for a country, 8 s for a capital, and runs in a question only', () => {
  const { r, log } = play(5, (r_, t, say) => { if (r_.phase === 'q' && t - r_.at > 1000) { answer(r_, askOf(r_).right, t); say('held'); } });
  assert.deepEqual(log.slice(0, 12).map(l => l[0]), ['spin', 'look', 'drop', 'ask', 'q', 'held', 'tell', 'turn', 'ask', 'q', 'held', 'tell']); assert.equal(log.at(-1)[0], 'end');
  const trips = log.map((l, i) => (l[0] === 'spin' ? log[i + 1][1] - l[1] : 0)).filter(Boolean); assert.equal(trips.length, 5); assert.deepEqual(trips, [3500, 1900, 1900, 1900, 2800]); assert.equal(LONG.look, 900); assert.equal(LONG.drop, 1900); for (const [i, l] of log.entries()) if (l[0] === 'look') { assert.equal(log[i + 1][1] - l[1], 900); assert.equal(log[i + 2][1] - log[i + 1][1], 1900); }
  assert.ok(r.marks.flat().every(m => m === true)); assert.ok(r.used.flat().every(u => u > 1000 && u < 1020)); assert.deepEqual([0, 1, 4].map(i => kindOf(i, 5)), ['first', 'hop', 'last']); assert.equal(kindOf(0, 1), 'first');
  for (const p of ['spin', 'drop', 'ask', 'tell', 'turn', 'home', 'open']) { const x = run('t', 1); x.phase = p; assert.equal(leftOf(x, 5000), p === 'turn' ? CLOCK : NAME, p); x.q = 1; assert.equal(leftOf(x, 5000), CLOCK, p); assert.equal(clockOf(x), CLOCK); } assert.equal(NAME, 10000); assert.equal(CLOCK, 8000); assert.equal(limitOf(0), NAME);
});
test('NOBODY ANSWERS: 10 s for the country, 8 s for its capital, a miss, told for 4 s (a right one 1.5 s) — and the answer locks at once for 300 ms', () => {
  const { r, log } = play(1); assert.deepEqual(r.marks, [[false, false]]); assert.deepEqual(r.used, [[NAME, CLOCK]]); const of = p => log.filter(l => l[0] === p).map(l => l[1]); assert.equal(of('held')[0] - of('q')[0], NAME); assert.equal(of('held')[1] - of('q')[1], CLOCK); assert.equal(of('tell')[0] - of('held')[0], HOLD); assert.equal(of('turn')[0] - of('tell')[0], LONG.wrong); assert.equal(LONG.wrong, 4000); assert.equal(LONG.right, 1500); assert.equal(LONG.named, 2500, 'a right country: time for its neighbours\' names');
  const x = run('t', 1); assert.ok(!answer(x, 0, 10)); start(x, 0); while (x.phase !== 'q') step(x, x.last + 16); const t = x.at; assert.ok(!answer(x, 7, t + 5)); assert.ok(answer(x, 2, t + 500)); assert.ok(!answer(x, 1, t + 501), 'one answer'); assert.equal(x.pick, 2); assert.equal(x.phase, 'held'); assert.ok(!answer(x, 1, t + 9000));
});
test('A SKIP AT EVERY MOMENT: only a reveal and the change listen, one step each, never in their first 200 ms, never a question lost', () => {
  for (const right of [true, false]) for (let when = 40; when < 9000; when += 90) {
    const n = {}; const { r, log } = play(2, (r_, t, say) => { if (r_.phase === 'q' && t - r_.at > 300) { answer(r_, right ? askOf(r_).right : (askOf(r_).right + 1) % 4, t); say('held'); return; } const id = `${r_.i}${r_.q}${r_.phase}`; if (t - r_.at >= when && !n[id]) { n[id] = 1; const was = r_.phase, on = t - r_.at; const did = skip(r_, t); assert.equal(!!did, (was === 'tell' || was === 'turn') && on >= SKIP_AFTER, `${was} ${on}`); if (did) say(r_.phase); } });
    assert.equal(log.filter(l => l[0] === 'q').length, 4, `${when}`); assert.equal(log.filter(l => l[0] === 'tell').length, 4); assert.ok(r.marks.flat().every(m => m === right)); assert.equal(r.phase, 'end');
  }
});
test('A PAGE THAT WAS AWAY: the clock kept running (a miss, shown from its start), an animation waits where it was, no question begins unseen', () => {
  const to = (p, q = 0) => { const r = run('t', 5); start(r, 0); while (!(r.phase === p && r.q === q)) { step(r, r.last + 16); if (r.phase === 'q' && !(p === 'q' && q === r.q)) answer(r, askOf(r).right, r.last + 5); } return r; };
  let r = to('q'); step(r, r.at + 3000); assert.equal(r.phase, 'q'); assert.equal(leftOf(r, r.at + 3000), 7000); step(r, r.at + 60000); assert.equal(r.phase, 'held'); assert.equal(r.marks[0][0], false); const t = r.last; step(r, t + 16); assert.equal(r.phase, 'held', 'from its start'); step(r, t + 600000); assert.equal(r.phase, 'held'); step(r, t + 600000 + HOLD); assert.equal(r.phase, 'tell');
  for (const p of ['spin', 'look', 'drop', 'ask', 'held', 'tell', 'turn']) { r = to(p); const part = r.last - r.at, now = r.last + 45000; assert.deepEqual(step(r, now), []); assert.equal(r.phase, p); assert.equal(now - r.at, part, p); } assert.ok(GAP <= 1000);
  r = to('q'); assert.ok(!answer(r, 0, r.at + NAME + 1), 'too late is too late'); assert.ok(answer(r, 0, r.at + 9900), 'a country at 9.9 s counts'); r = to('q', 1); assert.ok(!answer(r, 0, r.at + CLOCK + 100), 'a capital at 8.1 s: the page has closed it'); assert.ok(answer(r, 0, r.at + 7900));
  r = to('tell', 1); step(r, r.last + 900, () => false); step(r, r.last + 900, () => false); step(r, r.last + 900, () => false); assert.equal(r.phase, 'tell', 'the next map is not here yet: the reveal stays'); step(r, r.last + 16, () => true); assert.equal(r.phase, 'spin');
});

const VIEWS = [[390, 844, 605], [402, 874, 635], [430, 932, 693], [375, 667, 469], [1440, 900, 661]].map(([w, h, bottom]) => ({ w, h, top: 56, bottom }));
test('THE FRAME: every country whole + clear of the header and the question at every size, big enough to know, a small one with its neighbours; the far edge of the Earth in the picture', () => {
  for (const v of VIEWS) for (const s of STOPS) {
    const H = bin.get(s.key).head, p = stopPose(H, v), e = eyeOf(p), pts = H.frame.map(q => spot(q, e, p, v.w, v.h)), x = pts.map(q => q[0]), y = pts.map(q => q[1]), w = Math.max(...x) - Math.min(...x), h = Math.max(...y) - Math.min(...y), name = `${s.key} ${v.w}: ${w.toFixed(0)} × ${h.toFixed(0)}`;
    assert.ok(Math.min(...x) > 12 && Math.max(...x) < v.w - 12 && Math.min(...y) > v.top + 14 && Math.max(...y) < v.bottom - 6, name); assert.ok(Math.max(w / Math.min(v.w, v.h * 0.62), h / (v.bottom - v.top)) > 0.36, name);
    const hz = horizonOf(p) * v.h; assert.ok(hz > 20 && hz < Math.min(...y), `${name}, the horizon at ${hz.toFixed(0)}`);
  }
});
test('THE COUNTRY QUESTION before the wider view (the frame it starts from; the daily\'s own with its switch off): never under 44 pt nor over what it may take, whole, its middle in the middle; a neighbour named in an answer is in the picture; the push-in only ever goes nearer', () => {
  const seen = [];
  for (const v of VIEWS.slice(0, 4)) for (const s of STOPS) {
    const H = bin.get(s.key).head, space = spacePose(v.w, v.h, 0.3, 0.2), must = s.countries.slice(1).map(n => maps.countries[codeOf(n)][0]), share = 1 / 3, p = askPose(H, v, { space, must }), e = eyeOf(p), pt = q => spot(q, e, p, v.w, v.h), pts = H.frame.map(pt), x = pts.map(q => q[0]), y = pts.map(q => q[1]), w = Math.max(...x) - Math.min(...x), h = Math.max(...y) - Math.min(...y), name = `${s.key} ${v.w}: ${w.toFixed(0)} × ${h.toFixed(0)}`;
    assert.ok(Math.max(w, h) >= 43.5, name); assert.ok((Math.sqrt(w * h) <= share * v.w * 1.04 || p.dist > space.dist * 0.6) && w < v.w * (p.dist > Math.max(space.dist * 0.62, stopPose(H, v).dist * 1.02) * 0.99 ? 0.75 : 0.63), name);      // (a huge one — Russia, Canada: as far as the globe itself allows)
    assert.ok(Math.min(...x) > 8 && Math.max(...x) < v.w - 8 && Math.min(...y) > v.top && Math.max(...y) < v.bottom, name);
    assert.ok(p.dist <= Math.max(space.dist * 0.63, stopPose(H, v).dist * 1.03) && p.dist > stopPose(H, v).dist, `${name}: farther out than the capital question`); assert.ok(p.tilt < stopPose(H, v).tilt + 1e-9, `${name}: it leans less`);
    for (const id of must) { const n = (H.hood || []).find(q => q[0] === id); if (!n || !n[1].length) continue; const c = n[1].reduce((a, q) => [a[0] + q[0], a[1] + q[1], a[2] + q[2]], [0, 0, 0]), l = Math.hypot(...c), m = pt(c.map(q => q / l)), some = n[1].map(pt).filter(q => q[0] > 0 && q[0] < v.w && q[1] > 0 && q[1] < v.bottom).length; assert.ok(some >= 3 || (m[0] > 0 && m[0] < v.w && m[1] > 0 && m[1] < v.bottom), `${name}: neighbour ${id} (${some} of 8 points)`); }
    if (v.w === 390) seen.push(name);
  }
  assert.equal(TINY >= 44, true); assert.equal(seen.length, STOPS.length);
});
/** a country's question at this size: the view before Dec 26, that morning's, today's */
const startsOf = (s, v) => { const H = bin.get(s.key).head, space = spacePose(v.w, v.h, 0.3, 0.2), must = s.countries.slice(1).map(n => maps.countries[codeOf(n)][0]), goal = inEurope(s.key) ? WIDE.europe : WIDE.far; return { H, goal, a: askPose(H, v, { space, must }), was: askPose(H, v, { space, must, km: goal, wide: WIDE_WAS }), p: askPose(H, v, { space, must, km: goal }) }; };
const sidesOf = B => { const w = B[1] - B[0], h = B[3] - B[2]; return [Math.max(w, h), Math.min(w, h)]; };
test('THE START VIEW (Ben, Dec 26: the middle): 3,300 km across in Europe, 4,000 elsewhere, but no country under 40 pt long or 16 pt short for it, whatever the km; one that shows more keeps its view; it stands where it stood; none starts with a ring; and a capital a little farther out', () => {
  assert.deepEqual([WIDE.europe, WIDE.far, WIDE.least, WIDE.long, WIDE.short], [3300, 4000, undefined, 40, 16]); assert.deepEqual(WIDE.ring, { long: 34, short: 13, off: { long: 37, short: 14.5 } }); assert.deepEqual([OUT.by, OUT.full, OUT.none], [1.5, 600, 1200]);
  const changed = {}, got = {}; for (const v of [...VIEWS, { w: 402, h: 700, top: 56, bottom: 505 }, { w: 375, h: 667, top: 56, bottom: 472 }, { w: 430, h: 932, top: 60, bottom: 700 }]) for (const s of STOPS) {
    const { H, goal, a, was, p } = startsOf(s, v), n0 = kmAcross(a, v), km = kmAcross(p, v), A = outlineOn(H, a, v), B = outlineOn(H, p, v), [long, short] = sidesOf(B), name = `${s.key} ${v.w} x ${v.h}: ${km.toFixed(0)} km, ${long.toFixed(1)} x ${short.toFixed(1)}`;
    if (n0 >= goal) assert.deepEqual(p, a, `${name}: its own view, to the number`); assert.ok(p.dist >= a.dist * 0.9999, `${name}: never closer than before Dec 26`); assert.ok(p.dist <= was.dist * 1.0002, `${name}: never farther than that morning`);
    assert.ok(long > 39.8 && short > 15.9, `${name}: big enough`); assert.ok(long >= WIDE.ring.long && short >= WIDE.ring.short, `${name}: no ring at the start`); assert.ok(km >= goal - 1 || long < WIDE.long + 0.2 || short < WIDE.short + 0.2 || p.dist < a.dist * 1.001, `${name}: as wide as its size allows`);
    const [L0, S0] = sidesOf(outlineOn(H, was, v)); if (kmAcross(was, v) >= goal - 1 && L0 >= 40.1 && S0 >= 16.1) assert.ok(Math.abs(p.dist / was.dist - 1) < 1e-5, `${name}: it keeps that morning's view`); if (Math.abs(p.dist / was.dist - 1) > 1e-5) (changed[`${v.w} x ${v.h}`] ||= new Set()).add(s.key);
    assert.ok(Math.abs(A[0] + A[1] - B[0] - B[1]) < 0.4 && Math.abs(A[2] + A[3] - B[2] - B[3]) < 0.4, `${name}: it stands where it stood`); assert.ok(B[0] > 8 && B[1] < v.w - 8 && B[2] > v.top && B[3] < v.bottom, name);
    const c = stopPose(H, v), d = stopPose(H, v, { out: true }), n1 = kmAcross(c, v), k = d.dist / c.dist, C = outlineOn(H, c, v), D = outlineOn(H, d, v); assert.ok(Math.abs(k - (n1 <= 600 ? 1.5 : n1 >= 1200 ? 1 : 1.5 - 0.5 * (n1 - 600) / 600)) < 1e-9, `${name}: the capital ${k}`); assert.ok(d.tilt === c.tilt && Math.abs(C[0] + C[1] - D[0] - D[1]) < 0.4 && Math.abs(C[2] + C[3] - D[2] - D[3]) < 0.4); assert.ok(d.dist < p.dist, `${name}: the push-in goes nearer`); assert.ok(horizonOf(d) * v.h > 20 && horizonOf(d) * v.h < D[2], `${name}: the horizon`);
    if (v.w === 402 && v.h === 700) got[s.key] = [km, long, short];
  }
  for (const [k, km] of Object.entries({ qatar: 1657, slovenia: 2477, rwanda: 2314, lebanon: 1681, gambia: 1988 })) assert.ok(Math.abs(got[k][0] - km) < 5, `${k} ${got[k]}`); assert.ok(Math.abs(got.gambia[1] - 67) < 0.5 && Math.abs(got.gambia[2] - 16) < 0.2);
  assert.deepEqual(['402 x 700', '375 x 667', '430 x 932'].map(k => changed[k].size), [24, 26, 20]);
});
test("THE VIEW OF THAT MORNING is kept beside it, to the number (the daily with its fingers off): 30 / 12 pt, 2,600 km always, a ring under 40 / 16", () => {
  assert.deepEqual(WIDE_WAS, { europe: 3300, far: 4000, least: 2600, long: 30, short: 12, ring: { long: 40, short: 16 } }); const v = { w: 402, h: 700, top: 56, bottom: 505 }, got = {}; let ringed = 0;
  for (const s of STOPS) { const { H, goal, was } = startsOf(s, v), km = kmAcross(was, v), [long, short] = sidesOf(outlineOn(H, was, v)); got[s.key] = km; assert.ok(km >= WIDE_WAS.least - 1 && (km >= goal - 1 || long < 30.2 || short < 12.2) && long > 23, `${s.key} ${km} ${long}`); if (long < 40 || short < 16) ringed++; }
  for (const k of ['qatar', 'kuwait', 'lebanon', 'montenegro']) assert.ok(Math.abs(got[k] - 2600) < 5, `${k} ${got[k]}`); assert.ok(got.gambia > 2600 && got.gambia < 2800); assert.ok(got.slovenia > 3200 && got.togo > 3990); assert.equal(ringed, 24);
});
test('THE TRIPS: each starts where the camera is and ends on the stop, no jump on the way', () => {
  const v = VIEWS[1], space = spacePose(v.w, v.h, 0.3, 0.2), P = STOPS.filter((_, i) => i % 12 === 0).slice(0, 12).map(s => stopPose(bin.get(s.key).head, v)), spot_ = p => dirOf(p.lon, p.lat);
  for (const kind of ['first', 'hop', 'last']) for (const way of [0, 1, -1]) for (let i = 0; i < 12; i++) {
    const a = kind === 'first' ? space : P[(i + 5) % 12], b = P[i], T = trip(a, b, { kind, space, way }), p0 = { ...T.spin(0) }; assert.ok(between(spot_(p0), spot_(a)) < 1e-6 && Math.abs(p0.dist - a.dist) < 1e-6);
    const m0 = { ...T.spin(1) }, m1 = { ...T.drop(0) }, z = { ...T.drop(1) }; assert.ok(between(spot_(m0), spot_(m1)) < 1e-6 && Math.abs(m0.dist / m1.dist - 1) < 1e-6 && Math.abs(m0.tilt - m1.tilt) < 1e-6); if (kind !== 'hop') assert.ok(Math.abs(m0.dist / space.dist - 1) < 1e-9, 'the whole globe before the fall'); assert.ok(between(spot_(z), spot_(b)) < 1e-6 && Math.abs(z.dist - b.dist) < 1e-9 && z.sy === b.sy);
  }
});

test('THE SETTLED SWITCHES are gone, their code too: no ?wave=, no ?view=', () => { for (const f of files) assert.doesNotMatch(code(J + f), /o\.wave|viewOf|uSmall|\bview: '(near|far)'|\bwave: '/, f); });
test('THE PAGE: noindex, linked from nowhere, mapped like cleanUrls, in THE PAGES LOAD list; NO SERVER anywhere; the credits are on it', () => {
  const html = read('borderline-lab.html'); assert.match(html, /noindex, nofollow/); assert.match(html, /three@0\.160\.0\/build\/three\.module\.js/); assert.match(html, /viewport-fit=cover">/);
  for (const f of ['index.html', 'board.html', 'lab.html', 'botblitz-lab.html', '404.html', 'sw.js', 'vercel.json']) assert.ok(!/borderline-lab/i.test(read(f)), `${f} does not name it`);
  assert.ok(!/borderline-lab|games\/borderline/i.test(read('js/config.js')), 'config.js holds the DAILY row (off) and nothing of the lab');
  assert.match(read('scripts/serve.mjs'), /path === '\/borderline-lab'/); assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/borderline-lab', /);
  for (const f of files) { const s = code(J + f); if (!['index.js', 'view.js'].includes(f)) assert.doesNotMatch(s, /firebase|(?<!match\/|lab-)\broom\.js|report\.js|core\/progress|navigator\.vibrate/, f); if (!['lab.js', 'had.js', 'solo.js', 'hint.js'].includes(f)) assert.doesNotMatch(s, /localStorage/, f);      // (index.js + view.js are the ROOM's: the lab never loads them, below)
    if (f !== 'lab.js') assert.doesNotMatch(s, /\/api\//, f); } assert.match(code(`${J}lab.js`), /startsWith\('\/api\/'\)[\s\S]*Promise\.reject/);
  assert.match(code(`${J}lab.js`), /made with Natural Earth/); assert.match(code(`${J}lab.js`), /NASA Earth Observatory, Black Marble 2016/); assert.match(code(`${J}lab.js`), /Jesse Allen/); assert.match(code(`${J}lab.js`), /generated with ElevenLabs/); assert.match(code(`${J}lab.js`), /U\.S\. Census Bureau/); assert.equal((code(`${J}lab.js`).match(/localStorage/g) || []).length, 2, 'SOUND ON / OFF is all it keeps itself'); assert.match(code(`${J}had.js`), /try \{ (?:const )?v = JSON\.parse\(localStorage/); assert.match(code(`${J}had.js`), /try \{ localStorage\.setItem\(KEY/); assert.equal((code(`${J}solo.js`).match(/localStorage/g) || []).length, 2, 'solo keeps the last look, the last choice and the study (one reader, one writer), nothing else'); assert.equal((code(`${J}hint.js`).match(/localStorage/g) || []).length, 1, 'the hint keeps one thing: it has been understood');
  { const seen = new Set(), go = f => { if (seen.has(f)) return; seen.add(f); for (const m of code(f).matchAll(/(?:from|import\()\s*'(\.[^']+\.js)'/g)) go(join(dirname(f), m[1]).replaceAll('\\', '/')); }; go(`${J}lab.js`); assert.ok(seen.has(`${J}match/director.js`), 'the lab plays the real match'); for (const f of seen) assert.doesNotMatch(f, /js\/(firebase|store|room|host)\.js$|borderline\/(index|view)\.js$/, `the lab loads ${f}`); }
  for (const f of files) assert.doesNotMatch(code(J + f), /botblitz/, f);
  for (const f of ['questions.js', 'countries.js', 'touch.js', 'names.js', 'states.js', 'stop.js', 'camera.js', 'table.js', 'finger.js', 'mix.js', 'sound.js', 'look.js', 'title.js', 'casino.js', 'steps.js', 'pick-spot.js', 'hand.js', 'hint.js', 'states-view.js', 'states-hand.js', 'state-names.js']) assert.doesNotMatch(code(J + f), /document|window|three|Date\.now|performance/, `${f} is pure`);
});
test('NO PILLS, no emoji, no "loading" words; right + wrong are SHAPES (solid / an open frame / a dashed frame)', () => {
  const OWNERS = "start.textContent = waits() ? 'LOADING' :"; assert.ok(code(`${J}start.js`).includes(OWNERS));      // (the one place the owner asked for the word: START, while the file of STUDY ALL 50 is on its way; Dec 27)
  const css = read('css/borderline.css'); for (const p of ['borderline-lab.html', 'css/borderline.css', ...files.map(f => J + f)]) { assert.doesNotMatch(read(p), /\p{Extended_Pictographic}/u, p); assert.doesNotMatch(p.endsWith('/start.js') ? code(p).replace(OWNERS, '') : code(p), /'[^']*\b(loading|please wait|slowing down)\b[^']*'/i, p); }
  for (const v of [...css.matchAll(/border-radius:\s*([^;}]+)/g)].map(m => m[1])) assert.ok(/^\d+px$/.test(v.trim()) && parseInt(v, 10) <= 10, v);
  assert.match(css, /\.bl-mark i\.is-miss \{[^}]*background: none; border: 2px solid/); assert.match(css, /\.bl-choice\.is-miss \{ border: 2\.5px dashed/); assert.match(css, /prefers-reduced-motion/);
});

test('LEAVING WHILE THE SHADERS ARE STILL COMPILED: globe.js asks for itself whether they are ready and stops when the page is left (three.js\' own compileAsync asks on: its material is gone, an error in the console)', () => {
  const g = readFileSync(new URL('../js/games/borderline/globe.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); assert.doesNotMatch(g, /compileAsync/); assert.match(g, /if \(over \|\| !all\.size\) done\(\)/); assert.match(g, /dispose\(\) \{ over = true;/);
});
