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
  /** the box round the cells of one sum: [x0, x1, y0, y1] on the page */
  const extent = ({ S, all }) => { if (!all) return null; const across = (i, j0, j1) => S[j1 * (W + 1) + i] - S[j0 * (W + 1) + i], down = j => S[j * (W + 1) + W]; let a = 0, b = W, c = 0, d = H; while (!across(a + 1, 0, H)) a++; while (across(b - 1, 0, H) === all) b--; while (!down(c + 1)) c++; while (down(d - 1) === all) d--; return [a * CELL, b * CELL, y0 + c * CELL, y0 + d * CELL]; };
  return { extent, W, H, y0, keys: [...of.keys()], has: key => of.has(key), cells, sums, count, middle: c => [((c % W) + 0.5) * CELL, y0 + (Math.floor(c / W) + 0.5) * CELL], land: () => (land ||= sums([...of.keys()].map(k => cells(k, false)))) };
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

// ---- THE NAMES WHILE YOU PLACE THEM (THE POLISH, Dec 27)
/** no smaller than this (pt) · the sizes under the usual one · the passes, in their order: over water beside the state (`sea` pt from it at the most), over states that are not placed right beside it, a little farther, wherever there is room · the air round another name */
export const LEAST = 13, SIZES = Object.freeze([15, 14, 13]), PASSES = Object.freeze([['sea', 0], ['land', 8], ['land', 18], ['land', 45], ['land', 120]]), APART = Object.freeze({ plain: [4, 3], plate: [12, 12] });
/**
 * WHERE THE NAMES STAND ON THE STATES THE PLAYER CHOSE (a generator: one piece of work a step): on its state where it fits there whole, else over water beside it, else over a state that is not placed; never on a placed one, on another name or off the page.
 * It is told WHAT IS PLACED and nothing else: never which states are asked, so no name's place can give one away. `g` = the ground · `list` = the names, [{ key, w, hh, px (their usual size), at: the state's own name-place on the page, `rise`: how far
 * its top stands over its foot }] · `placed` = every state that stands · `bounds` = where a name may be · `shut` = boxes it may not touch · `plated` → key → { x, y, px, w, hh, on: it stands on its state }; one that finds no place is not in it
 */
export function* seatNames({ g, list, placed, bounds, shut = [], plated = false, sea = 14 }) {
  const out = new Map(), took = [], air = plated ? APART.plate : APART.plain, L = [...list].sort((a, b) => (a.key < b.key ? -1 : 1)), rest = [], sizes = n => [n.px, ...SIZES.filter(v => v < n.px)].map(px => ({ px, w: n.w * px / n.px, hh: n.hh * px / n.px }));
  const free = (a, b, c, d) => a >= bounds[0] && b >= bounds[1] && c <= bounds[2] && d <= bounds[3] && !shut.some(q => a < q[2] && c > q[0] && b < q[3] && d > q[1]) && !took.some(q => a < q[2] + air[0] && c > q[0] - air[0] && b < q[3] + air[1] && d > q[1] - air[1]);
  const seat = (n, s, x, y, on) => { out.set(n.key, { x, y, ...s, on }); took.push([x - s.w / 2, y - s.hh / 2, x + s.w / 2, y + s.hh / 2]); };
  const near = n => g.sums(placed.filter(k => k !== n.key && g.has(k)).map(k => g.cells(k, true)));
  for (const n of L) { yield; const mine = g.sums([g.cells(n.key, false)]), others = near(n); yield; const s = onOwn(g, mine, others, n, sizes(n), free); if (s) seat(n, s.size, s.x, s.y, true); else rest.push({ ...n, all: mine.all }); }
  if (!rest.length) return out; const land = g.land(); rest.sort((a, b) => a.all - b.all);      // (the smallest state first: it has the fewest places near it)
  for (const n of rest) {
    yield; n.own = g.sums([g.cells(n.key, true)]); yield; n.others = near(n); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of g.cells(n.key, true)) { const [x, y] = g.middle(c); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } n.box = [x0, y0, x1, y1];
  }
  // (reach by reach, not name by name: who can stand right beside its state does so before anybody looks further away, or Virginia's place goes to West Virginia)
  for (const [over, to] of PASSES) for (const n of rest) {
    if (out.has(n.key) || !n.own.all) continue; const reach = to || sea, { own, others } = n, [x0, y0, x1, y1] = n.box, mid = [(x0 + x1) / 2, (y0 + y1) / 2]; let best = null; yield;
    for (const s of over === 'sea' || reach > 18 ? sizes(n) : sizes(n).slice(0, 1)) {
      const { w, hh } = s, area = w * hh / CELL / CELL, step = reach > 18 ? 4 : 2; let rows = 0; const small = (n.px - s.px) * 4; if (over !== 'sea') best = null;      // (over water a smaller name nearer by beats a big one further off)
      for (let y = y0 - hh / 2 - reach; y <= y1 + hh / 2 + reach; y += step) {
        if (++rows % 12 === 0) yield; for (let x = x0 - w / 2 - reach; x <= x1 + w / 2 + reach; x += step + 1) {
          const a = x - w / 2, b = y - hh / 2, c = x + w / 2, d = y + hh / 2; if (Math.min(c, x1) - Math.max(a, x0) < Math.min(w, x1 - x0) * 0.4 && Math.min(d, y1) - Math.max(b, y0) < Math.min(hh, y1 - y0) * 0.4) continue;      // (over it, under it or beside it, never off a corner)
          if (!free(a, b, c, d) || g.count(others, a - 1, b - 1, c + 1, d + 1)) continue; const hides = g.count(own, a, b, c, d); if (hides > area * 0.06) continue; const dry = g.count(land, a, b, c, d) - hides; if (over === 'sea' && (dry > 0 || a > x1 + 14 || c < x0 - 14)) continue;      // (like a caption: far over or under it, never far beside it)
          if (!g.count(own, a - reach, b - reach, c + reach, d + reach) || reach < 40 && g.count(others, a - 5, b - 5, c + 5, d + 5) && !g.count(own, a - 5, b - 5, c + 5, d + 5)) continue;      // (right at another placed state and not at its own: that place is the other one's, as long as there is any choice)
          // (as near as it can, over or under its middle rather than at a corner, and nearer to its own state than to another one that stands there)
          const gap = g.count(own, a - 3, b - 3, c + 3, d + 3) ? 0 : g.count(own, a - 8, b - 8, c + 8, d + 8) ? 5 : 14, theirs = g.count(others, a - 6, b - 6, c + 6, d + 6) ? 14 : 0, cost = small + gap + theirs + Math.max(0, dry) / area * 6 + hides / area * 60 + Math.hypot(x - mid[0], (y - mid[1]) * 1.3) * 0.35; if (!best || cost < best.cost) best = { x, y, cost, s };
        }
      }
      if (best && over !== 'sea') break;
    }
    if (best) seat(n, best.s, best.x, best.y, false);
  }
  return out;
}
/** the biggest of `sizes` at which a name stands whole on its own land (as it lies on the top of its block), as near as it can to the state's name-place → { size, x, y } or null */
function onOwn(g, mine, others, n, sizes, free) {
  const cells = g.extent(mine); if (!cells) return null; const [x0, x1, y0, y1] = cells; for (const size of sizes) {
    const W = size.w - 1, H = size.px * 0.72 + 1; if (mine.all < W * H / CELL / CELL || x1 - x0 < W || y1 - y0 < H) continue; let best = null;
    for (let y = y0 + H / 2; y <= y1 - H / 2; y += 1) for (let x = x0 + W / 2; x <= x1 - W / 2; x += 1) {
      const far = Math.hypot(x - n.at[0], y - n.rise - n.at[1]); if (best && far >= best.far) continue; const a = x - W / 2, b = y - H / 2, c = x + W / 2, d = y + H / 2, all = (Math.ceil(c / CELL) - Math.floor(a / CELL)) * (Math.ceil((d - g.y0) / CELL) - Math.floor((b - g.y0) / CELL)); if (g.count(mine, a, b, c, d) < all * 0.95) continue;      // (the corner of a letter may touch the coast)
      if (!g.count(others, a, b - n.rise, c, d - n.rise) && free(x - size.w / 2, y - n.rise - size.hh / 2, x + size.w / 2, y - n.rise + size.hh / 2)) best = { size, x, y: y - n.rise, far };
    }
    if (best) return best;
  } return null;
}
