// BORDERLINE — STUDY FOR THE 50 STATES, THE PICTURE'S OWN NUMBERS (js/games/borderline/states-study.js; docs/borderline.md "STUDY FOR THE 50"): PURE. Who wears a name and where, the finish's open box, the lab's own first state, and that a match and the daily never load any of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseBin, sheetsOf } from '../js/games/borderline/maps.js';
import { layout, outlines, project, onTable, within } from '../js/games/borderline/table.js';
import { endView, stateBox } from '../js/games/borderline/states-view.js';
import { landSpot, namesOn, openTo, UP, OUT, INTO, HOP, TURN } from '../js/games/borderline/states-study.js';
import { createGround } from '../js/games/borderline/pick-spot.js';
import { nextKey, partly, readStudy, WAY, TURN as TURN_MS } from '../js/games/borderline/study.js';
import { rng } from '../js/games/borderline/questions.js';
import { PRELOAD } from '../js/games/preload-graph.js';

const A = new URL('../assets/borderline/', import.meta.url), usa = JSON.parse(readFileSync(new URL('usa.json', A), 'utf8')), buf = readFileSync(new URL('usa.bin', A)), lines = outlines(usa, sheetsOf(parseBin(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)), Object.keys(usa.sheets))), KEYS = Object.keys(usa.states), SMALL = KEYS.filter(k => usa.states[k].ne);
const PHONES = [[375, 667, 469], [402, 700, 502], [430, 932, 693]].map(([w, h, bottom]) => ({ w, h, bottom, say: `${w} x ${h}`, L: layout(usa, { w, h, top: 68, bottom }) })), all = job => { for (;;) { const v = job.next(); if (v.done) return v.value; } };
/** Saira Condensed 700, near enough: 0.46 of its size a letter */
const wide = (t, px) => t.length * px * 0.46;

const honest = (N, Q, F, say, open) => {
  for (const [k, n] of N) { assert.ok(n.px >= 12, `${say} ${k}: ${n.px} pt`); assert.equal(within(F, n.x, n.y), open || !!usa.states[k].ne, `${say} ${k}: the small ones only in the box, the others only on the big map`); const w = Math.max(...n.lines.map(t => wide(t, n.px))), B = open ? boxOn(Q, k) : stateBox(Q, usa, lines, k, 0); assert.ok(n.x - w / 2 >= B[0] - 1 && n.x + w / 2 <= B[1] + 1, `${say} ${k}: "${n.lines.join(' ')}" on its own land`); const t = n.lines.join(' '); assert.ok(t === k || t.length > 2, t); }
  const L = [...N].map(([k, n]) => ({ k, x: n.x, y: n.y, w: Math.max(...n.lines.map(t => wide(t, n.px))), h: n.lines.length * n.px * 0.8 })); for (const a of L) for (const b of L) if (a !== b) assert.ok(Math.abs(a.x - b.x) * 2 >= a.w + b.w - 2 || Math.abs(a.y - b.y) * 2 >= a.h + b.h - 2, `${say}: ${a.k} on ${b.k}`);
};
/** where a state stands on the Northeast's own sheet */
const boxOn = (Q, k) => { const P = lines.ne.find(o => o.key === k).rings.flatMap(r => [...r].reduce((l, v, i) => { if (i & 1) l.at(-1).push(v); else l.push([v]); return l; }, [])).map(p => project(Q, onTable(Q.put.ne, p))), x = P.map(p => p[0]); return [Math.min(...x), Math.max(...x)]; };
test('THE NAMES on the held map and at the finish: 12 pt or more, each on its own land, each once, the small ones in the box alone; most states wear one', () => {
  for (const P of PHONES) {
    const N = all(namesOn(P.L, usa, lines, wide, P.L.frame)); honest(N, P.L, P.L.frame, P.say); assert.ok(N.size >= 34, `${P.say}: ${N.size}`); assert.ok(N.has('TX') && N.has('CA') && N.has('CO'));
    const bottom = Math.round(P.h * 0.65), Q = endView({ ...P.L, view: { ...P.L.view, bottom } }, usa, 66, bottom), M = all(namesOn(Q, usa, lines, wide, Q.F)); honest(M, Q, Q.F, `${P.say}, the finish`); assert.ok(M.size >= 28, `${P.say}, the finish: ${M.size}`);
    const O = openTo({ ...P.L, view: { ...P.L.view, bottom } }, usa, bottom), B = all(namesOn(O, usa, lines, wide, O.frame, true)); honest(B, O, O.frame, `${P.say}, the box open`, true); assert.deepEqual([...B.keys()].sort(), lines.ne.map(o => o.key).sort(), `${P.say}: everybody in the open box wears a name, the big ones too`); for (const k of ['NY', 'PA', 'ME']) assert.ok(B.get(k).lines.join(' ').length > 4, `${P.say}: ${k}, whole`); for (const k of ['FL', 'TN']) for (const [W, w] of [[N, 'held'], [M, 'the finish']]) assert.ok(W.has(k), `${P.say}, ${w}: ${k}`); assert.ok(B.size >= 6, `${P.say}, the box open: ${[...B.keys()]}`);
    assert.ok(O.frame.y + O.frame.h <= bottom + 0.01 && O.frame.y >= 68 && O.frame.x >= 8, 'the open box ends where the map ends'); for (const k of SMALL) { const q = project(O, onTable(P.L.put.ne, usa.states[k].label)); assert.ok(within(O.frame, ...q, -4), `${P.say}: ${k} stands in the open box`); }
  }
});
test('THE OWN NAME in a capital question: the biggest size that stands whole on its land, else none; free ground under it, for the state floats', () => {
  const ring = [0, 0, 100, 0, 100, 40, 0, 40], g = { y0: 0, count: (m, a, b, c, d) => { let n = 0; for (let j = Math.floor(b / 2); j < Math.ceil(d / 2); j++) for (let i = Math.floor(a / 2); i < Math.ceil(c / 2); i++) if (i >= 0 && j >= 0 && i * 2 < 100 && j * 2 < 40) n++; return n; } }, mine = { all: 50 * 20 }, at = widths => landSpot(g, mine, widths.map(([px, w]) => () => [px, w, px]), [50, 20], [0, 0, 400, 400]);
  assert.equal(ring.length, 8); assert.equal(at([[28, 90], [24, 80]]).px, 28); assert.equal(at([[28, 110], [24, 80]]).px, 24); assert.equal(at([[28, 110], [24, 101]]), null); const s = at([[28, 60]]); assert.ok(s.y + 28 * 0.36 + UP <= 40, 'room under it');
  for (const P of PHONES) { const ground = createGround({ Q: P.L, sheets: ['main'], lines, put: P.L.put }), one = ground.sums([ground.cells('TX', false)]), r = landSpot(ground, one, [() => [20, 40, 20]], project(P.L, usa.states.TX.label), [0, 68, P.w, P.bottom]); assert.ok(r, P.say); }
});
test('THE WAYS fit their steps: the camera is there when the choices come', () => {
  assert.equal(WAY.near.spin, OUT.near); assert.equal(WAY.whole.spin, OUT.whole); assert.ok(INTO.near <= WAY.near.drop && INTO.whole <= WAY.whole.drop && HOP <= WAY.near.spin + WAY.near.drop); assert.deepEqual([TURN.wave[0] + TURN.wave[1], TURN.cam[0] + TURN.cam[1]], [1000, 1100]); assert.ok(TURN.cam[0] + TURN.cam[1] <= TURN_MS);
});
test('THE LAB: `&state=` stands first, whatever share is won; the record holds together', () => {
  for (const k of ['RI', 'TX', 'WY']) for (const share of [0, 0.4, 0.98]) { const S = partly('states', share, rng(`${k} ${share}`), k); assert.equal(S.at.key, k); assert.ok(readStudy('states', S), `${k} ${share}`); assert.ok(!S.won.includes(k) && Math.abs(S.won.length - 50 * share) <= 1, `${S.won.length}`); assert.notEqual(nextKey(S), k); }
});
test('A MATCH AND THE DAILY never load it: solo.js alone asks for it, when solo opens', () => {
  const mine = 'js/games/borderline/states-study.js'; assert.ok(PRELOAD.borderline.includes('js/games/borderline/solo.js') && !PRELOAD.borderline.includes(mine)); assert.match(readFileSync('js/games/borderline/solo.js', 'utf8'), /lazyImport\(import\('\.\/states-study\.js'\), '\.\/states-study\.js', import\.meta\.url\)/);
  for (const f of PRELOAD.borderline) if (f !== 'js/games/borderline/solo.js') assert.doesNotMatch(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, ''), /states-study\.js/, f);
});
