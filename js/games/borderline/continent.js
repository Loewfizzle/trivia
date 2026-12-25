// BORDERLINE — THE GLOBE AND A CONTINENT (docs/borderline.md "A CONTINENT ON THE GLOBE"): PURE numbers. Where each continent stands on the globe; solo's START screen: the globe turned to it, its countries lit from the middle out.
// The daily, THE FULL GAME and THE WHOLE WORLD read none of it.
import { dirOf, between, clamp, smooth } from './camera.js';
import { landOf } from './choices.js';

const D2R = Math.PI / 180;
/** each one's middle as the page shows it, set by hand (degrees) */
export const PLACE = Object.freeze({ africa: { lon: 17, lat: 3 }, asia: { lon: 92, lat: 24 }, europe: { lon: 13, lat: 52 }, americas: { lon: -82, lat: 8 } });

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
