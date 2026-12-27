// BORDERLINE P2 — AMERICA (docs/borderline.md "PLAYING AMERICA"): fifty states, each with a block, its capital inside its own borders, four different choices; the layout at every phone;
// the finger; FIND 5 STATES (place, lift, swap, LOCK IN, the clock at zero); a full run of twenty; a skip at every moment; a page that was away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STATES, stateBy } from '../js/games/borderline/states.js';
import { deal, dealStates, TIERS } from '../js/games/borderline/questions.js';
import { createRun, step, start, answer, skip, askOf, stateNow, choose, tapState, lockIn, placed, shownOf, scoreOf, leftOf, clockOf, FIND, CLOCK, HOLD, EACH, toldAt, LONG } from '../js/games/borderline/stop.js';
import { parseBin, sheetsOf } from '../js/games/borderline/maps.js';
import { layout, outlines, pick, away, project, placeOf, onTable, offTable, unproject, lens, leanPose, world, within, MARK, CLOSE, PINS, apart, clearOf, toldNames, LOW, OWN, HIGH } from '../js/games/borderline/table.js';
import { createGround, placePick, seatNames, LEAST, DOT, HIDES } from '../js/games/borderline/pick-spot.js';
import { LENS, ZOOM } from '../js/games/borderline/finger.js';
import { eyeOf, spot } from '../js/games/borderline/camera.js';

const A = new URL('../assets/borderline/', import.meta.url), usa = JSON.parse(readFileSync(new URL('usa.json', A), 'utf8')), buf = readFileSync(new URL('usa.bin', A)), sheets = sheetsOf(parseBin(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)), Object.keys(usa.sheets)), lines = outlines(usa, sheets);
const VIEWS = [[390, 844, 605], [402, 874, 635], [430, 932, 693], [375, 667, 469]].map(([w, h, bottom]) => ({ w, h, top: 68, bottom })), SMALL = ['RI', 'DE', 'CT', 'NJ', 'NH', 'VT', 'MA', 'MD'], own = (key, sheet) => lines[sheet].find(o => o.key === key), sheetsWith = key => Object.keys(lines).filter(n => own(key, n));
const areaOf = r => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]; return Math.abs(a) / 2; };

test('FIFTY STATES: each has its block (its top covers its outline), its capital inside its own borders, its name on its own land, four different real cities', () => {
  assert.equal(STATES.length, 50); assert.equal(new Set(STATES.map(s => s.key)).size, 50); assert.equal(new Set(STATES.map(s => s.capital)).size, 50); assert.deepEqual(Object.keys(usa.states).sort(), STATES.map(s => s.key).sort());
  const tri = {}; for (const [n, D] of Object.entries(sheets)) { const h = usa.sheets[n].half / 32767; for (let i = 0; i < D.f.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => [D.v[D.f[i + k] * 2] * h, D.v[D.f[i + k] * 2 + 1] * h]), id = D.i[D.f[i]]; assert.equal(id, D.i[D.f[i + 2]]); tri[`${n}${id}`] = (tri[`${n}${id}`] || 0) + Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; } }
  for (const s of STATES) {
    const U = usa.states[s.key]; assert.equal(U.id, s.id); const on = sheetsWith(s.key); assert.ok(on.includes(U.sheet), s.key); if (U.ne) assert.ok(on.includes('ne'));
    for (const n of on) { const o = own(s.key, n), a = o.rings.reduce((t, r) => t + areaOf(r), 0); assert.ok(Math.abs(tri[`${n}${s.id}`] / a - 1) < 0.012, `${s.key} on ${n}: ${(tri[`${n}${s.id}`] / a).toFixed(4)}`); }
    const C = usa.cities[s.key], best = on.includes('ne') ? 'ne' : U.sheet, o = own(s.key, best); assert.equal(C[0][0], s.capital); assert.equal(C.length, 4); assert.deepEqual(C.map(c => c[0]), s.cities); assert.equal(new Set(s.cities).size, 4);
    assert.ok(away(o, C[0][1], C[0][2]) < 0, `${s.capital} lies in ${s.name}`); for (const c of C.slice(1)) assert.ok(away(o, c[1], c[2]) < 0.0012, `${c[0]} lies in ${s.name}: ${away(o, c[1], c[2])}`); assert.ok(away(o, ...U.label) < 0, `${s.name}'s name stands on it`);
    assert.ok([s.find, s.cap].every(r => Number.isInteger(r) && r >= 1 && r <= 5), s.key);
  }
  assert.deepEqual(STATES.filter(s => usa.states[s.key].ne).map(s => s.key).sort(), [...SMALL].sort());
});
test('THE DEAL: five different states, one from each fifth, easy to hard; the wanted one is among them; the same seed = the same five; every place of the right answer is used', () => {
  assert.equal(TIERS.flat().length, 50); assert.deepEqual(deal('x'), deal('x')); assert.equal(deal('x').stops.length, 5); assert.equal(deal('x', { part: 'america' }).stops.length, 0); assert.equal(deal('x', { part: 'world' }).states.length, 0); const spots = [0, 0, 0, 0], got = new Set();
  for (let i = 0; i < 400; i++) { const d = dealStates(`d${i}`); assert.equal(new Set(d.map(s => s.key)).size, 5); d.forEach((s, k) => { got.add(s.key); assert.equal(s.ask.choices[s.ask.right], s.capital); assert.equal(new Set(s.ask.choices).size, 4); spots[s.ask.right]++; if (k) assert.ok(s.find >= d[k - 1].find, 'easy to hard'); }); for (const T of TIERS) assert.equal(d.filter(s => T.some(t => (t.key || t) === s.key)).length, 1); }
  assert.equal(got.size, 50, 'every state comes up'); assert.ok(Math.min(...spots) > 380, `${spots}`); for (const s of STATES) assert.ok(dealStates('q', s.key).some(q => q.key === s.key), s.key);
});

const run = (part = 'america', seed = 't') => createRun(deal(seed, { part }), 0), to = (r, phase, cap = false) => { let n = 0; if (r.phase === 'open') start(r, 0); while (r.phase !== phase && n++ < 60000) { step(r, r.last + 16); if (r.phase === 'q' && phase !== 'q') answer(r, askOf(r).right, r.last + 5); if (r.phase === 'find' && phase !== 'find') { fill(r, r.last + 5); lockIn(r, r.last + 6); } } assert.equal(r.phase, phase); return r; };
const fill = (r, t, wrong = []) => r.states.forEach((s, i) => { choose(r, i, t); const free = STATES.find(q => !r.states.some(x => x.key === q.key) && !r.find.put.includes(q.key)); if (r.find.put[i] !== s.key) tapState(r, wrong.includes(i) ? free.key : s.key, t); });
test('FIND 5 STATES: a tap places the lit name + the next one lights up; a tap on a placed state lifts it off; a chosen name on a taken state swaps the two; all may change until LOCK IN', () => {
  const r = to(run(), 'find'), k = r.states.map(s => s.key), t = r.at + 1000, f = r.find; assert.equal(f.cur, 0); assert.ok(!lockIn(r, t), 'LOCK IN sleeps'); assert.equal(tapState(r, null, t), null);
  assert.equal(tapState(r, k[1], t), 'place'); assert.equal(f.put[0], k[1]); assert.equal(f.cur, 1); assert.equal(tapState(r, k[1], t), 'lift', 'a tap on a placed state'); assert.equal(f.put[0], null); assert.equal(f.cur, 0, 'its name is lit again'); assert.equal(tapState(r, k[1], t), 'place');
  assert.equal(tapState(r, k[0], t), 'place'); assert.deepEqual(f.put.slice(0, 2), [k[1], k[0]]); assert.ok(choose(r, 0, t)); assert.equal(tapState(r, k[0], t), 'swap'); assert.deepEqual(f.put.slice(0, 2), [k[0], k[1]], 'the two changed places'); assert.equal(f.cur, 2);
  assert.ok(choose(r, 3, t)); assert.equal(tapState(r, k[0], t), 'swap', 'a name that stood nowhere takes the place'); assert.equal(f.put[3], k[0]); assert.equal(f.put[0], null); assert.equal(f.cur, 4); choose(r, 0, t); assert.equal(tapState(r, k[0], t), 'swap'); assert.equal(f.put[3], null);
  assert.ok(!placed(r)); for (const i of [2, 3, 4]) { choose(r, i, t); tapState(r, k[i], t); } assert.ok(placed(r)); assert.equal(f.cur, -1); assert.deepEqual(f.put, k); choose(r, 4, t); tapState(r, 'AK' === k[4] ? 'HI' : 'AK', t); assert.ok(placed(r), 'moved, still placed'); choose(r, 4, t); tapState(r, k[4], t);
  assert.equal(leftOf(r, t), FIND - 1000); assert.equal(clockOf(r), FIND); assert.ok(lockIn(r, t + 500)); assert.equal(r.phase, 'fheld'); assert.equal(f.used, 1500); assert.ok(r.smarks.every(m => m[0] === true)); assert.equal(tapState(r, k[0], t + 501), null, 'locked is locked'); assert.ok(!choose(r, 0, t + 501)); assert.ok(!lockIn(r, t + 501));
});
test('THE CLOCK AT ZERO: what is placed is locked in, the rest are misses; 45 s for all five, once', () => {
  const r = to(run(), 'find'), k = r.states.map(s => s.key), t0 = r.at; tapState(r, k[0], t0 + 20); tapState(r, k[2], t0 + 30); while (r.phase === 'find') step(r, r.last + 16); assert.equal(r.at - t0, FIND); assert.equal(FIND, 45000); assert.ok(r.find.late); assert.deepEqual(r.smarks.map(m => m[0]), [true, false, false, false, false]); assert.equal(r.find.used, FIND);
  while (r.phase !== 'show') step(r, r.last + 16); assert.equal(r.at - t0, FIND + HOLD); const s0 = r.at; assert.equal(toldAt(r, 5), 700 + 2000 * 4); while (r.phase === 'show') step(r, r.last + 16); assert.equal(r.at - s0, toldAt(r, 5) + EACH.beat, 'then a beat to look at it');
  assert.equal(r.phase, 'gold'); const seen = []; let g = 1; while (r.phase !== 'end') { for (const p of step(r, r.last + 16)) { if (p === 'gold') g++; if (p === 'hop') seen.push([stateNow(r).key, LONG.hop[r.j ? 'then' : 'first']]); } } assert.equal(g, 1, 'one gold wave'); assert.deepEqual(seen.map(s => s[1]), [1500, 800, 800, 800, 800]); assert.deepEqual(seen.map(s => s[0]).sort(), [...k].sort(), 'the capitals of those same five'); const caps = r.order.map(i => r.states[i].cap); assert.deepEqual(caps, [...caps].sort((a, b) => a - b), 'easy to hard');
});
test('A FULL RUN: twenty questions, ten marks of two halves, four rows of five; 16 of 20', () => {
  const r = run('all'); start(r, 0); let n = 0, t = 0; const log = ['spin'];
  while (r.phase !== 'end' && t < 4e5) { t += 16; log.push(...step(r, t)); if (r.phase === 'q' && t - r.at > 700) { n++; answer(r, n === 3 || n === 14 ? (askOf(r).right + 1) % 4 : askOf(r).right, t); log.push('held'); } if (r.phase === 'find' && t - r.at > 9000) { fill(r, t, [1, 4]); assert.ok(lockIn(r, t)); log.push('fheld'); } }
  const s = scoreOf(r); assert.equal(n, 15); assert.deepEqual(s.rows.map(x => x.length), [5, 5, 5, 5]); assert.equal(s.right, 16); assert.equal(s.of, 20); assert.deepEqual(s.rows.map(x => x.filter(Boolean).length), [4, 5, 3, 4]); assert.ok(s.ms > 15 * 700 + 9000 && s.ms < 15 * 720 + 9040, `${s.ms}`);
  assert.equal(log.filter(p => p === 'fly').length, 1); assert.ok(log.indexOf('fly') > log.lastIndexOf('turn')); assert.equal(log.filter(p => p === 'hop').length, 5); assert.ok(t < 150000, `${t}`); console.log(`     a full run, 0.7 s an answer + 9 s for the five: ${(t / 1000).toFixed(0)} s`);
});
test('A SKIP AT EVERY MOMENT of America: only the reveals + the gold wave listen; the first tap shows all five, never a question lost, never an answer changed', () => {
  for (let when = 40; when < 6000; when += 130) {
    const r = run(); start(r, 0); let t = 0, q = 0; const done = new Set();
    while (r.phase !== 'end' && t < 3e5) { t += 16; step(r, t); if (r.phase === 'find' && t - r.at > 200) { fill(r, t, [2]); lockIn(r, t); } if (r.phase === 'q' && t - r.at > 200) { q++; answer(r, askOf(r).right, t); } const id = `${r.phase}${r.j}`, on = t - r.at; if (on >= when && !done.has(id)) { done.add(id); const was = r.phase, did = skip(r, t); assert.equal(!!did, ['tell', 'show', 'gold'].includes(was) && on >= 200, `${was} ${on}`); if (did && was === 'show' && on < toldAt(r, 5)) { assert.equal(did, 'all'); assert.equal(shownOf(r, t), 5); assert.equal(skip(r, t + 1), 'gold'); } } }
    assert.equal(r.phase, 'end', `${when}`); assert.equal(q, 5); assert.deepEqual(r.smarks.map(m => m[0]), [true, true, false, true, true]); assert.ok(r.smarks.every(m => m[1] === true));
  }
});
test('A PAGE THAT WAS AWAY: the 45 s kept running, the flight waits where it was; America\'s map not here yet: the last reveal stays', () => {
  let r = to(run(), 'find'); tapState(r, r.states[0].key, r.at + 50); step(r, r.at + 9000); assert.equal(r.phase, 'find'); assert.equal(leftOf(r, r.at + 9000), FIND - 9000); step(r, r.at + 90000); assert.equal(r.phase, 'fheld'); assert.equal(r.smarks.filter(m => m[0]).length, 1);
  for (const p of ['fly', 'fask', 'show', 'gold', 'hop']) { r = to(run(), p); const part = r.last - r.at, now = r.last + 45000; assert.deepEqual(step(r, now), []); assert.equal(r.phase, p); assert.equal(now - r.at, part, p); }
  r = run('all'); start(r, 0); while (!(r.phase === 'tell' && r.i === 4 && r.q === 1)) { step(r, r.last + 16); if (r.phase === 'q') answer(r, 0, r.last + 5); } for (let i = 0; i < 12; i++) step(r, r.last + 900, k => k !== 'usa'); assert.equal(r.phase, 'tell'); step(r, r.last + 16, () => true); assert.equal(r.phase, 'fly'); assert.equal(CLOCK, 8000);
});

test('THE LAYOUT at every phone: the lower 48 as wide as the page, whole, over the band; Alaska + Hawaii whole on the left, the Northeast\'s box on the right; nothing over anything', () => {
  for (const v of VIEWS) {
    const L = layout(usa, v), n = `${v.w}x${v.h}`, pts = (key, sheet) => own(key, sheet).rings.flatMap(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(project(L, onTable(L.put[sheet], [r[i], r[i + 1]]))); return o; }), box = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
    const M = box(lines.main.flatMap(o => pts(o.key, 'main'))), K = box(pts('AK', 'ak')), H = box(pts('HI', 'hi')), F = L.frame; assert.ok(M[2] - M[0] > v.w * 0.93, `${n}: ${M.map(Math.round)}`); for (const b of [M, K, H]) assert.ok(b[0] >= 1 && b[2] <= v.w - 1 && b[1] >= v.top - 1 && b[3] <= v.bottom + 1, `${n}: ${b.map(Math.round)}`);
    assert.ok(K[2] < F.x && H[2] < F.x && F.x + F.w <= v.w && F.y + F.h <= v.bottom && F.y > M[3] - 1, n); assert.ok(H[1] > K[3] - 14, `${n}: Hawaii under Alaska`);
    for (const key of SMALL) { const b = box(pts(key, 'ne')); assert.ok(b[0] >= F.x - 1 && b[2] <= F.x + F.w + 1 && b[1] >= F.y - 1 && b[3] <= F.y + F.h + 1, `${n}: ${key} whole in the frame ${b.map(Math.round)}`); }
    for (const s of STATES) { const p = leanPose(L, usa, s.key), e = eyeOf(p), q = placeOf(L, usa, s.key), at = spot(world(q.at), e, p, v.w, v.h); assert.ok(at[0] > 20 && at[0] < v.w - 20 && at[1] > v.top + 10 && at[1] < v.bottom - 10, `${n}: the camera leans in on ${s.key}, ${at}`); assert.ok(p.dist < L.pose.dist); }
  }
});
/** THE NORTHEAST'S BOX: its eight states on the page, small (L) or open (L.open) */
const ne = (Q, L, key) => own(key, 'ne').rings.flatMap(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(project(Q, onTable(L.put.ne, [r[i], r[i + 1]]))); return o; }), boxOf = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
const IPHONE = { w: 402, h: 700, top: 56, bottom: 500 }, BOXES = [IPHONE, ...VIEWS];
test('THE BOX, OPEN: from the header to the panel, 2.2x as big on the owner\'s iPhone; all eight whole in it, clear of the X; the X + the little mark stand on open sea; Connecticut, Rhode Island, Delaware as big as the owner asked', () => {
  for (const v of BOXES) {
    const L = layout(usa, v), O = L.open, F = O.frame, S = L.frame, n = `${v.w}x${v.h}`; assert.ok(F.x >= 4 && F.x + F.w <= v.w - 4 && F.y >= v.top && F.y + F.h <= v.bottom && F.w > v.w * 0.9 && F.h > (v.bottom - v.top) * 0.9, n); assert.ok(O.pt / L.pt > (v === IPHONE ? 2.2 : 1.6), `${n}: ${(O.pt / L.pt).toFixed(2)}x`);
    const X = [F.x + F.w - CLOSE - 6, F.y + F.h - CLOSE - 6, F.x + F.w - 6, F.y + F.h - 6], M = [S.x + S.w - MARK - 5, S.y + S.h - MARK - 5, S.x + S.w - 5, S.y + S.h - 5];
    for (const [Q, B, what] of [[O, X, 'the X'], [L, M, 'the mark']]) for (let x = B[0]; x <= B[2] + 0.1; x += 2) for (let y = B[1]; y <= B[3] + 0.1; y += 2) { const q = offTable(L.put.ne, unproject(Q, x, y)); assert.ok(lines.ne.every(o => away(o, q[0], q[1]) > 0), `${n}: ${what} over open sea only`); }
    for (const key of SMALL) { const b = boxOf(ne(O, L, key)); assert.ok(b[0] >= F.x && b[2] <= F.x + F.w && b[1] >= F.y && b[3] <= F.y + F.h, `${n}: ${key} whole in it`); assert.ok(b[2] < X[0] || b[3] < X[1], `${n}: ${key} clear of the X`); }
  }
  const L = layout(usa, IPHONE), size = k => { const b = boxOf(ne(L.open, L, k)); return [Math.round(b[2] - b[0]), Math.round(b[3] - b[1])]; }; for (const [k, w, h] of [['CT', 72, 52], ['RI', 28, 35], ['DE', 29, 73]]) { const [a, b] = size(k); assert.ok(a >= w - 1 && b >= h - 1, `${k} ${a} x ${b}, asked for ${w} x ${h}`); } console.log(`     402x700, open: ${SMALL.map(k => `${k} ${size(k).join(' x ')}`).join(', ')}`);
});
test('THE FINGER: every state is found at its own middle, at every phone: on the big map, and the eight in the open box; the nearest one always; the lens brings the crowded middle within reach', () => {
  for (const v of BOXES) {
    const L = layout(usa, v), O = L.open; for (const s of STATES) { const q = placeOf(L, usa, s.key), small = usa.states[s.key].ne, p = project(small ? O : L, q.at); assert.equal(small ? pick(O, usa, lines, p[0], p[1], 'ne') : pick(L, usa, lines, p[0], p[1]), s.key, `${v.w}: ${s.key}`); const b = unproject(L, ...project(L, q.at)); assert.ok(Math.hypot(b[0] - q.at[0], b[1] - q.at[1]) < 1e-6); }
    // (on the big map each of the eight is there too, on its own land: a finger on it opens the box. Nothing in the small box is ever meant)
    for (const k of SMALL) { const p = project(L, onTable(L.put.main, usa.states[k].label)); assert.equal(pick(L, usa, lines, p[0], p[1]), k, `${v.w}: ${k} on the big map`); }
    // (between any two states there is no dead spot: along a line across the lower 48 every point means somebody; the open sea in the box means nobody)
    for (let x = 40; x < v.w - 60; x += 6) assert.ok(pick(L, usa, lines, x, L.main[2] + (L.main[3] - L.main[2]) * 0.42), `${x}`); assert.equal(pick(O, usa, lines, O.frame.x + O.frame.w - 60, O.frame.y + O.frame.h * 0.8, 'ne'), null, `${v.w}: open sea`);
    const p = project(L, usa.states.KY.label), Z = lens(L, p[0], p[1], LENS), z = project(Z, usa.states.KY.label); assert.ok(Math.hypot(z[0] - p[0], z[1] - p[1]) < 0.5, 'the place under the finger stays under it'); assert.ok(Math.abs(Z.pt / L.pt - LENS) < 1e-9);
    const room = {}, count = (Q, on, y0, y1, all) => { for (let x = 1; x < v.w; x += 2) for (let y = y0; y < y1; y += 2) { const k = pick(Q, usa, lines, x, y, on); if (k && !!usa.states[k].ne === all) room[k] = (room[k] || 0) + 4; } }; count(L, 'map', v.top, v.bottom, false); count(O, 'ne', O.frame.y, O.frame.y + O.frame.h, true);      // (each state's own ground, pt²)
    const rooms = STATES.map(s => [s.key, Math.sqrt(room[s.key]), usa.states[s.key].ne]).sort((a, b) => a[1] - b[1]); for (const [k, m, small] of rooms) assert.ok(m * (small ? 1 : LENS) >= 35.5, `${v.w}: ${k} ${m.toFixed(1)}`); if (v.w !== 430) console.log(`     ${v.w}x${v.h}: the least ground: ${rooms.slice(0, 9).map(q => `${q[0]} ${q[1].toFixed(0)}`).join(', ')}`);
  }
});
const rnd = seed => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
/** THE REACH: how often (of 360 taps, a degree apart) a tap `d` pt off a state's place means it, in the open box. From its name's place, and from the middle of its land */
const heart = (Q, L, k) => { let x = 0, y = 0, n = 0; const b = boxOf(ne(Q, L, k)); for (let i = b[0]; i <= b[2]; i += 1) for (let j = b[1]; j <= b[3]; j += 1) { const q = offTable(L.put.ne, unproject(Q, i, j)); if (away(own(k, 'ne'), q[0], q[1]) < 0) { x += i; y += j; n++; } } return [x / n, y / n]; };
const rate = (Q, c, k, d) => { let hit = 0; for (let a = 0; a < 360; a++) if (pick(Q, usa, lines, c[0] + Math.cos(a / 57.29578) * d, c[1] + Math.sin(a / 57.29578) * d, 'ne') === k) hit++; return Math.round(hit / 3.6); };
/** THE LAND: every point of a state's own land on the page (a point apart): how many mean it, how many somebody else and whom, and does any point deeper than `deep` inside it */
const ground = (Q, L, k, deep, by = 1) => { const b = boxOf(ne(Q, L, k)), scale = Math.hypot(L.put.ne[0], L.put.ne[1]) * Q.pt, r = { all: 0, own: 0, lost: 0, to: {} }; for (let x = b[0]; x <= b[2]; x += by) for (let y = b[1]; y <= b[3]; y += by) { const q = offTable(L.put.ne, unproject(Q, x, y)), d = away(own(k, 'ne'), q[0], q[1]) * scale; if (d >= 0) continue; const w = pick(Q, usa, lines, x, y, 'ne'); r.all++; if (w === k) r.own++; else { r.to[w] = (r.to[w] || 0) + 1; if (d < -deep) r.lost++; } } return r; };
test('THE REACH in the open box: 12 pt off Rhode Island\'s or Delaware\'s middle still means them, every time; every one of the eight is found from its name\'s place and from the middle of its land', () => {
  for (const v of BOXES) {
    const L = layout(usa, v), O = L.open, row = SMALL.map(k => { const at = project(O, onTable(L.put.ne, usa.states[k].label)), mid = heart(O, L, k); return [k, rate(O, at, k, 12), rate(O, mid, k, 12), rate(O, mid, k, 6)]; });
    console.log(`     ${v.w}x${v.h}, 12 pt off the name's place / the land's middle: ${row.map(([k, a, b]) => `${k} ${a} / ${b}`).join(' · ')}`);
    for (const [k, a, b, c] of row) { assert.ok(a >= 95, `${v.w}: ${k} ${a}`); assert.equal(c, 100, `${v.w}: ${k}, 6 pt off its middle`); if (k === 'RI' || k === 'DE') assert.deepEqual([a, b], [100, 100], `${v.w}: ${k}`); else if (k !== 'MA') assert.ok(b >= 95, `${v.w}: ${k} ${b}`); }      // (Massachusetts: Cape Cod pulls the middle of its land down to its south coast)
  }
});
test('THE LAND IS ITS OWNER\'S: in the open box a tap more than 4 pt inside Massachusetts, Connecticut, New Jersey or Maryland always means it, and nine of ten points of their land do (Rhode Island + Delaware took 10 to 17 of 100)', () => {
  assert.deepEqual({ ...OWN }, { MA: 4, CT: 4, NJ: 4, MD: 4 });
  for (const v of BOXES) {
    const L = layout(usa, v), row = SMALL.map(k => [k, ground(L.open, L, k, 4)]), pc = r => Math.round(100 * r.own / r.all);
    console.log(`     ${v.w}x${v.h}, its own land: ${row.map(([k, r]) => `${k} ${pc(r)}`).join(' · ')}`);
    for (const [k, r] of row) { if (OWN[k]) { assert.equal(r.lost, 0, `${v.w}: ${k} loses ${r.lost} points deeper than 4 pt ${JSON.stringify(r.to)}`); assert.ok(pc(r) >= 90, `${v.w}: ${k} ${pc(r)}`); } else assert.ok(pc(r) >= 95, `${v.w}: ${k} ${pc(r)}`); }
  }
});
test('THE ZOOM IN THE BOX (FIX 2): taps within 20 pt of Rhode Island\'s middle mean it 95 times in 100, held or pinched; a state\'s own land is its own as before; 200 taps round each of the eight land on it', () => {
  for (const v of BOXES) for (const k of [LENS, ZOOM]) {
    const L = layout(usa, v), O = L.open, row = [], r = rnd(7); for (const key of SMALL) {
      const c = heart(O, L, key), Z = lens(O, c[0], c[1], k), land = ground(Z, L, key, 4, 3), at = project(Z, onTable(L.put.ne, usa.states[key].label)); let miss = 0; for (let i = 0; i < 200; i++) { const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 9; if (pick(Z, usa, lines, at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d, 'ne') !== key) miss++; }
      assert.equal(miss, 0, `${v.w} ${k}x: ${key}`); if (OWN[key]) assert.equal(land.lost, 0, `${v.w} ${k}x: ${key} loses land`); assert.ok(land.own / land.all >= 0.9, `${v.w} ${k}x: ${key} ${land.own / land.all}`);
      let hit = 0; for (let i = 0; i < 1000; i++) { const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 20; if (pick(Z, usa, lines, c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, 'ne') === key) hit++; } row.push(`${key} ${Math.round(hit / 10)}`); if (key === 'RI') assert.ok(hit >= 950, `${v.w} ${k}x: Rhode Island ${hit / 10}`);
    } console.log(`     ${v.w}x${v.h}, ${k}x, taps within 20 pt of the land's middle: ${row.join(' · ')}`);
  }
});
test('THE FADE (a capital is asked): the Northeast\'s sheet has no edge there, it fades out, and never through one of the eight, nor over Alaska', () => {
  const src = readFileSync(new URL('../js/games/borderline/glsl-flat.js', import.meta.url), 'utf8'), wide = Number(/float o = ([\d.]+) \* uSoft/.exec(src)[1]), edge = Number(/vec2\(mix\(0\.004, ([\d.]+), uSoft\)\)/.exec(src)[1]), s = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  for (const v of BOXES) { const L = layout(usa, v), G = L.glass, there = q => s((q[0] - G[0] + wide) / edge) * s((q[1] - G[1] + wide) / edge) * s((G[2] - q[0] + wide) / edge) * s((G[3] - q[1] + wide) / edge), points = (sheet, key) => lines[sheet].filter(o => !key || o.key === key).flatMap(o => o.rings.flatMap(r => Array.from({ length: r.length / 2 }, (_, i) => there(onTable(L.put[sheet], [r[i * 2], r[i * 2 + 1]])))));
    for (const k of SMALL) assert.ok(Math.min(...points('ne', k)) > 0.98, `${v.w}x${v.h}: ${k} ${Math.min(...points('ne', k))}`); assert.equal(Math.max(...points('ak')), 0, `${v.w}x${v.h}: over Alaska`); }
});
test('TAPS ARE FAIR: 200 taps round the middle of each of the twelve smallest states land on it, at 390 and 375 (the eight: in the open box)', () => {
  const twelve = [...STATES].sort((a, b) => usa.states[a.key].area - usa.states[b.key].area).slice(0, 12).map(s => s.key); for (const k of SMALL) assert.ok(twelve.includes(k), k);
  for (const v of [VIEWS[0], VIEWS[3]]) { const L = layout(usa, v), r = rnd(7), bad = []; for (const key of twelve) { const small = usa.states[key].ne, Q = small ? L.open : L, c = project(Q, placeOf(L, usa, key).at); let miss = 0; for (let i = 0; i < 200; i++) { const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 9; if (pick(Q, usa, lines, c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, small ? 'ne' : 'map') !== key) miss++; } if (miss) bad.push(`${key} ${miss}`); } assert.deepEqual(bad, [], `${v.w}`); }
});
test('the sheets\' own sums: off the table and on again', () => { const L = layout(usa, VIEWS[0]); for (const p of Object.values(L.put)) { const q = offTable(p, onTable(p, [0.12, -0.07])); assert.ok(Math.hypot(q[0] - 0.12, q[1] + 0.07) < 1e-9); } });
test('THE WRONG CITY always has its pin: one that would stand on the capital\'s steps aside, the way it lies, as far as it must and no farther', () => {
  assert.deepEqual(apart([100, 100], [160, 100]), [160, 100]); assert.deepEqual(apart([100, 100], [106, 100]), [100 + PINS, 100]); assert.deepEqual(apart([100, 100], [100, 97]), [100, 100 - PINS]);
  assert.deepEqual(apart([100, 100], [100, 100]), [100, 100 + PINS]); assert.equal(apart([1, 1], null), null); assert.deepEqual(apart(null, [5, 5]), [5, 5]);
});

test('A CAPITAL\'S NAME ENDS OVER THE PANEL (Dec 27): as it stood where it fits; a hair up, else beside its dot, else over it; never off the page', () => {
  const A = { w: 110, hh: 48 }, W = { w: 120, hh: 40 }, floor = 500, wide = 375; assert.deepEqual(toldNames([180, 200], [190, 300], A, W, true, floor, wide), { up: true, city: null, wrong: null }); assert.deepEqual(toldNames([180, 200], null, A, W, false, floor, wide), { up: true, city: null, wrong: null });
  assert.deepEqual(clearOf({ at: [190, 443], w: 120, h: 40, off: 11 }, null, floor, wide), [190, 9], 'two points too low: two points up'); assert.equal(toldNames([180, 480], [190, 300], A, W, true, floor, wide).up, false); assert.ok(toldNames([180, 480], [190, 300], A, W, true, floor, wide).city, 'the right one too, when it is the lower one');
  let n = 0, meets = 0, covers = 0; for (let x = 12; x < wide - 11; x += 9) for (let y = 380; y <= floor - LOW; y += 7) for (const [dx, dy] of [[0, -20], [-14, -15], [60, -40], [-90, -70], [130, -4], [0, -160]]) {
    const a = [x + dx, y + dy]; if (a[0] < 6 || a[0] > wide - 6) continue; const P = toldNames(a, [x, y], A, W, true, floor, wide), mid = (v, w) => Math.max(w / 2 + 8, Math.min(wide - w / 2 - 8, v)), s = P.wrong || [mid(x, W.w), 11], b = [s[0] - W.w / 2, y + s[1], s[0] + W.w / 2, y + s[1] + W.hh], m = mid(a[0], A.w), o = [m - A.w / 2, a[1] - 15 - A.hh, m + A.w / 2, a[1] - 15], hit = (p, q) => p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3], at = `${x},${y} beside ${a}`; n++;
    assert.ok(b[3] <= floor - LOW + 1e-6, `${at}: ends at ${b[3]}`); assert.ok(b[0] >= 7.99 && b[2] <= wide - 7.99, `${at}: off the page`); if (P.wrong && hit(b, o)) meets++; if (P.wrong && hit(b, [x - 3, y - 3, x + 3, y + 3])) covers++;
  } assert.ok(n > 2000 && covers <= 1 && meets < n * 0.04, `${n} made-up pairs of dots, down to the very edge: ${meets} names touch, ${covers} on its own dot (the real ones, none: borderline-checks.mjs#low)`);
});

test('"YOUR PICK" NEVER LIES ON THE ASKED STATE (Ben, Dec 26): every two neighbours on the big map, at every phone: off the asked state and off its name, whole on the page, clear of the box; off its state it has a line that ends in it, never over the asked one', () => {
  const near = new Map(), on = (Q, key, x, y, up) => { let p = unproject(Q, x, y); if (up) { const q = project(Q, p, HIGH_); p = unproject(Q, 2 * x - q[0], 2 * y - q[1]); } p = offTable(Q.put.main, p); return away(own(key, 'main'), p[0], p[1]) < 0; }, HIGH_ = 0.034; let n = 0, wires = 0;
  for (const v of [{ w: 402, h: 700, top: 56, bottom: 502 }, { w: 375, h: 667, top: 56, bottom: 469 }, { w: 390, h: 844, top: 56, bottom: 605 }]) {
    const Q = layout(usa, v), g = createGround({ Q, sheets: ['main', 'ak', 'hi'], lines, put: Q.put }), main = STATES.map(s => s.key).filter(k => !usa.states[k].ne && usa.states[k].sheet === 'main'), F = Q.frame;
    for (const a of main) for (const p of main) {
      const id = `${a} ${p}`; if (a === p) continue; if (!near.has(id)) { const A_ = own(a, 'main'), P_ = own(p, 'main'); near.set(id, A_.rings.some(r => { for (let i = 0; i < r.length; i += 2) if (away(P_, r[i], r[i + 1]) < 0.002) return true; return false; })); } if (!near.get(id)) continue;
      const wide = (k, px) => stateBy(k).name.length * px, t = { w: Math.max(66, wide(p, 11)), hh: 37 }, up = project(Q, onTable(Q.put.main, usa.states[a].label), HIGH_), w = wide(a, 7.6), name = [up[0] - w / 2, up[1] - 7, up[0] + w / 2, up[1] + 7], plated = n % 2 === 0;
      const run = placePick({ g, t, pick: p, asked: a, label: project(Q, onTable(Q.put.main, usa.states[p].label)), name, plated, bounds: [8, v.top + 4, v.w - 8, v.bottom - 2], shut: [[F.x - 4, F.y - 4, F.x + F.w + 8, F.y + F.h + 8]] }); let q; do q = run.next(); while (!q.done); const R = q.value, what = `${v.w} ${a} asked, ${p} picked`; n++;
      assert.ok(R, `${what}: no place`); const B = [R.at[0] - t.w / 2, R.at[1] - t.hh / 2, R.at[0] + t.w / 2, R.at[1] + t.hh / 2]; assert.ok(B[0] >= 8 && B[2] <= v.w - 8 && B[1] >= v.top + 4 && B[3] <= v.bottom - 2 && !(B[2] > F.x - 4 && B[3] > F.y - 4), `${what}: ${B}`); assert.ok(!(B[0] < name[2] && B[2] > name[0] && B[1] < name[3] && B[3] > name[1]), `${what}: on its name`);
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 5; j++) { const x = B[0] + t.w * i / 12, y = B[1] + t.hh * j / 5; assert.ok(!on(Q, a, x, y, false) && !on(Q, a, x, y, true), `${what}: on the asked state`); }
      if (R.line) { wires++; const [x0, y0, x1, y1] = R.line; assert.ok(on(Q, p, x1, y1, false), `${what}: the dot is not in its state`); assert.ok(x1 + DOT / 2 < B[0] || x1 - DOT / 2 > B[2] || y1 + DOT / 2 < B[1] || y1 - DOT / 2 > B[3], `${what}: the dot under its own name`); for (let i = 0; i <= 20; i++) assert.ok(!on(Q, a, x0 + (x1 - x0) * i / 20, y0 + (y1 - y0) * i / 20, true), `${what}: the line over the asked state`); }
    }
  }
  assert.ok(n > 400 && wires > 150, `${n} placed, ${wires} lines`); assert.equal(HIDES, 1 / 3); assert.equal(DOT, 6);
});
test('one that still waits is never covered, and the place is worked out in small pieces', () => {
  const v = { w: 402, h: 700, top: 56, bottom: 502 }, Q = layout(usa, v), g = createGround({ Q, sheets: ['main'], lines, put: Q.put }), waits = ['MO', 'MS', 'OK'], run = placePick({ g, t: { w: 88, hh: 37 }, pick: 'AR', asked: 'LA', waits, label: project(Q, onTable(Q.put.main, usa.states.AR.label)), bounds: [8, 60, 394, 500] }); let q, steps = 0; do { q = run.next(); steps++; } while (!q.done);
  const [x, y] = q.value.at; assert.equal(q.value.over, false); assert.ok(steps >= 5, `${steps}`); for (const k of [...waits, 'LA']) for (let i = 0; i <= 16; i++) for (let j = 0; j <= 8; j++) { const p = offTable(Q.put.main, unproject(Q, x - 44 + 88 * i / 16, y - 18.5 + 37 * j / 8)); assert.ok(away(own(k, 'main'), p[0], p[1]) >= 0, k); }
});
test('THE NAMES WHILE YOU PLACE THEM: on their state, over water or over one that is not placed; never on a placed one, on another name, off the page; the same places whoever is asked and in whatever order', async () => {
  const nameOf = k => STATES.find(s => s.key === k).name; let x = 11, own = 0, sea = 0, land = 0, none = 0, all = 0; const dice = n => (x = (x * 48271) % 2147483647) % n;
  for (const [w, h, bottom] of [[375, 667, 469], [402, 700, 502], [430, 932, 693]]) {
    const Q = layout(usa, { w, h, top: 68, bottom }), F = Q.frame, P = Object.fromEntries(['main', 'box'].map(k => [k, createGround({ Q, sheets: k === 'main' ? ['main', 'ak', 'hi'] : ['ne'], lines, put: Q.put })])), keys = Object.keys(usa.states), base = h <= 740 ? 15.5 : 16.5;
    const seated = (kind, on, plated) => { const list = on.filter(([k]) => (kind === 'main') === !usa.states[k].ne).map(([key, name]) => { const s = usa.states[key], at = project(Q, onTable(Q.put[kind === 'main' ? s.sheet : 'ne'], s.label), HIGH); return { key, w: name.length * base * 0.47, hh: base * 0.92, px: base, at, rise: project(Q, onTable(Q.put[kind === 'main' ? s.sheet : 'ne'], s.label), 0)[1] - at[1] }; }); const it = seatNames({ g: P[kind], list, placed: on.map(o => o[0]), plated, sea: kind === 'main' ? 14 : 40, bounds: kind === 'main' ? [8, 72, w - 8, bottom - 2] : [F.x + 3, F.y + 3, F.x + F.w - 3, F.y + F.h - 3], shut: kind === 'main' ? [[F.x - 4, F.y - 4, F.x + F.w + 8, F.y + F.h + 8]] : [] }); for (;;) { const r = it.next(); if (r.done) return [r.value, list]; } };
    for (let n = 0; n < 60; n++) {
      const pool = [...keys], on = Array.from({ length: 5 }, () => pool.splice(dice(pool.length), 1)[0]).map((k, i, a) => [k, nameOf(n % 3 ? k : a[(i + 1) % 5])]); for (const kind of ['main', 'box']) {
        const plated = n % 5 === 4, [S, list] = seated(kind, on, plated), B = []; for (const o of list) { all++; const q = S.get(o.key); if (!q) { none++; continue; } const b = [q.x - q.w / 2, q.y - q.hh / 2, q.x + q.w / 2, q.y + q.hh / 2], say = `${w} ${kind}: ${on.map(a => a.join('=')).join(', ')}: ${o.key}`; assert.ok(q.px >= LEAST, say); assert.ok(b[0] >= (kind === 'main' ? 8 : F.x + 3) && b[2] <= (kind === 'main' ? w - 8 : F.x + F.w - 3) && b[1] >= (kind === 'main' ? 72 : F.y + 3) && b[3] <= (kind === 'main' ? bottom - 2 : F.y + F.h - 3), `${say}: on the page`);
          for (const c of B) assert.ok(b[0] >= c[2] || c[0] >= b[2] || b[1] >= c[3] || c[1] >= b[3], `${say}: on another name`); B.push(b); for (const [k] of on) if (k !== o.key && P[kind].has(k)) assert.equal(P[kind].count(P[kind].sums([P[kind].cells(k, true)]), b[0] + 1, q.on ? q.y - q.px * 0.36 : b[1] + 1, b[2] - 1, q.on ? q.y + q.px * 0.36 : b[3] - 1), 0, `${say}: on ${k}, placed too`);
          if (q.on) own++; else if (P[kind].count(P[kind].land(), ...b) === 0) sea++; else land++; }
        const turned = [...on].reverse(), [T] = seated(kind, turned, plated); assert.deepEqual([...T].sort((a, b) => (a[0] < b[0] ? -1 : 1)), [...S].sort((a, b) => (a[0] < b[0] ? -1 : 1)), 'the order they were placed in changes nothing');
      }
    }
  }
  assert.ok(none === 0 && own > 90 && sea > 200 && land > 120, `${all}: ${own} on their own, ${sea} over water, ${land} over a free one, ${none} without a place`);
  // who asks for it hands over the placed states and their names, and nothing else: the five never get there
  const code = readFileSync(new URL('../js/games/borderline/america.js', import.meta.url), 'utf8'), at = code.indexOf('function* seatAll(on)'), body = code.slice(at, code.indexOf('function seatOf(', at)); assert.ok(at > 0 && !/\br\.|run\b|states\.map|\.order/.test(body), 'seatAll knows the placed ones only'); assert.match(code, /seatAll\(r\.find\.put\.map\(\(key, i\) => key && \{ key, name: r\.states\[i\]\.name, tag: `s\$\{i\}` \}\)\.filter\(Boolean\)\)/);
});
