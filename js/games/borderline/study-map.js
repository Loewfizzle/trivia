// BORDERLINE — STUDY, THE MAP IN NUMBERS (docs/borderline.md "STUDY"): PURE. Who is not in the game, how the camera goes from one country to the next, where the names of the won ones stand on the whole continent.
import { dirOf, lonLat, eyeOf, spot, clamp, smooth, easy } from './camera.js';
import { restPose, zoom, FRAME } from './continent.js';
import { sums, twoLines, CELL } from './names.js';
import { LETTERS } from './look.js';

const D2R = Math.PI / 180;
/** WHO IS LEFT OUT of each continent, by the map's own codes: they stand in the sea's colour, neither missed nor done. Everybody the game does not have is in exactly one of these lists (tests/borderline-study-map.test.mjs) */
export const LEFT = Object.freeze({
  africa: 'ZAF SDS SAH GNQ DJI SWZ STP SYC MUS COM CPV SHN BRT',
  asia: 'IDN LKA TWN PSX ISR CYP BRN BHR SGP MDV HKG MAC KAS IOT IOA SLB NCL VUT FJI PLW GUM WSM ASM FSM KIR MHL NRU TON TUV COK NIU PYF PCN NFK MNP WLF',
  europe: 'KOS AND LUX LIE MCO MLT SMR VAT ALD FRO GIB GGY JEY IMN',
  americas: 'GRL BOL TTO JAM BHS PRI CYM VCT DMA ATG BRB GRD KNA LCA ABW AIA BLM BMU CUW MAF MSR SPM SXM TCA VGB VIR FLK SGS SPI',
}), NOWHERE = 'ATA ATF HMD';
/** … as the map's numbers */
export const leftOut = (id, world) => new Set(LEFT[id].split(' ').map(c => (world.byCode(c) || {}).id).filter(Boolean));

/** THE REST OF THE WORLD steps back so far toward the sea (0 … 1; a left-out country = 1): or a country still to come looks like one next door that never will */
export const AWAY = 0.45;
/** A WON COUNTRY is flat: this much of the answer's colour over its land, or (look.js `won`) the answer's colour alone at that brightness · while a CAPITAL is asked the won ones step back to so much of it (`LOW`), or they outshine the asked one · it settles in so long (ms), in the first moment of the way out */
export const WON = 0.45, LOW = 0.2, SETTLE = 350;
/** what the shader mixes: [how much of the answer's colour, how bright that is], `low` 0 … 1 = how far they have stepped back */
export const wonBy = (look, low = 0) => { const a = look.won ? 1 : WON, b = look.won || 1; return [a + (LOW - a) * low, b + (1 - b) * low]; };
const line = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), light = c => 0.2126 * line(c[0]) + 0.7152 * line(c[1]) + 0.0722 * line(c[2]), hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
export const contrast = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** the won colour of a look's half `h` ('a', 'b') (0 … 1 each) · the letters that stand on it: white or nearly black, whichever reads better */
export const wonOf = (look, h = 'a') => { const a = hex(look[h].land), b = hex(look[h].hot), [k, by] = wonBy(look); return a.map((v, i) => v + (b[i] * by - v) * k); };
export const lettersOn = c => LETTERS.reduce((a, b) => (contrast(hex(b), c) > contrast(hex(a), c) ? b : a));

// ---- THE WAYS (study.js#WAY has their times). `m` = { c: its middle, r: how big (radians) }
/** the page shows at least so much of the globe at the widest point of a way (degrees) */
export const LEAST = Object.freeze({ africa: 40, asia: 40, europe: 24, americas: 40 });
const focal = (h, fov) => h / 2 / Math.tan(fov / 2);
/** how wide a pose sees the globe (degrees across the page, at the height of its middle; the whole ball: 180) */
export function wideOf(p, view) { const a = Math.atan(view.w / 2 / focal(view.h, p.fov)), s = Math.sin(a) * (1 + p.dist); return s >= 1 ? 180 : 2 * (Math.asin(s) - a) / D2R; }
/** does a country stand on the page, all of it if it is no bigger than a fifth of it */
export function onPage(m, p, view, slope = 62) {
  const e = eyeOf(p), at = dirOf(p.lon, p.lat), s = spot(m.c, e, p, view.w, view.h); if (!s || m.c[0] * at[0] + m.c[1] * at[1] + m.c[2] * at[2] < Math.cos(slope * D2R)) return false;
  const k = 12 + Math.min(m.r * focal(view.h, p.fov) / p.dist, view.w * 0.2); return s[0] >= k && s[0] <= view.w - k && s[1] >= view.top + k && s[1] <= view.bottom - k;
}
/** the widest point of the way from `a` to `b`: just far enough that both are on the page, between them; never closer than LEAST, never farther than the whole continent */
export function midPose(id, view, a, b, least = 0) {
  const rest = restPose(id, view), v = [0, 1, 2].map(i => a.c[i] + b.c[i]), l = Math.hypot(...v) || 1, [lon, lat] = lonLat(v.map(x => x / l)), p = { ...rest, lon, lat, dist: Math.max(0.2, Math.min(least, rest.dist)) };
  while (p.dist < rest.dist && (wideOf(p, view) < LEAST[id] || !onPage(a, p, view) || !onPage(b, p, view))) p.dist = Math.min(rest.dist, p.dist * 1.03);
  return p.dist >= rest.dist && FRAME[id].stay ? rest : p;      // (Europe: Russia's middle is no place to look at)
}
/** out to `up`, then over and in to `to` · the same shape as camera.js#trip */
export function wayTrip(from, up, to) { const o = {}; return { axis: [0, 1, 0], sign: 1, up, land: true, spin: t => zoom(from, up, smooth(t), o), drop: t => zoom(up, to, easy(t), o) }; }
/** THE FINISH: the whole continent between the header and this much of the page */
export const FOOT = 480 / 700, donePose = (id, view) => restPose(id, footed(view)), footed = view => ({ ...view, bottom: Math.round(view.h * FOOT) });

// ---- THE NAMES FILL IN: on the whole continent every won country wears its name where all of it fits on its own land; the others get none
export const SIZES = Object.freeze([16, 14, 13, 12]);
/** which country each cell of the page shows, from this pose: `who(lon, lat)` (radians). A generator: a few rows at a time */
export function* gridOf(pose, view, who) {
  const w = Math.ceil(view.w / CELL), h = Math.ceil((view.bottom - view.top) / CELL), id = new Uint8Array(w * h), { C, F, R, U } = eyeOf(pose), f = focal(view.h, pose.fov), cc = C[0] * C[0] + C[1] * C[1] + C[2] * C[2];
  for (let j = 0; j < h; j++) {
    const b = (pose.sy * view.h - (view.top + (j + 0.5) * CELL)) / f;
    for (let i = 0; i < w; i++) {
      const a = ((i + 0.5) * CELL - view.w / 2) / f, x = F[0] + R[0] * a + U[0] * b, y = F[1] + R[1] * a + U[1] * b, z = F[2] + R[2] * a + U[2] * b, l = 1 / Math.sqrt(x * x + y * y + z * z), k = (C[0] * x + C[1] * y + C[2] * z) * l, m = k * k - cc + 1; if (m < 0 || k > 0) continue;
      const t = (-k - Math.sqrt(m)) * l; id[j * w + i] = who(Math.atan2(C[0] + x * t, C[2] + z * t), Math.asin(clamp(C[1] + y * t, -1, 1)));
    }
    if (j % 12 === 11) yield null;
  }
  return { w, h, y0: view.top, id };
}
/** the biggest a name can stand whole on its own land, as near as it can to `want` → { lines, px, x, y } or null. `wide(text, px)` = how wide a line is */
export function nameOn(G, id, name, wide, want = null) {
  const A = sums(G, id); if (A.n < 12) return null; const two = twoLines(name), at = want || A.mid;
  for (const px of SIZES) for (const l of two ? [[name], two] : [[name]]) {
    const w = Math.ceil((Math.max(...l.map(t => wide(t, px))) + 3) / CELL), h = Math.ceil((px * 0.86 + (l.length - 1) * px * 1.02 + 2) / CELL), all = w * h; if (all > A.n) continue; let best = null;
    for (let j = 0; j + h <= G.h; j++) for (let i = 1; i + w < G.w; i++) { const x = (i + w / 2) * CELL, y = G.y0 + (j + h / 2) * CELL, far = (x - at[0]) ** 2 + (y - at[1]) ** 2; if ((best && far >= best.far) || A.in(i, j, i + w, j + h) !== all) continue; best = { lines: l, px, x, y, far }; }
    if (best) return best;
  }
  return null;
}
/** a finger on the finished map → the country whose middle is nearest, within 22 pt; else the land under it (0: the sea). `mids` = [{ id, x, y }] */
export const REACH = 22;
export function tapped(G, mids, x, y) {
  let best = 0, far = REACH; for (const m of mids) { const d = Math.hypot(m.x - x, m.y - y); if (d <= far) { far = d; best = m.id; } } if (best) return best;
  const i = Math.floor(x / CELL), j = Math.floor((y - G.y0) / CELL); return i >= 0 && j >= 0 && i < G.w && j < G.h ? G.id[j * G.w + i] : 0;
}
