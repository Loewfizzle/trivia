// BORDERLINE — THE GLOBE AND A CONTINENT (docs/borderline.md "A CONTINENT ON THE GLOBE"): PURE numbers. Where each continent stands on the globe; solo's START screen: the globe turned to it, its countries lit from the middle out.
// The daily, THE FULL GAME and THE WHOLE WORLD read none of it.
import { SPACE, dirOf, lonLat, between, eyeOf, spot, mix, trip, easy, clamp, smooth } from './camera.js';
import { landOf } from './choices.js';

const D2R = Math.PI / 180;
/** each one's middle as the page shows it, set by hand (degrees) */
export const PLACE = Object.freeze({ africa: { lon: 17, lat: 3 }, asia: { lon: 92, lat: 24 }, europe: { lon: 13, lat: 52 }, americas: { lon: -82, lat: 10 } });

/** THE START SCREEN: the turn to a continent · its countries light from the middle out in this long · … and stay this bright · the sway: so far each way (radians), so long there and back */
export const TURN = 700, SPREAD = 500, FAINT = 0.4, SWAY = 8 * D2R, SWING = 11000;
/** a continent for the stage: `idOf(name)` → its number on the map, `at(name)` → where it is (a direction) → { id, lon, lat, ids, wait: number → 0 … 1, how far from the middle } */
export function landFor(id, world) {
  const P = PLACE[id]; if (!P) return null; const lon = P.lon * D2R, lat = P.lat * D2R, mid = dirOf(lon, lat), ids = new Set(), wait = new Map(); let most = 0.01;
  for (const s of landOf(id).all) { const c = world.country(s.name); if (!c) continue; ids.add(c.id); const d = between(mid, dirOf(c.lon * D2R, c.lat * D2R)); wait.set(c.id, d); most = Math.max(most, d); }
  for (const [k, d] of wait) wait.set(k, d / most); return { id, lon, lat, ids, wait };
}
/** how bright country `i` is `ms` after its continent was chosen (it comes up whole, then stands back) */
export function faint(L, i, ms, calm = false) { const w = L.wait.get(i); if (w == null) return 0; if (calm) return FAINT; const t = ms - w * (SPREAD - 160); return smooth(t / 160) * (1 - (1 - FAINT) * smooth((t - 160) / 420)); }
/** where the globe looks while it waits: a slow sway round the middle */
export const swayAt = ms => SWAY * Math.sin(clamp(ms, 0, 1e12) / SWING * 2 * Math.PI);

// ---- THE TRIP: the whole continent, then one of its countries
/** how far from its middle (degrees) the page still has to show, sideways and up; `edge`: how close to the page's rim a country may stand when the light lands on it (pt); `glide`: how long the way out and over takes (ms) · `slope`: how far down the globe's side it may stand (degrees) · `stay`: never moved (Europe: Russia, whose middle is far in the east, may run off the page) */
export const FRAME = Object.freeze({ africa: { wide: 36, tall: 38, edge: 30, slope: 58, glide: 700 }, asia: { wide: 58, tall: 58, edge: 60, slope: 48, glide: 1500 }, europe: { wide: 21, tall: 21, edge: 26, stay: true, glide: 700 }, americas: { wide: 50, tall: 60, edge: 20, slope: 58, glide: 700 } });
/** from here on only the continent's countries light up in the big spin (ms) · the globe comes closer in it from … to … · the middle spins' lights begin · their four jumps, together */
export const ONLY = 1700, NEARER = [1500, 3150], BEGIN = 400, HOPS = Object.freeze({ n: 4, ms: 860 }), THIN = 24;
/** the whole continent, as big as the free part of the page lets it be; `c`, `r` = a country (its middle, how big) the page has to show well, clear of the rim and not on the globe's far slope: the globe turns towards it only as far as it must */
export function restPose(id, view, c = null, r = 0) {
  const { w, h, top, bottom } = view, P = PLACE[id], F = FRAME[id], f = h / 2 / Math.tan(SPACE.fov / 2), need = (deg, px) => f * Math.sin(deg * D2R) / px + Math.cos(deg * D2R) - 1;
  const room = bottom - top, a = { ...SPACE, lon: P.lon * D2R, lat: P.lat * D2R, sy: (top + room / 2) / h, dist: Math.max(need(F.wide, w / 2 - 8), need(F.tall, room / 2)) }; if (!c || F.stay) return a;
  const [lon, lat] = lonLat(c), big = r * f / a.dist * 0.8, way = Math.atan2(Math.sin(lon - a.lon), Math.cos(lon - a.lon));
  for (let k = 0; k <= 1.0001; k += 0.04) { const p = { ...a, lon: a.lon + way * k, lat: a.lat + (lat - a.lat) * k }, m = dirOf(p.lon, p.lat), s = spot(c, eyeOf(p), p, w, h), x = F.edge + Math.min(big, w * 0.2), y = F.edge + Math.min(big, room * 0.14); if (s && c[0] * m[0] + c[1] * m[1] + c[2] * m[2] >= Math.cos(F.slope * D2R) && s[0] >= x && s[0] <= w - x && s[1] >= top + y && s[1] <= bottom - y) return p; }
  return { ...a, lon: a.lon + way, lat };
}
/** closer or farther over the ground: the place slides as the height changes, so what lies between runs to its spot on the page in one line, never past it */
export const zoom = (a, b, u, o) => { mix(a, b, u, o); const d = a.dist - b.dist, k = Math.abs(d) < 0.02 ? 1 - u : clamp((o.dist - b.dist) / d), way = Math.atan2(Math.sin(a.lon - b.lon), Math.cos(a.lon - b.lon)); o.lon = b.lon + way * k; o.lat = b.lat + (a.lat - b.lat) * k; o.px = (a.px || 0) * k; o.py = (a.py || 0) * k; return o; };
/** the same shape as camera.js#trip: `spin` ends in the whole continent (`rest`), `drop` starts there. first: today's big spin over the globe, and closer in it; the others: out of the last country, and over to where the next one is */
export function landTrip(from, rest, to, { id, kind, ms, space, way = 0, rich = null }) {
  const o = {}, drop = t => zoom(rest, to, easy(t), o), out = { axis: [0, 1, 0], sign: 1, up: rest, land: true, drop };
  if (kind === 'first') { const T = trip(from, rest, { kind, space, way, rich }), [a, b] = NEARER; return { ...out, sign: T.sign, spin(t) { Object.assign(o, T.spin(t)); const { lon, lat } = o; mix({ ...o }, rest, smooth((clamp(t) * ms - a) / (b - a)), o); o.lon = lon; o.lat = lat; return o; } }; }
  const long = FRAME[id].glide, near = { ...from, lon: rest.lon + Math.atan2(Math.sin(from.lon - rest.lon), Math.cos(from.lon - rest.lon)) };
  return { ...out, sign: near.lon > rest.lon ? -1 : 1, spin(t) { const x = clamp(t) * ms; if (long === 700) return zoom(near, rest, smooth(x / 700), o); mix(near, rest, smooth(x / 900), o); const k = 1 - smooth(x / long); o.lon = rest.lon + (near.lon - rest.lon) * k; o.lat = rest.lat + (near.lat - rest.lat) * k; o.px = (near.px || 0) * k; o.py = (near.py || 0) * k; return o; } };
}
/** what casino.js#spinPlan is told for a continent (`ids`, `size` = how many countries it has): its limits were set for the whole globe on the page; a continent fills it, so a "big" one is smaller here, less of the land may shine at once, and never more than PAGE of the page (`trip_`: the globe is still coming out of the last country when the lights begin) */
export const PAGE = 0.05;
export function landLights({ ids, size, rest, space, kind, trip_, ms, view }) { const z = clamp((space.dist / rest.dist) ** 2, 1, 5); return { only: kind === 'first' ? t => (t >= ONLY ? ids : null) : () => ids, begin: kind === 'first' ? 0 : BEGIN, ...(kind === 'first' ? {} : { jumps: HOPS, many: Math.min(21, Math.round(size * 0.42)) }), share: 0.3, huge: 420 / z, least: 14 / z, small: 1.2 / z, leap: 420,
  field: t => { const p = trip_.spin(clamp(t / ms)); return PAGE * view.w * view.h / (view.h / 2 / Math.tan(p.fov / 2) / p.dist * D2R) ** 2; } }; }
/** how wide a country is on the page (pt) */
export const wideOf = (r, pose, h) => 2 * r * h / 2 / Math.tan(pose.fov / 2) / pose.dist;
/** so big on the page that its landing would light up all of it (Russia, seen from Europe): more than PAGE of the page, laid as flat as it lies there (`area` = square degrees) → it lands at SOFT, in SOFT_IN ms, its ring at half; the full colour comes with the way in */
export const SOFT = 0.55, SOFT_IN = 300;
export const heavy = (area, c, pose, { w, h }) => { const m = dirOf(pose.lon, pose.lat); return area * (h / 2 / Math.tan(pose.fov / 2) / pose.dist * D2R) ** 2 * Math.max(0, c[0] * m[0] + c[1] * m[1] + c[2] * m[2]) > PAGE * w * h; };
/** too small to find in the lights' glow, so it gets the ring: under THIN across, or long and thin (Panama, Cuba: as much land as a round one of two thirds of that; `area` = square degrees) */
export const needsRing = (r, area, pose, h) => wideOf(r, pose, h) < THIN || wideOf(Math.sqrt(area / Math.PI) * D2R, pose, h) < THIN * 2 / 3;
