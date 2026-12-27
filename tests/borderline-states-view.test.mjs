// BORDERLINE — THE 50 STATES, EVERY VIEW OF EVERY STATE (js/games/borderline/states-view.js; docs/borderline.md "THE 50 STATES"): PURE. On three phones: whole on the free page and at least 40 pt, wherever the fingers go it stays on the page, the light's jumps give nothing away, the end's America
// stands over the number. The panel's height on each phone is the real page's (borderline-states-checks.mjs reads the same).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseBin, sheetsOf } from '../js/games/borderline/maps.js';
import { createGround } from '../js/games/borderline/pick-spot.js';
import { layout, outlines, placeOf, project, onTable } from '../js/games/borderline/table.js';
import { at, frameIn, askView, stateBox, limits, jumps, endView, nameSpot, JUMPS, IN } from '../js/games/borderline/states-view.js';
import { createFlatHand } from '../js/games/borderline/states-hand.js';
import { STATES } from '../js/games/borderline/states.js';
import { rng } from '../js/games/borderline/questions.js';

const A = new URL('../assets/borderline/', import.meta.url), usa = JSON.parse(readFileSync(new URL('usa.json', A), 'utf8')), buf = readFileSync(new URL('usa.bin', A)), lines = outlines(usa, sheetsOf(parseBin(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)), Object.keys(usa.sheets))), KEYS = Object.keys(usa.states), SMALL = ['CT', 'DE', 'MA', 'MD', 'NH', 'NJ', 'RI', 'VT'];
const PHONES = [[375, 667, 469], [402, 700, 502], [430, 932, 693]].map(([w, h, bottom]) => ({ w, h, bottom, say: `${w} x ${h}`, L: layout(usa, { w, h, top: 68, bottom }) })), frame = (P, v) => (v.box ? P.L.open.frame : { x: 0, y: 68, w: P.w, h: P.bottom - 68 }), out = (B, F, air = 0.5) => max(F.x - B[0], B[1] - F.x - F.w, F.y - B[2], B[3] - F.y - F.h) > air, { max, min, round, hypot } = Math;

test('EVERY STATE on 375 x 667, 402 x 700 and 430 x 932: whole on the free page, at least 40 pt on its longer side; the box for the eight small ones alone, 1.5 times for all the others', () => {
  for (const P of PHONES) for (const k of KEYS) {
    const v = askView(P.L, usa, lines, k), B = stateBox(v.Q, usa, lines, k), G = stateBox(v.Q, usa, lines, k, 0); assert.equal(v.box, SMALL.includes(k), k); assert.ok(!out(B, frame(P, v)), `${P.say} ${k}: whole ${B.map(round)}`); assert.ok(max(G[1] - G[0], G[3] - G[2]) >= 40, `${P.say} ${k}: ${round(max(G[1] - G[0], G[3] - G[2]))} pt`); if (!v.box) assert.ok(Math.abs(v.Q.pt / P.L.pt - IN) < 0.01, `${P.say} ${k}: ${v.Q.pt / P.L.pt}`);
  }
});
test('THE FINGERS: at no place they reach does the state leave the free page; all the way out there is one place alone, the whole map\'s own', () => {
  for (const P of PHONES) for (const k of KEYS) {
    const v = askView(P.L, usa, lines, k), M = limits(P.L, usa, lines, v), F = frame(P, v); assert.ok(M.least < M.start.dist && M.most >= M.start.dist, k); for (const d of [M.least, M.start.dist, (M.start.dist + M.most) / 2, M.most]) for (const [x, y] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.6], [0.4, 0.4], [-0.4, -0.4]]) { const p = M.hold({ ...M.from(d), px: M.start.px + x, py: M.start.py + y }); assert.ok(!out(M.boxAt(p), F, 1), `${P.say} ${k} at ${(d / M.start.dist).toFixed(2)}, ${x} ${y}`); if (d === M.most && M.deep) assert.ok(hypot(p.px - M.whole.px, p.py - M.whole.py) < 2e-3, `${P.say} ${k}: all the way out, pulled ${x} ${y}`); }
  }
});
test('THE HAND itself, a thousand rough gestures: every frame the state is on the page, and the way back ends at the start, to the number, inside 280 ms', () => {
  const r = rng('hand'); let n = 0; for (let j = 0; j < 100; j++) {
    const P = PHONES[j % 3], k = KEYS[(j * 7) % 50], v = askView(P.L, usa, lines, k), M = Object.assign(limits(P.L, usa, lines, v), { table: P.L }), F = frame(P, v), H = createFlatHand(false); let t = 0; const step = () => { t += 16; const p = H.frame(t); if (p) { n++; assert.ok(!out(M.boxAt(p), F, 1.5), `${P.say} ${k}: ${M.boxAt(p).map(round)}`); } return p; }; H.open(M, M.start); step();
    for (let g = 0; g < 10; g++) { const two = r() < 0.5, a = [r() * P.w, 80 + r() * 300], b = [r() * P.w, 80 + r() * 300]; H.down(1, ...a, t); if (two) H.down(2, ...b, t); for (let i = 0; i < 8; i++) { a[0] += (r() - 0.5) * 90; a[1] += (r() - 0.5) * 90; H.move(1, ...a, t); if (two) { b[0] += (r() - 0.5) * 90; b[1] += (r() - 0.5) * 90; H.move(2, ...b, t); } step(); } H.up(1, t); step(); if (two) H.up(2, t); step(); }
    H.close(t); const at = t; let p = null; while (H.away) { p = step() || p; assert.ok(t - at < 320, 'the way back ends'); } for (const z of ['px', 'py', 'dist', 'tilt', 'sy']) assert.equal(p[z], M.start[z], `${k}: ${z}`);
  } assert.ok(n > 9000);
});
test('THE LIGHT: seven jumps over any of the fifty, slower and slower, never on the one it lands on, at most one small one; the same on every phone; the round\'s own five come no more often than others', () => {
  const seen = {}, five = ['CO', 'TX', 'RI', 'AK', 'OH']; let own = 0, all = 0; for (let j = 0; j < 2000; j++) { const goal = five[j % 5], J = jumps(usa, goal, `s${j}`, 900); assert.equal(J.length, JUMPS); assert.ok(J.every(q => q.key !== goal && q.at >= 0 && q.at < 900) && new Set(J.map(q => q.key)).size === JUMPS && J.filter(q => SMALL.includes(q.key)).length <= 1); const gap = J.map((q, i) => (J[i + 1] ? J[i + 1].at : 900) - q.at); gap.slice(1).forEach((g, i) => assert.ok(g >= gap[i] - 1e-6, `slower: ${gap.map(round)}`)); for (const q of J) { seen[q.key] = (seen[q.key] || 0) + 1; all++; if (five.includes(q.key)) own++; } if (j < 20) assert.deepEqual(J, jumps(usa, goal, `s${j}`, 900)); }
  assert.equal(Object.keys(seen).length, 50); assert.ok(own / all < 0.13, `the five of the round: ${(own / all * 100).toFixed(1)} % of the places`);
});
test("THE NORTHEAST'S BOX: at rest exactly the layout's own frame, whole on the page; at the end it stands on the page too, inside what the end leaves the map", () => {
  for (const P of PHONES) { const F = frameIn(at(P.L, P.L.pose)); for (const k of ['x', 'y', 'w', 'h']) assert.ok(Math.abs(F[k] - P.L.frame[k]) < 0.01, `${P.say} ${k}: ${F[k]}, not ${P.L.frame[k]}`); assert.ok(F.x > 0 && F.x + F.w < P.w && F.y + F.h < P.L.view.bottom); const bottom = P.h * 0.48, E = endView(P.L, usa, 76, bottom).F; assert.ok(E.x >= 7 && E.x + E.w <= P.w - 7 && E.y + E.h <= bottom + 0.5, `${P.say}, the end: ${E.x + E.w}, ${E.y + E.h}`); }
});
test('THE END: all of America, its four pieces, between the header and the number', () => {
  for (const P of PHONES) { const top = 76, bottom = P.h * 0.48, Q = endView(P.L, usa, top, bottom); for (const s of ['main', 'ak', 'hi', 'ne']) for (const q of usa.sheets[s].frame) { const [x, y] = project(Q, onTable(P.L.put[s], q)); assert.ok(x >= 7 && x <= P.w - 7 && y >= top - 2 && y <= bottom + 2, `${P.say} ${s}: ${round(x)}, ${round(y)}`); } }
});
test('THE REVEAL: a name that does not stand on its own state stands over water or over a state that was no answer: never over one of the three that stood there with it', () => {
  let own = 0, off = 0, sea = 0; for (const P of PHONES) for (const k of ['WV', 'NH', 'RI', 'CT', 'DE', 'NJ', 'SC', 'MS', 'MA', 'MD', 'VT', 'KY', 'IN']) {
    const v = askView(P.L, usa, lines, k), F = v.box ? P.L.open.frame : null, bounds = F ? [F.x + 5, F.y + 5, F.x + F.w - 5, F.y + F.h - 5] : [8, 74, P.w - 8, P.bottom - 6], g = createGround({ Q: v.Q, sheets: [v.sheet], lines, put: P.L.put, big: v.box }), label = project(v.Q, placeOf(P.L, usa, k).at), name = STATES.find(s => s.key === k).name, of = px => ({ px, w: name.length * px * 0.46, h: Math.round(px * 0.95) }), most = name.length > 11 ? [28, 24, 21] : [34, 28, 24], B = stateBox(v.Q, usa, lines, k, 0), sizes = !v.box && of(most[0]).w > B[1] - B[0] ? [22, 18].map(of) : most.map(of);
    const mid = q => { const b = stateBox(v.Q, usa, lines, q, 0); return hypot((b[0] + b[1]) / 2 - label[0], (b[2] + b[3]) / 2 - label[1]); }, near = g.keys.filter(q => q !== k).sort((a, b) => mid(a) - mid(b)).slice(0, 5);
    for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) { const wrongs = [near[a], near[b], near[c]], o = nameSpot({ g, key: k, label, sizes, bounds, wrongs }); assert.ok(o, `${P.say} ${k}`); if (o.on) { own++; continue; } off++; const box = [o.x - o.w / 2, o.y - o.h / 2, o.x + o.w / 2, o.y + o.h / 2], share = q => g.count(g.sums([g.cells(q, false)]), ...box) / (o.w * o.h / 4); if (g.count(g.land(), ...box) === 0) sea++; for (const q of wrongs) assert.ok(share(q) < 0.06, `${P.say}: ${name} over ${q}, one of its answers (${share(q).toFixed(2)})`); }
  } assert.ok(own > 90 && off > 90 && sea > 30, `${own} on their own, ${off} beside, ${sea} of them over water alone`);
});
