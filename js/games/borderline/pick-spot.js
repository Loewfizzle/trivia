// BORDERLINE — WHERE THE NAME OF A WRONG PICK STANDS (docs/borderline.md "PLAYING AMERICA"; the owner, Dec 26: "your pick ARKANSAS" lay on Louisiana, the right answer). PURE numbers, points of the page.
// On the picked state or right beside it. NEVER on the state that was asked, nor on its name; nor on one the player placed that still waits for its turn. If it stands off its state, a thin line leads from it into the state and ends there in a dot,
// away from every name, never over the asked state. No quite free place: it may cover empty parts of other states.
import { onTable, project, HIGH, LOWER } from './table.js';

/** a cell of the ground (pt) · the dot and the air round it · the gap to the asked state's name (its plate stands 5 pt out) · the air round the asked state · past this share a name hides its own state */
export const CELL = 2, DOT = 6, AIR = 3, GAP = Object.freeze({ plain: [3, 6], plate: [11, 11] }), OFF = 2, HIDES = 1 / 3;

/**
 * THE GROUND of one picture: who is where, in cells of 2 pt. `Q` = its layout (table.js), `sheets` = the sheets it shows, `big` = the open box (a chosen state stands lower there) → each state's cells, flat (`up` false) or as the block it is while it
 * stands (from its foot to its top), worked out once
 */
export function createGround({ Q, sheets, lines, put, big = false }) {
  const W = Math.ceil(Q.w / CELL), y0 = Q.view.top - 4, H = Math.ceil((Q.view.bottom - y0) / CELL) + 2, kept = new Map(), high = HIGH * (big ? 1 - LOWER : 1), of = new Map(); let land = null;
  for (const s of sheets) for (const o of lines[s]) { if (!of.has(o.key)) of.set(o.key, []); of.get(o.key).push([s, o]); }
  /** the cells whose middle lies in an outline (even-odd, a row at a time); `all`: every cell its border goes through too (a strip as thin as West Virginia's lies between the middles) */
  function fill(key, z, got, all) {
    for (const [s, o] of of.get(key) || []) {
      const rows = new Map(), P = put[s]; for (const r of o.rings) { let a = project(Q, onTable(P, [r[r.length - 2], r[r.length - 1]]), z); for (let i = 0; i < r.length; i += 2) {
        const b = project(Q, onTable(P, [r[i], r[i + 1]]), z), lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]); if (all) for (let n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])), k = 0; k <= n; k++) { const x = Math.floor((a[0] + (b[0] - a[0]) * k / (n || 1)) / CELL), y = Math.floor((a[1] + (b[1] - a[1]) * k / (n || 1) - y0) / CELL); if (x >= 0 && x < W && y >= 0 && y < H) got.add(y * W + x); } for (let j = Math.max(0, Math.ceil((lo - y0) / CELL - 0.5)); j < H; j++) { const y = y0 + (j + 0.5) * CELL; if (y >= hi) break; if (y < lo) continue; if (!rows.has(j)) rows.set(j, []); rows.get(j).push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } a = b;
      } }
      for (const [j, x] of rows) { x.sort((a, b) => a - b); for (let k = 0; k + 1 < x.length; k += 2) for (let i = Math.max(0, Math.ceil(x[k] / CELL - 0.5)), e = Math.min(W - 1, Math.floor(x[k + 1] / CELL - 0.5)); i <= e; i++) got.add(j * W + i); }
    }
  }
  const cells = (key, up) => { const id = `${key} ${up}`; if (!kept.has(id)) { const got = new Set(); for (const z of up ? [0, high / 2, high] : [0]) fill(key, z, got, up); kept.set(id, Int32Array.from(got)); } return kept.get(id); };
  /** how many of them lie in a box of the page: the sums from the corner, asked in four steps */
  const sums = list => { const S = new Int32Array((W + 1) * (H + 1)), on = new Uint8Array(W * H); let all = 0; for (const c of list) for (let i = 0; i < c.length; i++) if (!on[c[i]]) { on[c[i]] = 1; all++; } for (let j = 0; j < H; j++) { let row = 0; for (let i = 0; i < W; i++) { row += on[j * W + i]; S[(j + 1) * (W + 1) + i + 1] = S[j * (W + 1) + i + 1] + row; } } return { S, all }; };
  const X = v => (v < 0 ? 0 : v > W ? W : v), Y = v => (v < 0 ? 0 : v > H ? H : v);
  const count = ({ S }, a, b, c, d) => { const i0 = X(Math.floor(a / CELL)), i1 = X(Math.ceil(c / CELL)), j0 = Y(Math.floor((b - y0) / CELL)) * (W + 1), j1 = Y(Math.ceil((d - y0) / CELL)) * (W + 1); return i1 <= i0 || j1 <= j0 ? 0 : S[j1 + i1] - S[j0 + i1] - S[j1 + i0] + S[j0 + i0]; };
  return { W, H, y0, keys: [...of.keys()], has: key => of.has(key), cells, sums, count, middle: c => [((c % W) + 0.5) * CELL, y0 + (Math.floor(c / W) + 0.5) * CELL], land: () => (land ||= sums([...of.keys()].map(k => cells(k, false)))) };
}

const boxOf = (at, w, h, air = 0) => [at[0] - w / 2 - air, at[1] - h / 2 - air, at[0] + w / 2 + air, at[1] + h / 2 + air], meet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], near = (B, x, y) => [Math.max(B[0], Math.min(B[2], x)), Math.max(B[1], Math.min(B[3], y))];
/**
 * THE PLACE (a generator: one piece of work a step). `g` = the ground · `t` = the name's { w, hh } · `pick`, `asked` = two states · `label` = the picked state's own name-place on the page · `name` = the asked state's name [x0, y0, x1, y1] or null ·
 * `plated` · `waits` = states that still wait, `told` = states told already · `names` = the other names on the map (they step back if they must) · `bounds` = where its box may be · `shut` = boxes it may not touch
 * → { at: [x, y], line: null | [x, y, x, y] (to the dot's middle), cost, over: it had to cover one that waits, bare: no line, there is nothing left to point at }, or null
 */
export function* placePick({ g, t, pick, asked, label, name = null, plated = false, waits = [], told = [], names = [], bounds, shut = [] }) {
  const { w, hh } = t, mine = g.sums([g.cells(pick, false)]), no = g.sums([g.cells(asked, true)]); yield; const wait = g.sums(waits.map(k => g.cells(k, true))), done = g.sums(told.map(k => g.cells(k, true))), land = g.land(), gap = plated ? GAP.plate : GAP.plain, L = [...g.cells(pick, false)]; yield;
  if (!L.length) return null; const out = plated ? 5 : 0, said = name && [name[0] - out, name[1] - out, name[2] + out, name[3] + out], dots = dotsIn(g, { L, mine, no, name: said }); yield; let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9; for (const c of L) { const [x, y] = g.middle(c); bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
  const xs = [bounds[0] + w / 2, bounds[2] - w / 2], ys = [bounds[1] + hh / 2, bounds[3] - hh / 2], n = name && [name[0] - gap[0], name[1] - gap[1], name[2] + gap[0], name[3] + gap[1]], area = w * hh / CELL / CELL, all = [];
  for (const [reach, over] of [[60, false], [170, false], [600, false], [170, true]]) {
    const x0 = Math.max(xs[0], bx0 - w / 2 - reach), x1 = Math.min(xs[1], bx1 + w / 2 + reach), y0 = Math.max(ys[0], by0 - hh / 2 - reach), y1 = Math.min(ys[1], by1 + hh / 2 + reach), step = reach > 170 ? 8 : reach > 60 ? 4 : 3, most = reach > 170 ? 220 : 90; all.length = 0; let rows = 0;
    for (let y = y0; y <= y1; y += step, rows++) {
      if (rows % 30 === 29) yield; for (let x = x0; x <= x1; x += step) {
        const a = x - w / 2, b = y - hh / 2, c = x + w / 2, d = y + hh / 2; if ((n && a < n[2] && c > n[0] && b < n[3] && d > n[1]) || shut.some(s => a < s[2] && c > s[0] && b < s[3] && d > s[1]) || g.count(no, a - OFF, b - OFF, c + OFF, d + OFF)) continue;
        const stays = waits.length ? g.count(wait, a - 1, b - 1, c + 1, d + 1) : 0; if (stays && !over) continue; const own = g.count(mine, a, b, c, d), hid = own / mine.all, on = own / area, others = Math.max(0, g.count(land, a, b, c, d) - own) / area, was = told.length ? g.count(done, a, b, c, d) / area : 0;
        const off = own || g.count(mine, a - 4, b - 4, c + 4, d + 4) ? 0 : g.count(mine, a - 10, b - 10, c + 10, d + 10) ? 0.35 : g.count(mine, a - 22, b - 22, c + 22, d + 22) ? 0.8 : g.count(mine, a - 45, b - 45, c + 45, d + 45) ? 1.5 : 3, middle = g.count(mine, x - 1, y - 1, x + 1, y + 1) > 0, wire = !(middle || on > 0.5 || (off === 0 && others < 0.08));
        const pushed = names.reduce((s, q) => s + (a < q[2] + gap[0] && c > q[0] - gap[0] && b < q[3] + 3 && d > q[1] - 3 ? 0.7 : 0), 0); all.push([(hid > HIDES ? 0.9 + hid : hid * 0.5) + others * 0.8 + was * 1.2 + off + (wire ? 0.3 : 0) + pushed + Math.hypot(x - label[0], y - label[1]) * 0.004 + (stays ? 6 + stays / area * 6 : 0), x, y, wire, off]);
      }
    }
    if (!all.length) continue; yield; all.sort((p, q) => p[0] - q[0]); yield; let tries = 0; const no_ = [];
    for (const far of [9, 0]) for (const q of all) {      // (from a place that finds no way to its state none 9 pt beside it does, as a rule: those last)
      const [cost, x, y, wire] = q; if (!wire) return { at: [x, y], line: null, cost, over }; if (far ? no_.some(p => Math.abs(p[1] - x) < far && Math.abs(p[2] - y) < far) : no_.includes(q)) continue; if (++tries % 6 === 0) yield; if (tries > 900) break;
      const line = wireOf(g, { at: [x, y], w, hh, dots, no, names, name: said, most }); if (line) return { at: [x, y], line, cost, over }; no_.push(q);
    }
    const close = all.find(q => q[4] === 0); if (close) return { at: [close[1], close[2]], line: null, cost: close[0], over, bare: true };      // (nothing of the state is left to be seen: right beside it, no line)
  }
  return null;
}
/** where in its state a dot may end: the asked state and its name clear of it, the deepest first: with 5 × 5 cells of the state round it, 3 × 3, its own; then those that only just stand free (most of the state lies under that name) → lists of [x, y] */
function dotsIn(g, { L, mine, no, name }) {
  const clear = (air, off) => L.map(g.middle).filter(([x, y]) => !g.count(no, x - off, y - off, x + off, y + off) && !(name && x > name[0] - air && x < name[2] + air && y > name[1] - air && y < name[3] + air)), wide = clear(DOT / 2 + AIR, DOT / 2 + 1);
  return [...[5, 3, 1].map(r => wide.filter(([x, y]) => g.count(mine, x - r, y - r, x + r, y + r) >= r * r)), clear(DOT / 2 + 1, DOT / 2 - 1), clear(DOT / 2, 1)].filter(l => l.length);
}
/** THE LINE from a name into its state (never longer than `most`): to the nearest dot that stands free there, clear of every name that stays → [x, y, x, y], or null */
function wireOf(g, { at, w, hh, dots, no, names, name, most }) {
  const own = boxOf(at, w, hh, 1), me = boxOf(at, w, hh, 3), air = DOT / 2 + AIR - 1, stay = names.filter(q => !meet(q, me));
  for (const list of dots) {
    const some = []; for (const [x, y] of list) { const q = near(own, x, y), long = Math.hypot(x - q[0], y - q[1]); if (long < air + 1 || long > most || stay.some(b => x > b[0] - air && x < b[2] + air && y > b[1] - air && y < b[3] + air)) continue; some.push([long, x, y, q]); }
    some.sort((a, b) => a[0] - b[0]); for (const [long, x, y, q] of some.slice(0, 24)) {
      let ok = true; for (let d = 0; d <= long && ok; d += 1.5) { const px = q[0] + (x - q[0]) * d / long, py = q[1] + (y - q[1]) * d / long; if (g.count(no, px - 1.5, py - 1.5, px + 1.5, py + 1.5) || (name && px > name[0] - 2 && px < name[2] + 2 && py > name[1] - 2 && py < name[3] + 2)) ok = false; } if (ok) return [q[0], q[1], x, y];
    }
  }
  return null;
}
