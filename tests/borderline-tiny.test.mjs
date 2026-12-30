// BORDERLINE — A TINY PAGE (docs/borderline.md "A TINY PAGE"): PURE. A phone lying on its side, or a page squeezed to a strip, can leave no room at all between the header and the panel: the map of America is laid out as if there were 150 pt then (table.js#ROOM). Before that the camera stood so
// close that a corner had no place on the page, and layout() threw (a real iPhone, Dec 27).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { layout, project, onTable } from '../js/games/borderline/table.js';
import { endView } from '../js/games/borderline/states-view.js';
import { openTo } from '../js/games/borderline/states-study.js';

const usa = JSON.parse(readFileSync(new URL('../assets/borderline/usa.json', import.meta.url), 'utf8')), TOP = 68, PAGES = [[402, 874], [874, 402], [402, 500], [375, 667]], ROOMS = Array.from({ length: 47 }, (_, i) => -200 + i * 10), SHEETS = ['main', 'ak', 'hi', 'ne'];
const each = f => { for (const [w, h] of PAGES) for (const room of ROOMS) f({ w, h, top: TOP, bottom: TOP + room }, `${w} x ${h}, ${room} pt of room`); };
/** every number of a layout, however deep */
function finite(o, say, path = '') { for (const [k, v] of Object.entries(o)) { const at = `${path}.${k}`; if (typeof v === 'number') assert.ok(Number.isFinite(v), `${say}: ${at} = ${v}`); else if (v && typeof v === 'object') finite(v, say, at); } }
/** each map stands the right way up and has a width and a height: its north above its south, its east right of its west */
function upright(Q, L, say, sheets = SHEETS) {
  for (const s of sheets) {
    const [x, y] = usa.sheets[s].mid, r = 0.01, p = (a, b) => project(Q, onTable(L.put[s], [a, b])), n = p(x, y + r), z = p(x, y - r), e = p(x + r, y), w = p(x - r, y); assert.ok(n && z && e && w, `${say}: ${s} is in front of the camera`); assert.ok(L.put[s][0] > 0 && n[1] < z[1] && e[0] > w[0], `${say}: ${s} is upside down`);
    const B = usa.sheets[s].frame.map(q => project(Q, onTable(L.put[s], q))), wide = Math.max(...B.map(q => q[0])) - Math.min(...B.map(q => q[0])), tall = Math.max(...B.map(q => q[1])) - Math.min(...B.map(q => q[1])); assert.ok(wide > 0.5 && tall > 0.3, `${say}: ${s} is flat, ${wide.toFixed(2)} x ${tall.toFixed(2)}`);
  }
}
const box = (F, say) => assert.ok(F.w > 0 && F.h > 0, `${say}: the box is ${F.w} x ${F.h}`);

test('THE LAYOUT with no room at all: nothing throws, every number is one, no map is flat or upside down', () => each((v, say) => { const L = layout(usa, v); finite(L, say); upright(L, L, say); upright(L.open, L, `${say}, the box open`, ['ne']); box(L.frame, say); box(L.open.frame, say); box(L.spot, say); }));
test("THE END'S AMERICA over a number that has slid up: the same", () => each((v, say) => { for (const L of [layout(usa, v), layout(usa, { ...v, bottom: v.h * 0.72 })]) { const Q = endView(L, usa, v.top, v.bottom); finite(Q, say); upright(Q, L, say); box(Q.F, say); } }));
test("THE BOX OPEN at STUDY's finish: the same", () => each((v, say) => { for (const L of [layout(usa, v), layout(usa, { ...v, bottom: v.h * 0.72 })]) { const Q = openTo(L, usa, v.bottom); finite(Q, say); upright(Q, L, say, ['ne']); box(Q.frame, say); } }));
test('WITH 150 PT OR MORE nothing is touched: the layout keeps the room it was given', () => each(v => { if (v.bottom - v.top >= 150) assert.equal(layout(usa, v).view, v); }));
