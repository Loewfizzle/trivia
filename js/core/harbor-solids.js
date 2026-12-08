// CITY 2.0 — THE HARBOR, NIGHT-B Group 0: THE SOLIDS (the owner, Oct 29 9:33 pm: a walker walked THROUGH the evening vendor's stall — it went
// round the harvest display; the stall itself is gone for good since THE SCHOOL-BOOK FIX, Dec 8). ONE registry of every solid thing standing on the promenade — the furniture, the trees' trunks,
// the crossing's poles + every holiday piece (core/harbor-holidayprops.js#standingFootprints) — as GROUND FOOTPRINTS (world rects,
// padded by a person's half-width + a step). core/harbor-people.js#aroundSolids bends EVERY visit round them as it reaches the frame —
// whoever planned it (the blocks, the dog walker, the line, the cabs' riders, the street party's pockets + dancers) —
// so no planner can forget one. PURE (tests: tests/harbor-solids.test.mjs + the long seeded sims in tests/harbor-people.test.mjs).
//
// A footprint: { id, x0, x1, z0, z1 } + optional
//   t0, t1   a time window (s, the city clock): solid only then
//   sit      the bench's own sitters are not pushed out of it (a visit with a 'sit' pose inside it)
//   owner    visit kinds that work AT it
//   onBench  (a visit's own `onBench` = this id): the street party's bench dancers stand ON the cab-stand bench in a dance break
// ADDING A SOLID: one line in furnitureSolids (or the holiday's piece in standingFootprints) — nothing else; the sims check it.
import { standingFootprints } from './harbor-holidayprops.js';   // (its SOLID_PAD is the same 0.45 — tests/harbor-solids.test.mjs; not imported: a cycle at load)

/** the furniture's drawn sizes (world units; screens/harbor/props.js): the benches' seat (front edge b.z → back b.z + depth), a trunk's
 *  half-width, the crossing's signal poles, the hydrant (a smaller pad: the dog's nose sniffs it from 0.62 to its right) */
export const SOLID = Object.freeze({
  pad: 0.45, benchDepth: 1.66, trunk: 0.3, pole: 0.14, hydrantPad: 0.28,
});

const box = (out, id, x0, x1, z0, z1, pad, extra = {}) => out.push({ id, x0: +(x0 - pad).toFixed(3), x1: +(x1 + pad).toFixed(3), z0: +(z0 - pad).toFixed(3), z1: +(z1 + pad).toFixed(3), ...extra });

/** the furniture that never moves: both benches (their sitters excepted), the two trees' trunks, the hydrant, the crossing's poles */
export function furnitureSolids(L) {
  if (!L) return [];
  const out = [], P = SOLID.pad;
  for (const b of [L.bench, L.cabStand].filter(Boolean)) {
    const id = b.face === 'water' ? 'water-bench' : 'cab-bench';
    box(out, id, b.x - b.w / 2, b.x + b.w / 2, b.z, b.z + SOLID.benchDepth, P, { sit: true });
  }
  for (const t of L.trees || []) box(out, `trunk-${t.kind}`, t.x - SOLID.trunk, t.x + SOLID.trunk, t.z - SOLID.trunk, t.z + SOLID.trunk, P);
  if (L.hydrant) { const r = L.hydrant.r || 0.24; box(out, 'hydrant', L.hydrant.x - r, L.hydrant.x + r, L.hydrant.z - r, L.hydrant.z + r, SOLID.hydrantPad); }
  for (const s of L.signals || []) box(out, `pole-${s.id}`, s.x - SOLID.pole, s.x + SOLID.pole, s.z - SOLID.pole, s.z + SOLID.pole, P);
  return out;
}

/** EVERY solid on the promenade now (the furniture + the holiday's standing pieces) */
export function promenadeSolids(L, HP) {
  return [...furnitureSolids(L), ...standingFootprints(L, HP)];
}

/** does visit `vis` USE footprint q (a sitter's bench, a bench dancer's bench) — it isn't pushed out of it */
export function usesSolid(vis, q) {
  if (q.owner && q.owner.includes(vis.kind)) return true;
  if (vis.onBench && vis.onBench === q.id) return true;
  if (q.pid && vis.pid === q.pid) return true;   // (the street party's pocket: its own people stand in it — core/harbor-streetparty.js)
  if (q.sit && vis.legs) for (const lg of vis.legs) if (lg.k === 'pose' && lg.pose === 'sit' && lg.x > q.x0 && lg.x < q.x1 && lg.z > q.z0 && lg.z < q.z1) return true;
  return false;
}
/** the footprints that hold over [a, b] (s): the timeless ones + any whose window overlaps */
export const solidsDuring = (S, a, b) => S.filter(q => q.t0 == null || (b > q.t0 && a < q.t1));
/** a key for a set of footprints (the visits' cache): ids + boxes + windows */
export const solidsKeyOf = S => S.map(q => `${q.id}:${q.x0},${q.x1},${q.z0},${q.z1}${q.t0 == null ? '' : `@${Math.round(q.t0)}-${Math.round(q.t1)}`}`).join('|');
