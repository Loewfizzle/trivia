// BORDERLINE — THE NAMES ON THE GLOBE (docs/borderline.md "THE NAMES"): PURE. While a country question is on, the page is read once as a coarse grid of "which country is here" (its raised block
// too), and every name a reveal may need gets its place on it: the answer's, the wrong pick's, and up to four neighbours' — a neighbour only where its whole name fits on its own land and
// touches no other name. What does not fit is left out: nothing shrinks, nothing points. It is worked out in small pieces (`plan` = a generator), so no frame of the picture waits for it.
import { eyeOf } from './camera.js';

export const CELL = 3, MOST = 4, LINE = 17, HIDES = 1 / 3, COVERS = 0.15;
/** countries whose far pieces are never named: only what lies in this box (west, south, east, north) is home */
export const HOME = Object.freeze({ France: [-6, 41, 10, 52], Netherlands: [3, 50, 8, 54], Norway: [4, 57, 32, 72], Spain: [-10, 35.5, 5, 44.5], Portugal: [-10, 36, -6, 43], Ecuador: [-82, -6, -75, 2], Chile: [-77, -57, -66, -17], 'United Kingdom': [-9, 49, 2, 61], Yemen: [42, 12, 54, 19], India: [68, 8, 98, 36] });

/** `aside`: what a name that lies wholly on an offered country's land costs (a whole step round the answer costs about 30, a neighbour's name it hides 60) */
export const LIES = 420;

/** a name in two lines, as even as they come (one word: itself) */
export function twoLines(name) {
  const w = name.split(' '); if (w.length < 2) return null; let best = null;
  for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], n = Math.max(l[0].length, l[1].length); if (!best || n < best.n) best = { n, l }; }
  return best.l;
}
/** THE GRID: `head` = the stop's file header, `who` = its wide picture (512 × 512), `far(lon, lat)` = who is at a place of the whole world (radians): the wide picture ends about 1,850 km from the country's middle, and what lies beyond it is no sea ·
 *  `up` = how high its block stands → { w, h, y0, id (one a cell) } */
export function* scan({ pose, view, head, who, up, far = null }) {
  const w = Math.ceil(view.w / CELL), h = Math.ceil((view.bottom - view.top) / CELL), id = new Uint8Array(w * h), { C, F, R, U } = eyeOf(pose), f = view.h / 2 / Math.tan(pose.fov / 2), cc = C[0] * C[0] + C[1] * C[1] + C[2] * C[2], E = head.e, N = head.n, M = head.c, ext = head.wext, own = head.id, LV = [1 + up, 1 + up * 0.66, 1 + up * 0.33, 1];
  for (let j = 0; j < h; j++) {
    const b = (pose.sy * view.h - (view.top + (j + 0.5) * CELL)) / f;
    for (let i = 0; i < w; i++) {
      const a = ((i + 0.5) * CELL - view.w / 2) / f; let x = F[0] + R[0] * a + U[0] * b, y = F[1] + R[1] * a + U[1] * b, z = F[2] + R[2] * a + U[2] * b; const l = 1 / Math.sqrt(x * x + y * y + z * z); x *= l; y *= l; z *= l; const k = C[0] * x + C[1] * y + C[2] * z; let got = 0;
      for (let q = 0; q < 4; q++) {      // (the block first: its top, its walls — then the ground)
        const r = LV[q], m = k * k - cc + r * r; if (m < 0 || k > 0) continue; const t = -k - Math.sqrt(m), px = (C[0] + x * t) / r, py = (C[1] + y * t) / r, pz = (C[2] + z * t) / r; if (px * M[0] + py * M[1] + pz * M[2] < 0.05) { if (q === 3 && far) got = far(Math.atan2(px, pz), Math.asin(Math.max(-1, Math.min(1, py)))); continue; }
        const u = Math.floor(((px * E[0] + py * E[1] + pz * E[2]) / ext + 1) * 256), v = Math.floor((1 - (px * N[0] + py * N[1] + pz * N[2]) / ext) * 256); if (u < 0 || v < 0 || u > 511 || v > 511) { if (q === 3 && far) got = far(Math.atan2(px, pz), Math.asin(Math.max(-1, Math.min(1, py)))); continue; } const g = who[v * 512 + u]; if (g === own) { got = own; break; } if (q === 3) got = g;
      }
      id[j * w + i] = got;
    }
    if (j % 16 === 15) yield null;
  }
  return { w, h, y0: view.top, id };
}
/** the place on the page a cell shows → is it home? (only asked for the few countries with far pieces) */
const homely = (name, p) => { const b = HOME[name]; return !!p && p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3]; };

/** sums of one country's cells: any rectangle of it in four looks */
export function sums(G, id, spot = null, name = '') {
  const W = G.w + 1, S = new Int32Array(W * (G.h + 1)); let n = 0, sx = 0, sy = 0; const far = !!HOME[name] && spot;
  for (let j = 0; j < G.h; j++) { let row = 0; for (let i = 0; i < G.w; i++) { if (G.id[j * G.w + i] === id && (!far || homely(name, spot((i + 0.5) * CELL, G.y0 + (j + 0.5) * CELL)))) { row++; n++; sx += i; sy += j; } S[(j + 1) * W + i + 1] = S[j * W + i + 1] + row; } }
  return { S, W, n, mid: n ? [(sx / n + 0.5) * CELL, G.y0 + (sy / n + 0.5) * CELL] : null, in(x0, y0, x1, y1) { const a = Math.max(0, x0), b = Math.max(0, y0), c = Math.min(G.w, x1), d = Math.min(G.h, y1); return c <= a || d <= b ? 0 : S[d * W + c] - S[b * W + c] - S[d * W + a] + S[b * W + a]; } };
}
const box = (x, y, w, h) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2], meet = (a, b, gap = 0) => a[0] < b[2] + gap && a[2] > b[0] - gap && a[1] < b[3] + gap && a[3] > b[1] - gap;

/** a name that has to stand (the answer's, the pick's): on its country if it hides no more than a third of it, else as near as it can — under, over or beside it, never on `solid` (the block), never on `off`; `spare` = countries it had better not hide either (the wrong choices: one of them may be shown as the pick) */
function stand(G, view, A, t, want, { solid = null, off = [], half = 1, spare = [], reach = 3 }) {
  const w = Math.ceil(t.w / CELL), h = Math.ceil(t.h / CELL), most = A.n * HIDES * half; let best = null;
  for (let j = 0; j + h <= G.h; j++) for (let i = 1; i + w < G.w; i++) {
    const x = (i + w / 2) * CELL, y = G.y0 + (j + h / 2) * CELL, dx = x - want[0], dy = y - want[1]; let far = Math.abs(dx) * 0.9 + Math.abs(dy) + (dy < -6 ? 7 : 0); if (best && far >= best.far) continue;      // (under it rather than over it)
    if (A.in(i, j, i + w, j + h) > most || !A.in(i - reach, j - reach, i + w + reach, j + h + reach)) continue; if (solid && solid.in(i, j, i + w, j + h) > 0) continue;
    const b = box(x, y, t.w, t.h); if (b[0] < 6 || b[2] > view.w - 6 || off.some(o => meet(b, o, 2))) continue; for (const s of spare) if (s.n > 30) far += 70 * Math.max(0, s.in(i, j, i + w, j + h) / s.n - 0.2); if (best && far >= best.far) continue; best = { x, y, far, b };
  }
  return best;
}
/**
 * THE ANSWER'S NAME. It stands on its country only while it covers no more than `COVERS` of it. Else it stands wholly OFF it — beside, above or under, a small gap between — in the size
 * and at the place that hide the fewest neighbours' names (`near` = where those would like to stand, `worth` = how much each counts), then the nearest, then the biggest. `t.sizes` = the sizes it may have, the biggest first
 * `aside` (solo, STUDY, a match, the lab; OFF in the daily, whose deck is built on today's places): the land of a country that was OFFERED costs so much that the name stands beside it, on the sea or on one nobody was offered — FINLAND never lies across Sweden when Sweden was picked
 */
export function* standOff(G, view, A, t, want, { off = [], near = [], spare = [], covers = COVERS, whole = A, aside = false }) {      // (`whole`: with its far pieces)
  const sizes = t.sizes || [{ px: 0, w: t.w, h: t.h }], free = b => b[0] >= 6 && b[2] <= view.w - 6 && !off.some(o => meet(b, o, 2)); let best = null;
  for (const s of sizes) {      // (on it: the place a map would print it, or as near as it can)
    const w = Math.ceil(s.w / CELL), h = Math.ceil(s.h / CELL); if (w * h * 0.35 > A.n * covers) continue;
    for (let j = 0; j + h <= G.h; j++) for (let i = 1; i + w < G.w; i++) { const x = (i + w / 2) * CELL, y = G.y0 + (j + h / 2) * CELL, far = Math.abs(x - want[0]) + Math.abs(y - want[1]); if ((best && far >= best.far) || far > 60) continue; const n = A.in(i, j, i + w, j + h); if (!n || n > A.n * covers || n < w * h * 0.9) continue; const b = box(x, y, s.w, s.h); if (free(b)) best = { x, y, far, b, size: s.px, on: true }; }
    yield null; if (best) return best;
  }
  const mid = A.mid || want;
  for (const [k, s] of sizes.entries()) {
    const w = Math.ceil(s.w / CELL) + 1, h = Math.ceil(s.h / CELL) + 1;      // (a cell more than it needs: the gap)
    for (const reach of [2, 6]) { let hit = false;
      for (let j = 0; j + h <= G.h; j++) for (let i = 1; i + w < G.w; i++) {
        if (whole.in(i, j, i + w, j + h) || !A.in(i - reach, j - reach, i + w + reach, j + h + reach)) continue; const x = (i + w / 2) * CELL, y = G.y0 + (j + h / 2) * CELL, b = box(x, y, s.w, s.h);
        // (its middle over, under or beside the country's own middle is better than round a corner)
        const dx = Math.abs(x - mid[0]), dy = Math.abs(y - mid[1]); let cost = k * 9 + Math.min(dx, dy) * 0.55 + Math.max(dx, dy) * 0.5 + (y < mid[1] ? 5 : 0); if (best && cost >= best.cost) continue;
        for (const n of near) if (meet(b, n.b, 3)) cost += 60 * n.worth; if (best && cost >= best.cost) continue;
        for (const q of spare) if (q.n > 6) cost += 90 * Math.max(0, q.in(i, j, i + w, j + h) / q.n - 0.2); let lies = 0; if (aside) { for (const q of spare) lies = Math.max(lies, q.in(i, j, i + w, j + h) / (w * h)); cost += LIES * lies; } if ((best && cost >= best.cost) || !free(b)) continue; best = { x, y, cost, b, size: s.px, on: false, lies }; hit = true;
      }
      yield null; if ((hit || best) && !(best && best.lies > 0.15)) break; }
  }
  return best;
}
/** a neighbour's name: whole on its own land (one line, or two), roomy if it can be, as near as it can to the place where a map would print it → { lines, x, y, b } or null */
function fit(G, A, name, wide, want, off) {
  const two = twoLines(name), forms = [{ l: [name], h: LINE }, ...(two ? [{ l: two, h: LINE * 2 - 2 }] : [])].map(q => ({ ...q, w: Math.max(...q.l.map(wide)) }));
  for (const [px, py] of [[8, 5], [4, 3], [2, 1]]) for (const q of forms) {
    const w = Math.ceil((q.w + px * 2) / CELL), h = Math.ceil((q.h + py * 2) / CELL), all = w * h; if (all > A.n) continue; let best = null;
    for (let j = 0; j + h <= G.h; j++) for (let i = 2; i + w <= G.w - 2; i++) {
      const x = (i + w / 2) * CELL, y = G.y0 + (j + h / 2) * CELL, far = (x - want[0]) ** 2 + (y - want[1]) ** 2; if (best && far >= best.far) continue; if (A.in(i, j, i + w, j + h) !== all) continue;
      const b = box(x, y, q.w, q.h); if (off.some(o => meet(b, o, 5))) continue; best = { lines: q.l, x, y, far, b };
    }
    if (best) return best;
  }
  return null;
}
/**
 * EVERY PLACE A REVEAL MAY NEED. `own` / `picks[k]` = { id, name, w, h, at } (the size its tag has, the page's place of its map label — null: off the page); `wrong` = the ids of the wrong
 * choices; `next` = the ids that touch the answer; `never` = ids that get no name (still to come) ; `first` = ids named before all others (STUDY: the won ones) ; `land(id)` = { name, un, at } ; `wide(text)` = how wide a line is; `keep` = places that are taken
 * → { name: { x, y }, picks: [{ x, y } | null, …], near: [for "no pick", for each pick: [{ name, lines, x, y }, …]] }
 */
export function* plan(o) {
  const { view, own, picks, wrong, next, never, first = null, land, wide, keep = [], spot, aside = false } = o, G = yield* scan(o), memo = new Map(), of = id => { let s = memo.get(id); if (!s) memo.set(id, s = sums(G, id, spot, (land(id) || {}).name)); return s; };
  const mine = of(own.id), all = sums(G, own.id), seen = p => p && p[0] > 4 && p[0] < view.w - 4 && p[1] > view.top + 4 && p[1] < view.bottom - 4 ? p : null, at0 = seen(own.at) || mine.mid || [view.w / 2, (view.top + view.bottom) / 2]; yield null;
  // (who is in the picture: the wrong choices first, then who touches it, the biggest first — then the others, the nearest first)
  const cells = new Map(); for (const v of G.id) if (v && v !== own.id) cells.set(v, (cells.get(v) || 0) + 1); const mid = mine.mid || at0, away = new Map(); G.id.forEach((v, q) => { if (v && v !== own.id) { const d = (q % G.w * CELL - mid[0]) ** 2 + (G.y0 + Math.floor(q / G.w) * CELL - mid[1]) ** 2; if (!(away.get(v) <= d)) away.set(v, d); } }); yield null;
  const rank = id => (first && first.has(id) ? 3e7 : 0) + (wrong.includes(id) ? 2e7 + cells.get(id) : next.includes(id) ? 1e7 + cells.get(id) : -away.get(id)), line = [...cells.keys()].filter(id => cells.get(id) > 24 && land(id) && land(id).un && !never.includes(id)).sort((a, b) => rank(b) - rank(a)); yield null;
  // (where the neighbours' names would like to stand if nothing were in their way: the answer's keeps off as many as it can)
  const wish = []; for (const id of line.slice(0, 7)) { const L = land(id), A = of(id), f = A.n && fit(G, A, L.name, wide, seen(L.at) || A.mid, keep); if (f) wish.push({ id, b: f.b, worth: wrong.includes(id) ? 1.6 : 1 }); yield null; }
  const N = (yield* standOff(G, view, mine, own, at0, { off: keep, near: wish, spare: wrong.map(of), whole: all, aside })) || stand(G, view, mine, own, at0, { off: keep, spare: wrong.map(of) }) || { x: at0[0], y: at0[1], b: box(at0[0], at0[1], own.w, own.h) }; yield null;
  const out = { name: { x: N.x, y: N.y, b: N.b, size: N.size || 0, on: !!N.on }, picks: [], near: [], grid: G };
  for (const p of [null, ...picks]) {
    const off = [...keep, N.b]; let P = null;
    if (p) { const A = of(p.id); if (A.n > 6) { const want = seen(p.at) || A.mid; for (const how of [{ solid: all }, { solid: all, reach: 8 }, { solid: all, half: 9 }, { solid: all, half: 9, reach: 18 }, { solid: all, half: 9, reach: 40 }, { half: 9, reach: 8 }]) if ((P = stand(G, view, A, p, want, { off, ...how }))) break; } out.picks.push(P && { x: P.x, y: P.y, b: P.b }); if (P) off.push(P.b); yield null; }
    const list = []; for (const id of line) { if (list.length >= MOST) break; if (p && id === p.id) continue; const L = land(id), A = of(id); if (!A.n) continue; const f = fit(G, A, L.name, wide, seen(L.at) || A.mid, off); if (f) { list.push({ id, name: L.name, lines: f.lines, x: f.x, y: f.y, b: f.b }); off.push(f.b); } yield null; }
    out.near.push(list);
  }
  return out;
}
